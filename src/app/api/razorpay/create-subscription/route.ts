import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { razorpay } from "@/lib/razorpay";

export async function POST() {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be logged in to subscribe.",
        },
        {
          status: 401,
        }
      );
    }

    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        {
          status: 404,
        }
      );
    }

    const userId = user.id;
    const planId = process.env.RAZORPAY_PREMIUM_PLAN_ID;

    if (!planId) {
      return NextResponse.json(
        {
          success: false,
          message: "Razorpay Premium Plan ID is missing.",
        },
        {
          status: 500,
        }
      );
    }

    const existingSubscription =
      await prisma.subscription.findFirst({
        where: {
          userId,
          status: {
            in: [
              "CREATED",
              "AUTHENTICATED",
              "ACTIVE",
              "PENDING",
            ],
          },
        },
      });

    if (existingSubscription) {
      return NextResponse.json(
        {
          success: false,
          message:
            "You already have an active or pending subscription.",
        },
        {
          status: 409,
        }
      );
    }

    const razorpaySubscription =
      await razorpay.subscriptions.create({
        plan_id: planId,
        total_count: 120,
        quantity: 1,
        customer_notify: 1,
        notes: {
          userId,
          product: "JLPT N4 Premium",
        },
      });

    await prisma.subscription.create({
      data: {
        userId,
        razorpaySubscriptionId:
          razorpaySubscription.id,
        razorpayPlanId: planId,
        status: "CREATED",
      },
    });

    return NextResponse.json(
      {
        success: true,
        subscriptionId:
          razorpaySubscription.id,
        keyId:
          process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "Create subscription error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to create Razorpay subscription.",
      },
      {
        status: 500,
      }
    );
  }
}
