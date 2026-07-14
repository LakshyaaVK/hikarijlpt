import { prisma } from "../src/lib/prisma";

async function main() {
  console.log("Reordering Kana: Moving Y, W, N to the end and combining them...");

  // Update Hiragana
  // 1. Shift R row up (orderIndex 35..39)
  const rHiragana = await prisma.hiragana.findMany({ where: { group: "r" }, orderBy: { orderIndex: "asc" } });
  for (let i = 0; i < rHiragana.length; i++) {
    await prisma.hiragana.update({
      where: { id: rHiragana[i].id },
      data: { orderIndex: 35 + i },
    });
  }

  // 2. Combine Y, W, N into "y_w_n" and set orderIndex (40..45)
  const ywnHiragana = await prisma.hiragana.findMany({
    where: { group: { in: ["y", "w", "n_consonant"] } },
    orderBy: { orderIndex: "asc" },
  });
  
  for (let i = 0; i < ywnHiragana.length; i++) {
    await prisma.hiragana.update({
      where: { id: ywnHiragana[i].id },
      data: { group: "y_w_n", orderIndex: 40 + i },
    });
  }

  // Update Katakana
  // 1. Shift R row up (orderIndex 35..39)
  const rKatakana = await prisma.katakana.findMany({ where: { group: "r" }, orderBy: { orderIndex: "asc" } });
  for (let i = 0; i < rKatakana.length; i++) {
    await prisma.katakana.update({
      where: { id: rKatakana[i].id },
      data: { orderIndex: 35 + i },
    });
  }

  // 2. Combine Y, W, N into "y_w_n" and set orderIndex (40..45)
  const ywnKatakana = await prisma.katakana.findMany({
    where: { group: { in: ["y", "w", "n_consonant"] } },
    orderBy: { orderIndex: "asc" },
  });
  
  for (let i = 0; i < ywnKatakana.length; i++) {
    await prisma.katakana.update({
      where: { id: ywnKatakana[i].id },
      data: { group: "y_w_n", orderIndex: 40 + i },
    });
  }

  console.log("Done reordering Kana!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
