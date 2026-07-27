import { prisma } from "@/lib/prisma";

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
