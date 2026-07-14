import { prisma } from "../src/lib/prisma";

async function main() {
  const hSample = await prisma.hiragana.findMany({
    take: 3,
    select: { character: true, romaji: true, mnemonic: true }
  });
  const kSample = await prisma.katakana.findMany({
    take: 3,
    select: { character: true, romaji: true, mnemonic: true }
  });
  console.log("Hiragana database sample:", hSample);
  console.log("Katakana database sample:", kSample);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
