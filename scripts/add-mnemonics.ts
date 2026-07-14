import { prisma } from "../src/lib/prisma";

const hiraganaMnemonics = {
  "あ": { exampleWord: "あめ", exampleReading: "ame", exampleMeaning: "rain", mnemonic: "Looks like an Apple with a stem." },
  "い": { exampleWord: "いぬ", exampleReading: "inu", exampleMeaning: "dog", mnemonic: "Looks like two Eels swimming side by side." },
  "う": { exampleWord: "うみ", exampleReading: "umi", exampleMeaning: "sea", mnemonic: "Looks like a U on its side." },
  "え": { exampleWord: "えき", exampleReading: "eki", exampleMeaning: "station", mnemonic: "Looks like an Exotic bird." },
  "お": { exampleWord: "おとこ", exampleReading: "otoko", exampleMeaning: "man", mnemonic: "Looks like an Owl on a branch." },
};

const katakanaMnemonics = {
  "ア": { exampleWord: "アメリカ", exampleReading: "amerika", exampleMeaning: "America", mnemonic: "Looks like an Axe." },
  "イ": { exampleWord: "インド", exampleReading: "indo", exampleMeaning: "India", mnemonic: "Looks like an Eagle looking down." },
  "ウ": { exampleWord: "ウサギ", exampleReading: "usagi", exampleMeaning: "rabbit (loanword style)", mnemonic: "Looks like the hiragana う but sharper." },
  "エ": { exampleWord: "エレベーター", exampleReading: "erebeetaa", exampleMeaning: "elevator", mnemonic: "Looks like an Elevator doors closing." },
  "オ": { exampleWord: "オレンジ", exampleReading: "orenji", exampleMeaning: "orange", mnemonic: "Looks like an Opera singer standing tall." },
};

async function main() {
  console.log("Adding mnemonics and examples...");

  for (const [char, data] of Object.entries(hiraganaMnemonics)) {
    await prisma.hiragana.updateMany({
      where: { character: char },
      data: data,
    });
  }

  for (const [char, data] of Object.entries(katakanaMnemonics)) {
    await prisma.katakana.updateMany({
      where: { character: char },
      data: data,
    });
  }

  console.log("Done!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
