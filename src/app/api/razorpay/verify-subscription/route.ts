import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function POST(
  request: NextRequest
) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "You must be logged in.",
        },
        {
          status: 401,
        }
      );
    }

    const user = await prisma.user.findUnique({
      where: { clerkId }
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message:
            "User not found.",
        },
        {
          status: 404,
        }
      );
    }

    const userId = user.id;

    const body = await request.json();

    const {
      razorpay_payment_id,
      razorpay_subscription_id,
      razorpay_signature,
    } = body;

    if (
      !razorpay_payment_id ||
      !razorpay_subscription_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Payment information is incomplete.",
        },
        {
          status: 400,
        }
      );
    }

    const subscription =
      await prisma.subscription.findFirst({
        where: {
          userId,
          razorpaySubscriptionId:
            razorpay_subscription_id,
        },
      });

    if (!subscription) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Subscription was not found for this user.",
        },
        {
          status: 404,
        }
      );
    }

    if (
      subscription.razorpayPlanId !==
      process.env.RAZORPAY_PREMIUM_PLAN_ID
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The subscription belongs to an invalid plan.",
        },
        {
          status: 400,
        }
      );
    }

    const secret =
      process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Razorpay Key Secret is missing.",
        },
        {
          status: 500,
        }
      );
    }

    const signatureBody =
      `${razorpay_payment_id}|${subscription.razorpaySubscriptionId}`;

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(signatureBody)
      .digest("hex");

    const expectedBuffer = Buffer.from(
      expectedSignature
    );

    const receivedBuffer = Buffer.from(
      razorpay_signature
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
            "Subscription verification failed.",
        },
        {
          status: 400,
        }
      );
    }

    await prisma.$transaction([
      prisma.subscription.update({
        where: {
          id: subscription.id,
        },
        data: {
          latestPaymentId:
            razorpay_payment_id,
          status: "ACTIVE",
        },
      }),

      prisma.user.update({
        where: {
          id: userId,
        },
        data: {
          isPremium: true,
          premiumUnlockedAt:
            new Date(),
        },
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        message:
          "Subscription verified. Premium access activated.",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error(
      "Verify subscription error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to verify subscription.",
      },
      {
        status: 500,
      }
    );
  }
}
