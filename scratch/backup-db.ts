import { prisma } from "../src/lib/prisma";
import fs from "fs";
import path from "path";

async function backup() {
  const users = await prisma.user.findMany();
  const reviewItems = await prisma.reviewItem.findMany();
  const streaks = await prisma.streak.findMany();
  const histories = await prisma.reviewHistory.findMany();

  const backupData = {
    users,
    reviewItems,
    streaks,
    histories
  };

  const backupPath = path.join(__dirname, "backup.json");
  fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), "utf8");
  console.log(`Backed up ${users.length} users, ${reviewItems.length} review items, ${streaks.length} streaks, and ${histories.length} review histories to scratch/backup.json`);
}

backup().catch((e) => {
  console.error(e);
  process.exit(1);
});
