import { prisma } from "../src/lib/prisma";
import { UnitStatus } from "@prisma/client";

async function main() {
  console.log("Unlocking Kanji and preceding units for all users...");

  const users = await prisma.user.findMany();
  if (users.length === 0) {
    console.log("No users found in the database. Please sign in to the app first so your account is created.");
    return;
  }

  const units = await prisma.unit.findMany({
    orderBy: { orderIndex: "asc" },
  });

  for (const user of users) {
    console.log(`Unlocking for user: ${user.displayName || user.email}`);

    for (const unit of units) {
      if (unit.slug === "n5-kanji-1") {
        // Unlock the Kanji unit
        await prisma.unitProgress.upsert({
          where: {
            userId_unitId: {
              userId: user.id,
              unitId: unit.id,
            },
          },
          update: {
            status: UnitStatus.UNLOCKED,
          },
          create: {
            userId: user.id,
            unitId: unit.id,
            status: UnitStatus.UNLOCKED,
            unlockedAt: new Date(),
          },
        });
        console.log(`- Set ${unit.slug} (${unit.title}) to UNLOCKED`);
      } else if (unit.orderIndex < 12) {
        // Mark all preceding units as COMPLETED
        await prisma.unitProgress.upsert({
          where: {
            userId_unitId: {
              userId: user.id,
              unitId: unit.id,
            },
          },
          update: {
            status: UnitStatus.COMPLETED,
            lessonsCompleted: 10, // Mock complete chapters
          },
          create: {
            userId: user.id,
            unitId: unit.id,
            status: UnitStatus.COMPLETED,
            lessonsCompleted: 10,
            unlockedAt: new Date(),
            completedAt: new Date(),
          },
        });
        console.log(`- Set ${unit.slug} (${unit.title}) to COMPLETED`);
      }
    }
  }

  console.log("✅ All units up to Kanji unlocked successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
