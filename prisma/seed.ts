import { JlptLevel, ContentType } from "@prisma/client";
import { prisma } from "../src/lib/prisma";
import fs from "fs";
import path from "path";

async function main() {
  console.log("Starting database seeding...");

  const hiraganaData = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../src/data/hiragana.json"), "utf8")
  );
  const katakanaData = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../src/data/katakana.json"), "utf8")
  );

  // 1. Seed Hiragana Levels
  console.log("Seeding Hiragana...");
  const hLevels = [
    { slug: "hiragana-1", title: "Hiragana Lvl 1: Basics", desc: "A, K, S rows", count: 15, emoji: "あ" },
    { slug: "hiragana-2", title: "Hiragana Lvl 2: Progress", desc: "T, N, H rows", count: 15, emoji: "た" },
    { slug: "hiragana-3", title: "Hiragana Lvl 3: Advancing", desc: "M, Y, R, W rows", count: 15, emoji: "ま" },
    { slug: "hiragana-4", title: "Hiragana Lvl 4: Mastery", desc: "N and variants", count: 1, emoji: "ん" }
  ]; // Wait, we have 46 characters. Let's just create 4 units and spread them.

  let hIndex = 0;
  let prevUnitId: string | undefined = undefined;

  // Insert Hiragana Characters first
  for (let i = 0; i < hiraganaData.length; i++) {
    const h = hiraganaData[i];
    await prisma.hiragana.upsert({
      where: { character: h.character },
      update: { romaji: h.reading, group: h.row, orderIndex: i, mnemonic: h.mnemonic },
      create: { character: h.character, romaji: h.reading, group: h.row, orderIndex: i, mnemonic: h.mnemonic },
    });
  }

  // Create Hiragana Units
  for (let i = 0; i < 4; i++) {
    const unitInfo = hLevels[i];
    const unitObj = (await prisma.unit.upsert({
      where: { slug: unitInfo.slug },
      update: { prerequisiteUnitId: prevUnitId },
      create: {
        title: unitInfo.title,
        slug: unitInfo.slug,
        description: unitInfo.desc,
        level: JlptLevel.N5,
        contentType: ContentType.HIRAGANA,
        orderIndex: i + 1,
        isPublished: true,
        iconEmoji: unitInfo.emoji,
        estimatedMinutes: 20,
        prerequisiteUnitId: prevUnitId,
      },
    })) as any;
    prevUnitId = unitObj.id;
  }
  const lastHiraganaId = prevUnitId;

  // 2. Seed Katakana Levels
  console.log("Seeding Katakana...");

  // Insert Katakana Characters
  for (let i = 0; i < katakanaData.length; i++) {
    const k = katakanaData[i];
    await prisma.katakana.upsert({
      where: { character: k.character },
      update: { romaji: k.reading, group: k.row, orderIndex: i, mnemonic: k.mnemonic },
      create: { character: k.character, romaji: k.reading, group: k.row, orderIndex: i, mnemonic: k.mnemonic },
    });
  }

  const kLevels = [
    { slug: "katakana-1", title: "Katakana Lvl 1: Basics", desc: "A, K, S rows", emoji: "ア" },
    { slug: "katakana-2", title: "Katakana Lvl 2: Progress", desc: "T, N, H rows", emoji: "タ" },
    { slug: "katakana-3", title: "Katakana Lvl 3: Advancing", desc: "M, Y, R, W rows", emoji: "マ" },
    { slug: "katakana-4", title: "Katakana Lvl 4: Mastery", desc: "N and variants", emoji: "ン" }
  ];

  for (let i = 0; i < 4; i++) {
    const unitInfo = kLevels[i];
    const unitObj = (await prisma.unit.upsert({
      where: { slug: unitInfo.slug },
      update: { prerequisiteUnitId: prevUnitId },
      create: {
        title: unitInfo.title,
        slug: unitInfo.slug,
        description: unitInfo.desc,
        level: JlptLevel.N5,
        contentType: ContentType.KATAKANA,
        orderIndex: 5 + i,
        isPublished: true,
        iconEmoji: unitInfo.emoji,
        estimatedMinutes: 20,
        prerequisiteUnitId: prevUnitId,
      },
    })) as any;
    prevUnitId = unitObj.id;
  }
  const lastKatakanaId = prevUnitId;

  // Final Kana Exam
  console.log("Seeding Final Exam...");
  const finalExamUnit = await prisma.unit.upsert({
    where: { slug: "kana-final-exam" },
    update: { prerequisiteUnitId: lastKatakanaId },
    create: {
      title: "Kana Final Exam",
      slug: "kana-final-exam",
      description: "Test your mastery of Hiragana and Katakana. 80% to pass!",
      level: JlptLevel.N5,
      contentType: ContentType.MIXED,
      orderIndex: 9,
      isPublished: true,
      iconEmoji: "🏆",
      estimatedMinutes: 10,
      prerequisiteUnitId: lastKatakanaId,
    },
  });
  prevUnitId = finalExamUnit.id;

  // 3. Seed Vocabulary (level-structured, Minna no Nihongo N5)
  console.log("Seeding Vocabulary...");
  const vocabData = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../src/data/vocab.json"), "utf8")
  );

  const vocabUnit = await prisma.unit.upsert({
    where: { slug: "n5-vocabulary-1" },
    update: { prerequisiteUnitId: prevUnitId },
    create: {
      title: "N5 Vocabulary — Minna no Nihongo",
      slug: "n5-vocabulary-1",
      description: "Structured N5 vocabulary across 15 themed levels: greetings, family, food, nature, time, places, travel, actions, adjectives, hobbies, numbers, weather, work, and shopping.",
      level: JlptLevel.N5,
      contentType: ContentType.VOCABULARY,
      orderIndex: 10,
      isPublished: true,
      iconEmoji: "📖",
      estimatedMinutes: 120,
      prerequisiteUnitId: prevUnitId,
    },
  });
  prevUnitId = vocabUnit.id;

  for (const v of vocabData) {
    const existing = await prisma.vocabulary.findFirst({ where: { word: v.word, reading: v.reading } });
    if (existing) {
      await prisma.vocabulary.update({
        where: { id: existing.id },
        data: {
          meaning: v.meaning,
          partOfSpeech: v.partOfSpeech,
          exampleSentence: v.exampleSentence,
          exampleReading: v.exampleReading,
          exampleMeaning: v.exampleMeaning,
          difficulty: v.difficulty,
          notes: v.notes,
          group: v.group,
        },
      });
    } else {
      const created = await prisma.vocabulary.create({
        data: {
          word: v.word,
          reading: v.reading,
          meaning: v.meaning,
          jlptLevel: JlptLevel.N5,
          partOfSpeech: v.partOfSpeech,
          exampleSentence: v.exampleSentence,
          exampleReading: v.exampleReading,
          exampleMeaning: v.exampleMeaning,
          difficulty: v.difficulty,
          notes: v.notes,
          group: v.group, // Themed learning level (e.g. "Level 1: Greetings & People")
        },
      });

      // Attach a Google TTS audio file record (same endpoint used by the flashcard player)
      await prisma.audioFile.create({
        data: {
          contentType: ContentType.VOCABULARY,
          contentId: created.id,
          url: `/api/tts?text=${encodeURIComponent(v.word)}`,
        },
      });
    }
  }

  // 4. Seed Grammar
  console.log("Seeding Grammar...");
  const grammarData = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../src/data/grammar.json"), "utf8")
  );

  const grammarUnit = await prisma.unit.upsert({
    where: { slug: "n5-grammar-1" },
    update: { prerequisiteUnitId: prevUnitId },
    create: {
      title: "N5 Grammar Tier 1",
      slug: "n5-grammar-1",
      description: "Learn basic sentence structure, particles, and politeness.",
      level: JlptLevel.N5,
      contentType: ContentType.GRAMMAR,
      orderIndex: 11,
      isPublished: true,
      iconEmoji: "📝",
      estimatedMinutes: 45,
      prerequisiteUnitId: prevUnitId,
    },
  });
  prevUnitId = grammarUnit.id;

  for (const g of grammarData) {
    const existing = await prisma.grammar.findUnique({ where: { slug: g.slug } });
    if (!existing) {
      const createdGrammar = await prisma.grammar.create({
        data: {
          title: g.title,
          slug: g.slug,
          meaning: g.meaning,
          explanation: g.explanation,
          structure: g.structure,
          whenToUse: g.whenToUse,
          whenNotToUse: g.whenNotToUse,
          commonMistakes: g.commonMistakes,
          comparison: g.comparison,
          jlptLevel: JlptLevel.N5,
          difficulty: g.difficulty,
          orderIndex: g.orderIndex,
        }
      });

      if (g.examples) {
        for (let i = 0; i < g.examples.length; i++) {
          const ex = g.examples[i];
          await prisma.grammarExample.create({
            data: {
              grammarId: createdGrammar.id,
              japanese: ex.japanese,
              reading: ex.reading,
              english: ex.english,
              orderIndex: i,
            }
          });
        }
      }
    }
  }

  // 5. Seed Kanji
  console.log("Seeding Kanji...");
  const kanjiData = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../src/data/kanji.json"), "utf8")
  );

  const kanjiUnit = await prisma.unit.upsert({
    where: { slug: "n5-kanji-1" },
    update: { prerequisiteUnitId: prevUnitId },
    create: {
      title: "N5 Kanji Tier 1",
      slug: "n5-kanji-1",
      description: "Learn your first 5 Kanji characters.",
      level: JlptLevel.N5,
      contentType: ContentType.KANJI,
      orderIndex: 12,
      isPublished: true,
      iconEmoji: "🈴",
      estimatedMinutes: 30,
      prerequisiteUnitId: prevUnitId,
    },
  });

  for (const k of kanjiData) {
    await prisma.kanji.upsert({
      where: { character: k.character },
      update: {},
      create: {
        character: k.character,
        meaning: k.meaning,
        onyomi: k.onyomi,
        kunyomi: k.kunyomi,
        strokeCount: k.strokeCount,
        jlptLevel: JlptLevel.N5,
        gradeLevel: k.gradeLevel,
        difficulty: k.difficulty,
        mnemonic: k.mnemonic,
      },
    });
  }

  console.log("✅ Seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });