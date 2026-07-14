import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    throw new Error("CLERK_WEBHOOK_SECRET is not set");
  }

  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new NextResponse("Missing svix headers", { status: 400 });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(WEBHOOK_SECRET);
  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Webhook verification failed:", err);
    return new NextResponse("Invalid signature", { status: 400 });
  }

  const eventType = evt.type;

  if (eventType === "user.created") {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;
    const email = email_addresses[0]?.email_address;

    if (!email) {
      return new NextResponse("No email found", { status: 400 });
    }

    await prisma.user.upsert({
      where: { clerkId: id },
      update: {
        email,
        displayName: [first_name, last_name].filter(Boolean).join(" ") || null,
        avatarUrl: image_url,
      },
      create: {
        clerkId: id,
        email,
        displayName: [first_name, last_name].filter(Boolean).join(" ") || null,
        avatarUrl: image_url,
      },
    });
  }

  if (eventType === "user.updated") {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;
    const email = email_addresses[0]?.email_address;

    if (email) {
      await prisma.user.upsert({
        where: { clerkId: id },
        update: {
          email,
          displayName: [first_name, last_name].filter(Boolean).join(" ") || null,
          avatarUrl: image_url,
        },
        create: {
          clerkId: id,
          email,
          displayName: [first_name, last_name].filter(Boolean).join(" ") || null,
          avatarUrl: image_url,
        },
      });
    }
  }

  if (eventType === "user.deleted") {
    const { id } = evt.data;
    if (id) {
      await prisma.user.delete({
        where: { clerkId: id },
      }).catch(() => {
        // User might not exist in our DB yet
      });
    }
  }

  return new NextResponse("OK", { status: 200 });
}
