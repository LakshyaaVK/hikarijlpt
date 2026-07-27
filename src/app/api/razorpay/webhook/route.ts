import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest
) {
  try {
    const webhookSecret =
      process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Webhook secret is missing.",
        },
        {
          status: 500,
        }
      );
    }

    const rawBody =
      await request.text();

    const receivedSignature =
      request.headers.get(
        "x-razorpay-signature"
      );

    if (!receivedSignature) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Webhook signature is missing.",
        },
        {
          status: 400,
        }
      );
    }

    const expectedSignature = crypto
      .createHmac(
        "sha256",
        webhookSecret
      )
      .update(rawBody)
      .digest("hex");

    const expectedBuffer = Buffer.from(
      expectedSignature
    );

    const receivedBuffer = Buffer.from(
      receivedSignature
    );

    const isValid =
      expectedBuffer.length ===
        receivedBuffer.length &&
      crypto.timingSafeEqual(
        expectedBuffer,
        receivedBuffer
      );

    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid webhook signature.",
        },
        {
          status: 400,
        }
      );
    }

    const event = JSON.parse(rawBody);

    const subscriptionEntity =
      event.payload?.subscription?.entity;

    if (!subscriptionEntity?.id) {
      return NextResponse.json(
        {
          success: true,
          message:
            "Webhook received without subscription data.",
        },
        {
          status: 200,
        }
      );
    }

    const subscription =
      await prisma.subscription.findUnique({
        where: {
          razorpaySubscriptionId:
            subscriptionEntity.id,
        },
      });

    if (!subscription) {
      return NextResponse.json(
        {
          success: true,
          message:
            "Subscription not found locally.",
        },
        {
          status: 200,
        }
      );
    }

    switch (event.event) {
      case "subscription.activated":
        await prisma.$transaction([
          prisma.subscription.update({
            where: {
              id: subscription.id,
            },
            data: {
              status: "ACTIVE",
            },
          }),

          prisma.user.update({
            where: {
              id: subscription.userId,
            },
            data: {
              isPremium: true,
              premiumUnlockedAt:
                new Date(),
            },
          }),
        ]);

        break;

      case "subscription.charged":
        const paymentEntity =
          event.payload?.payment?.entity;

        await prisma.$transaction([
          prisma.subscription.update({
            where: {
              id: subscription.id,
            },
            data: {
              status: "ACTIVE",

              latestPaymentId:
                paymentEntity?.id ||
                subscription.latestPaymentId,

              currentPeriodStart:
                subscriptionEntity.current_start
                  ? new Date(
                      subscriptionEntity.current_start *
                        1000
                    )
                  : undefined,

              currentPeriodEnd:
                subscriptionEntity.current_end
                  ? new Date(
                      subscriptionEntity.current_end *
                        1000
                    )
                  : undefined,
            },
          }),

          prisma.user.update({
            where: {
              id: subscription.userId,
            },
            data: {
              isPremium: true,
            },
          }),
        ]);

        break;

      case "subscription.pending":
        await prisma.subscription.update({
          where: {
            id: subscription.id,
          },
          data: {
            status: "PENDING",
          },
        });

        break;

      case "subscription.halted":
        await prisma.$transaction([
          prisma.subscription.update({
            where: {
              id: subscription.id,
            },
            data: {
              status: "HALTED",
            },
          }),

          prisma.user.update({
            where: {
              id: subscription.userId,
            },
            data: {
              isPremium: false,
            },
          }),
        ]);

        break;

      case "subscription.cancelled":
        await prisma.subscription.update({
          where: {
            id: subscription.id,
          },
          data: {
            status: "CANCELLED",
            cancelledAt: new Date(),
          },
        });

        break;

      case "subscription.completed":
        await prisma.$transaction([
          prisma.subscription.update({
            where: {
              id: subscription.id,
            },
            data: {
              status: "COMPLETED",
            },
          }),

          prisma.user.update({
            where: {
              id: subscription.userId,
            },
            data: {
              isPremium: false,
            },
          }),
        ]);

        break;

      case "subscription.expired":
        await prisma.$transaction([
          prisma.subscription.update({
            where: {
              id: subscription.id,
            },
            data: {
              status: "EXPIRED",
            },
          }),

          prisma.user.update({
            where: {
              id: subscription.userId,
            },
            data: {
              isPremium: false,
            },
          }),
        ]);

        break;

      default:
        console.log(
          "Unhandled Razorpay event:",
          event.event
        );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Webhook processed successfully.",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error(
      "Razorpay webhook error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to process webhook.",
      },
      {
        status: 500,
      }
    );
  }
}
