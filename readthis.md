# Razorpay ₹299 Monthly Subscription Integration Plan

This plan explains how to implement a ₹299 per month Razorpay subscription for the JLPT learning platform.

The purpose of this subscription is to upgrade a normal user to the Premium tier and allow access to premium JLPT lessons, quizzes, mock tests, and other restricted content.

This implementation uses Razorpay Subscriptions, not a one-time payment.

---

# 1. Subscription Type

The Premium plan will cost:

₹299 per month

The user will be charged automatically every month until the subscription is cancelled, completed, halted, or expired.

Razorpay Subscriptions should be used instead of Razorpay Orders because Razorpay Orders are meant for one-time payments.

The subscription flow will be:

User clicks Buy Premium
↓
Backend creates a Razorpay subscription
↓
Razorpay Checkout opens
↓
User completes the first payment
↓
Frontend sends payment details to the backend
↓
Backend verifies the payment signature
↓
Premium access is unlocked
↓
Razorpay automatically charges the user every month
↓
Webhooks update the subscription status in the database

---

# 2. Important Technical Decisions

## 2.1 Should we use Prisma Migrate or Prisma DB Push?

Use:

```bash
npx prisma migrate dev --name add_razorpay_subscription
npx prisma generate
```

Do not use `npx prisma db push` for this feature unless the project is only a temporary prototype.

### Reason

`prisma migrate dev` creates a migration file that records the database changes.

This is better because:

* The database changes are tracked.
* Other developers can apply the same migration.
* Changes can be committed to GitHub.
* Production deployment becomes easier.
* Database changes are easier to manage.
* Payment-related database changes should be properly documented.

For production, use:

```bash
npx prisma migrate deploy
```

Do not use `prisma migrate dev` on the production server.

---

# 3. Razorpay Dashboard Setup

## 3.1 Create a Razorpay account

Create a Razorpay account and complete the required account and business verification.

During development, use Razorpay Test Mode.

Test Mode does not deduct real money.

---

## 3.2 Generate Razorpay Test API keys

Open the Razorpay Dashboard.

Go to:

Account and Settings
→ API Keys
→ Generate Test Key

Razorpay will provide:

```text
Key ID
Key Secret
```

Example:

```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx
```

The Key Secret must never be added to frontend code.

---

## 3.3 Create a ₹299 monthly plan

Create a Razorpay Plan with the following details:

```text
Plan Name: JLPT N4 Premium
Amount: ₹299
Billing Period: Monthly
Billing Interval: 1
```

After creating the plan, Razorpay will provide a Plan ID.

Example:

```text
plan_ABC123456789
```

Save the Plan ID in `.env.local`.

---

# 4. Environment Variables

Add the following values to `.env.local`:

```env
DATABASE_URL=your_supabase_postgresql_database_url

RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_PREMIUM_PLAN_ID=plan_your_plan_id

NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_key_id

RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

Important:

```text
RAZORPAY_KEY_SECRET
```

must never have the `NEXT_PUBLIC_` prefix.

Any variable with `NEXT_PUBLIC_` can become visible in frontend JavaScript.

Only the Razorpay Key ID may be exposed to the frontend.

---

# 5. Database Schema Changes

For a monthly subscription, storing only `isPremium` is not enough.

The application must also store:

* The Razorpay subscription ID
* Subscription status
* Billing period information
* Payment information
* Cancellation information
* Subscription history

The recommended solution is to create a separate Subscription model.

Update `prisma/schema.prisma`.

```prisma
enum SubscriptionStatus {
  CREATED
  AUTHENTICATED
  ACTIVE
  PENDING
  HALTED
  CANCELLED
  COMPLETED
  EXPIRED
}

model User {
  id            String         @id @default(cuid())
  name          String
  email         String         @unique
  password      String

  isPremium     Boolean        @default(false)
  premiumUnlockedAt DateTime?

  subscriptions Subscription[]

  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
}

model Subscription {
  id                       String             @id @default(cuid())

  userId                   String

  razorpaySubscriptionId   String             @unique
  razorpayPlanId           String

  status                   SubscriptionStatus @default(CREATED)

  latestPaymentId          String?            @unique

  currentPeriodStart       DateTime?
  currentPeriodEnd         DateTime?

  cancelledAt              DateTime?

  createdAt                DateTime           @default(now())
  updatedAt                DateTime           @updatedAt

  user                     User               @relation(
    fields: [userId],
    references: [id],
    onDelete: Cascade
  )
}
```

After updating the Prisma schema, run:

```bash
npx prisma format
npx prisma migrate dev --name add_razorpay_subscription
npx prisma generate
```

---

# 6. Why a Separate Subscription Model Is Better

A separate Subscription model is recommended because a user may:

* Cancel a subscription
* Subscribe again later
* Have failed payment attempts
* Have an expired subscription
* Change to another plan
* Require payment support
* Need subscription history
* Have more than one subscription record over time

If subscription data is stored only inside the User model, old subscription information may be lost.

---

# 7. Install Razorpay

Run the following command inside the project folder:

```bash
npm install razorpay
```

The Node.js `crypto` module does not need to be installed because it is already included with Node.js.

---

# 8. Razorpay Configuration

Create a Razorpay configuration file.

Example location:

```text
src/lib/razorpay.ts
```

Add:

```typescript
import Razorpay from "razorpay";

if (!process.env.RAZORPAY_KEY_ID) {
  throw new Error("RAZORPAY_KEY_ID is missing");
}

if (!process.env.RAZORPAY_KEY_SECRET) {
  throw new Error("RAZORPAY_KEY_SECRET is missing");
}

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export default razorpay;
```

---

# 9. Create Subscription API Route

Create or update:

```text
src/app/api/razorpay/create-subscription/route.ts
```

This route must:

1. Confirm the user is logged in.
2. Get the user ID from the server-side session.
3. Check whether the user already has an active subscription.
4. Read the Plan ID from the backend environment.
5. Create a Razorpay subscription.
6. Save the subscription in the database.
7. Return the subscription ID to the frontend.

The frontend must never send the final Plan ID or subscription amount.

The backend must decide which Razorpay Plan is used.

Example:

```typescript
import { NextResponse } from "next/server";
import razorpay from "@/lib/razorpay";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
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

    const userId = session.user.id;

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
```

---

# 10. Why `total_count` Is Required

Razorpay needs to know how many billing cycles the subscription may run.

Example:

```typescript
total_count: 120
```

This means:

```text
120 monthly billing cycles
```

That is equal to ten years.

The user may still cancel the subscription before completing all 120 billing cycles.

A value of 120 is recommended because it behaves like a long-running monthly subscription.

Other possible values are:

```typescript
total_count: 12
```

For one year.

```typescript
total_count: 60
```

For five years.

Recommended:

```typescript
total_count: 120
```

---

# 11. Frontend Razorpay Checkout Button

Update:

```text
src/components/CheckoutButton.tsx
```

The button must:

1. Load the Razorpay Checkout script.
2. Call `/api/razorpay/create-subscription`.
3. Receive the Razorpay subscription ID.
4. Open Razorpay Checkout.
5. Receive payment details after success.
6. Send the payment details to the backend.
7. Wait for backend verification.
8. Redirect only after verification succeeds.

Example:

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    const existingScript =
      document.querySelector(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
      );

    if (existingScript) {
      resolve(true);
      return;
    }

    const script =
      document.createElement("script");

    script.src =
      "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

export default function CheckoutButton() {
  const router = useRouter();

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const handleSubscribe = async () => {
    try {
      setLoading(true);
      setMessage("");

      const scriptLoaded =
        await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          "Unable to load Razorpay Checkout."
        );
      }

      const createResponse = await fetch(
        "/api/razorpay/create-subscription",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
        }
      );

      const createData =
        await createResponse.json();

      if (!createResponse.ok) {
        throw new Error(
          createData.message ||
            "Unable to create subscription."
        );
      }

      const options = {
        key: createData.keyId,

        subscription_id:
          createData.subscriptionId,

        name: "Hikari",

        description:
          "JLPT N4 Premium – ₹299/month",

        handler: async function (
          response: any
        ) {
          try {
            const verificationResponse =
              await fetch(
                "/api/razorpay/verify-subscription",
                {
                  method: "POST",
                  headers: {
                    "Content-Type":
                      "application/json",
                  },
                  body: JSON.stringify({
                    razorpay_payment_id:
                      response.razorpay_payment_id,

                    razorpay_subscription_id:
                      response.razorpay_subscription_id,

                    razorpay_signature:
                      response.razorpay_signature,
                  }),
                }
              );

            const verificationData =
              await verificationResponse.json();

            if (!verificationResponse.ok) {
              throw new Error(
                verificationData.message ||
                  "Subscription verification failed."
              );
            }

            setMessage(
              "Payment successful. Premium access has been activated."
            );

            router.push("/dashboard");

            router.refresh();
          } catch (error) {
            const errorMessage =
              error instanceof Error
                ? error.message
                : "Verification failed.";

            setMessage(errorMessage);
          }
        },

        theme: {
          color: "#6C5CE7",
        },

        modal: {
          ondismiss: function () {
            setMessage(
              "Subscription payment was cancelled."
            );
          },
        },
      };

      const razorpayCheckout =
        new window.Razorpay(options);

      razorpayCheckout.on(
        "payment.failed",
        function (response: any) {
          setMessage(
            response.error?.description ||
              "Payment failed. Please try again."
          );
        }
      );

      razorpayCheckout.open();
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong.";

      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleSubscribe}
        disabled={loading}
      >
        {loading
          ? "Preparing subscription..."
          : "Get Premium – ₹299/month"}
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}
```

---

# 12. Subscription Verification API

Create:

```text
src/app/api/razorpay/verify-subscription/route.ts
```

This route must accept:

```text
razorpay_payment_id
razorpay_subscription_id
razorpay_signature
```

The route must:

1. Confirm the user is logged in.
2. Validate all payment fields.
3. Find the subscription stored for that user.
4. Confirm the submitted subscription ID matches the stored subscription ID.
5. Create the expected Razorpay signature.
6. Compare signatures securely.
7. Update the Subscription record.
8. Set the user as Premium.
9. Return a success response.

For Razorpay Subscriptions, the signature string is:

```text
razorpay_payment_id|razorpay_subscription_id
```

Example:

```typescript
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST(
  request: NextRequest
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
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

    const userId = session.user.id;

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
```

---

# 13. Why the Backend Must Use the Stored Subscription ID

The frontend sends:

```text
razorpay_subscription_id
```

However, the backend should not blindly trust it.

The backend already saved the subscription ID when it created the subscription.

Therefore, the backend should:

1. Find the subscription belonging to the logged-in user.
2. Check that the submitted ID matches the stored ID.
3. Use the stored ID to generate the signature.

This prevents:

* Subscription ownership confusion
* One user using another user’s subscription
* Invalid subscription IDs
* Premium access being assigned to the wrong account

---

# 14. Prevent Duplicate Subscriptions

Before creating a new subscription, check whether the user already has one with any of these statuses:

```text
CREATED
AUTHENTICATED
ACTIVE
PENDING
```

If such a subscription exists, return:

```json
{
  "success": false,
  "message": "You already have an active or pending subscription."
}
```

### Reason

Without this check, the user may click the button multiple times and accidentally create multiple subscriptions.

This could cause the user to be charged more than once every month.

---

# 15. Why Immediate Verification Is Not Enough

The verification route confirms only the first subscription payment.

Future payments happen automatically every month.

The user may not have the website open when Razorpay collects the next payment.

Therefore, the frontend cannot verify future monthly payments.

Razorpay webhooks are required.

Webhooks inform the backend when:

* A subscription becomes active
* A monthly charge succeeds
* A monthly charge fails
* A subscription becomes pending
* A subscription becomes halted
* A subscription is cancelled
* A subscription is completed
* A subscription expires

---

# 16. Razorpay Webhook Setup

Create a webhook in the Razorpay Dashboard.

Example webhook URL:

```text
https://yourdomain.com/api/razorpay/webhook
```

During local development, tools such as ngrok may be used to expose the local server.

Generate a webhook secret and save it:

```env
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

Recommended events:

```text
subscription.activated
subscription.charged
subscription.pending
subscription.halted
subscription.cancelled
subscription.completed
subscription.expired
payment.failed
```

---

# 17. Webhook API Route

Create:

```text
src/app/api/razorpay/webhook/route.ts
```

The webhook route must:

1. Read the raw request body.
2. Read the `x-razorpay-signature` header.
3. Generate an HMAC SHA256 signature.
4. Compare the signatures.
5. Read the event type.
6. Find the subscription in the database.
7. Update the subscription status.
8. Enable or disable Premium access.
9. Return HTTP 200.

Example:

```typescript
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";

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
```

---

# 18. Webhook Event Actions

Use the following actions for subscription events.

## subscription.activated

Action:

```text
Set subscription status to ACTIVE
Set isPremium to true
```

Reason:

The subscription has been activated successfully.

---

## subscription.charged

Action:

```text
Keep isPremium as true
Save the latest payment ID
Update the current billing period
```

Reason:

The monthly recurring payment succeeded.

---

## subscription.pending

Action:

```text
Set subscription status to PENDING
Temporarily keep Premium access if using a grace period
```

Reason:

The payment may have failed, but Razorpay may retry it.

Recommended grace period:

```text
3 days
```

During the grace period, the user may temporarily retain Premium access.

---

## subscription.halted

Action:

```text
Set subscription status to HALTED
Set isPremium to false
```

Reason:

Razorpay has stopped retrying the recurring payment.

The user should no longer receive Premium access.

---

## subscription.cancelled

Recommended action:

```text
Set subscription status to CANCELLED
Save the cancellation date
Keep Premium until the current paid billing period ends
```

Reason:

The user has already paid for the current billing period.

Cancelling should normally stop future renewals, not remove already-paid access immediately.

---

## subscription.completed

Action:

```text
Set subscription status to COMPLETED
Set isPremium to false after the final paid period ends
```

Reason:

The subscription has completed all configured billing cycles.

---

## subscription.expired

Action:

```text
Set subscription status to EXPIRED
Set isPremium to false
```

Reason:

The subscription is no longer valid.

---

# 19. Cancellation Decision

The recommended cancellation policy is:

```text
Cancel at the end of the current billing cycle
```

Example:

A user pays on August 10.

The user cancels on August 20.

The user should continue to have Premium access until approximately September 10.

After the current billing period ends:

```text
isPremium = false
```

This is fair because the user already paid for the complete month.

---

# 20. Premium Access Middleware

Frontend hiding is not enough.

A user could manually call premium APIs.

Premium content must be protected on the backend.

Create a server-side premium access function.

Example:

```typescript
import prisma from "@/lib/prisma";

export async function checkPremiumAccess(
  userId: string
) {
  const subscription =
    await prisma.subscription.findFirst({
      where: {
        userId,
        status: "ACTIVE",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

  if (!subscription) {
    return false;
  }

  if (
    subscription.currentPeriodEnd &&
    subscription.currentPeriodEnd <
      new Date()
  ) {
    return false;
  }

  return true;
}
```

Use this check before returning premium lessons.

Example:

```typescript
const hasPremium =
  await checkPremiumAccess(userId);

if (!hasPremium) {
  return NextResponse.json(
    {
      success: false,
      message:
        "Premium subscription is required.",
    },
    {
      status: 403,
    }
  );
}
```

---

# 21. Frontend Premium Display

The dashboard may show different content based on the user’s Premium status.

Example:

```tsx
{user.isPremium ? (
  <div>
    <h2>Premium Member</h2>

    <p>
      You have access to all JLPT N4
      premium lessons.
    </p>

    <button>
      Continue Premium Lessons
    </button>
  </div>
) : (
  <div>
    <h2>Upgrade to Premium</h2>

    <p>
      Unlock all JLPT N4 lessons,
      quizzes, and mock tests.
    </p>

    <CheckoutButton />
  </div>
)}
```

Remember that frontend checks are only for displaying the interface.

Actual access must always be checked by the backend.

---

# 22. Subscription Testing Plan

## 22.1 Database migration test

Run:

```bash
npx prisma migrate dev --name add_razorpay_subscription
npx prisma generate
```

Open Prisma Studio:

```bash
npx prisma studio
```

Confirm that the User and Subscription tables contain the new fields.

---

## 22.2 Create subscription test

1. Log in to the application.
2. Open the pricing page.
3. Click Get Premium – ₹299/month.
4. Confirm that the Razorpay modal opens.
5. Confirm that the amount is ₹299.
6. Confirm that a Subscription record is created with status CREATED.

---

## 22.3 Payment verification test

1. Complete a Razorpay Test Mode payment.
2. Confirm that the frontend sends:

```text
razorpay_payment_id
razorpay_subscription_id
razorpay_signature
```

3. Confirm that the backend verifies the signature.
4. Confirm that the Subscription status changes to ACTIVE.
5. Confirm that `User.isPremium` changes to true.
6. Confirm that the dashboard opens.
7. Confirm that Premium lessons are accessible.

---

## 22.4 Invalid signature test

Send an incorrect Razorpay signature.

Expected result:

```json
{
  "success": false,
  "message": "Subscription verification failed."
}
```

The user must not receive Premium access.

---

## 22.5 Duplicate subscription test

Click the subscription button again after an active subscription already exists.

Expected result:

```json
{
  "success": false,
  "message": "You already have an active or pending subscription."
}
```

A new Razorpay subscription must not be created.

---

## 22.6 Webhook test

Send or trigger Razorpay Test Mode webhook events.

Verify:

```text
subscription.activated
→ isPremium becomes true

subscription.charged
→ isPremium remains true

subscription.pending
→ status becomes PENDING

subscription.halted
→ isPremium becomes false

subscription.cancelled
→ status becomes CANCELLED

subscription.completed
→ isPremium becomes false

subscription.expired
→ isPremium becomes false
```

---

# 23. Security Rules

Follow these security rules:

1. Never expose `RAZORPAY_KEY_SECRET` to the frontend.
2. Never accept the subscription amount from the frontend.
3. Never accept the Plan ID from the frontend.
4. Never trust the frontend success callback alone.
5. Always verify the Razorpay signature on the backend.
6. Always identify the user using the authenticated server session.
7. Never accept the user ID from the frontend.
8. Match the subscription ID with the subscription stored in the database.
9. Check that the subscription belongs to the correct Razorpay Plan.
10. Use Razorpay webhooks for recurring payment updates.
11. Verify webhook signatures.
12. Prevent duplicate active subscriptions.
13. Protect premium APIs on the backend.
14. Keep `.env.local` out of GitHub.
15. Use Test Mode before enabling Live Mode.

---

# 24. Files to Create or Modify

```text
prisma/
└── schema.prisma

src/
├── app/
│   └── api/
│       └── razorpay/
│           ├── create-subscription/
│           │   └── route.ts
│           │
│           ├── verify-subscription/
│           │   └── route.ts
│           │
│           └── webhook/
│               └── route.ts
│
├── components/
│   └── CheckoutButton.tsx
│
└── lib/
    ├── prisma.ts
    ├── razorpay.ts
    └── premium.ts

.env.local
```

---

# 25. Final Recommended Flow

```text
User logs in
        ↓
User clicks Get Premium – ₹299/month
        ↓
Frontend calls create-subscription API
        ↓
Backend checks for existing subscriptions
        ↓
Backend creates Razorpay subscription
        ↓
Backend saves subscription with CREATED status
        ↓
Frontend opens Razorpay Checkout
        ↓
User completes payment
        ↓
Frontend receives Razorpay payment details
        ↓
Frontend sends details to verify-subscription API
        ↓
Backend checks authenticated user
        ↓
Backend finds saved subscription
        ↓
Backend checks subscription ownership
        ↓
Backend checks Razorpay Plan ID
        ↓
Backend verifies HMAC signature
        ↓
Subscription becomes ACTIVE
        ↓
User becomes Premium
        ↓
Dashboard redirects to Premium content
        ↓
Future monthly payments are handled by Razorpay
        ↓
Webhook updates subscription status
        ↓
Premium access is enabled or disabled automatically
```

---

# 26. Final Answers to the Open Questions

## Should we use Prisma Migrate or Prisma DB Push?

Answer:

```bash
npx prisma migrate dev --name add_razorpay_subscription
```

Reason:

This is a real payment feature. Database changes should be tracked through migrations.

---

## Should we use Razorpay Orders or Razorpay Subscriptions?

Answer:

Use Razorpay Subscriptions.

Reason:

The user must be charged ₹299 every month. Razorpay Orders are for one-time payments.

---

## Should Premium unlock after the frontend reports success?

Answer:

No.

Reason:

Frontend data can be modified. Premium must unlock only after backend signature verification.

---

## Should the backend trust the subscription ID sent by the frontend?

Answer:

No.

Reason:

The backend should compare it with the subscription ID stored when the subscription was created.

---

## Is the verification endpoint enough for monthly payments?

Answer:

No.

Reason:

Future monthly payments occur without the user opening the website. Webhooks are required.

---

## What should happen when a user cancels?

Answer:

Keep Premium access until the current billing period ends.

Reason:

The user already paid for the current month.

---

## What should happen if recurring payment retries fail?

Answer:

Set the subscription status to HALTED and remove Premium access.

Reason:

The user should not retain Premium access when monthly payments are no longer successful.

---

## What should `total_count` be?

Answer:

```typescript
total_count: 120
```

Reason:

It allows up to ten years of monthly billing while still allowing the user to cancel at any time.

---

# 27. Final Recommendation

Use this implementation:

```text
₹299 per month
Razorpay Subscriptions
Prisma migrations
Separate Subscription table
Backend signature verification
Authenticated user identification
Duplicate subscription prevention
Razorpay webhook handling
Premium backend route protection
Cancellation at billing-period end
```

This structure is suitable for a real JLPT Premium subscription system and is safer than simply changing `isPremium` after the frontend Checkout callback.
