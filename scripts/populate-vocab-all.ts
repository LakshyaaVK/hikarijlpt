import { prisma } from "../src/lib/prisma";
import { JlptLevel, ContentType } from "@prisma/client";
import fs from "fs";
import path from "path";

// Load the full level-structured vocabulary dataset (Minna no Nihongo N5)
const vocabData: any[] = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../src/data/vocab.json"), "utf8")
);

async function main() {
  console.log(`Seeding extensive N5 Vocabulary (${vocabData.length} records)...`);

  // 1. Create or Find the Vocabulary Unit
  let unit = await prisma.unit.findUnique({
    where: { slug: "n5-vocabulary-1" },
  });

  if (!unit) {
    unit = await prisma.unit.create({
      data: {
        title: "N5 Vocabulary — Minna no Nihongo",
        slug: "n5-vocabulary-1",
        description: "Structured N5 vocabulary across 13 themed sections: greetings, family, food, nature, time, places, travel, actions, adjectives, hobbies, numbers, weather, and occupations.",
        level: JlptLevel.N5,
        contentType: "VOCABULARY",
        orderIndex: 10,
        isPublished: true,
        iconEmoji: "📖",
        estimatedMinutes: 180,
      },
    });
  } else {
    // Update the unit description to reflect the full N5 list
    await prisma.unit.update({
      where: { id: unit.id },
      data: {
        title: "N5 Vocabulary — Minna no Nihongo",
        description: "Structured N5 vocabulary across 13 themed sections: greetings, family, food, nature, time, places, travel, actions, adjectives, hobbies, numbers, weather, and occupations.",
        estimatedMinutes: 180,
      }
    });
  }

  // 2. Clear out all existing Vocabulary and their associated AudioFile records in bulk (fast & clean)
  console.log("Wiping existing vocabulary and audio files from database...");
  
  // Deleting reviews that points to old vocabulary items first to prevent orphan reviews
  await prisma.reviewItem.deleteMany({
    where: { contentType: "VOCABULARY" }
  });

  await prisma.audioFile.deleteMany({
    where: { contentType: "VOCABULARY" }
  });

  await prisma.vocabulary.deleteMany({});

  // 3. Create all Vocabulary records in a single bulk insert
  console.log(`Inserting ${vocabData.length} vocabulary records in bulk...`);
  
  const vocabRecords = vocabData.map((item, idx) => ({
    // Auto-generate clean CUID-like IDs for standard mapping
    id: `vocab-n5-${String(idx).padStart(4, "0")}`,
    word: item.word,
    reading: item.reading,
    meaning: item.meaning,
    jlptLevel: JlptLevel.N5,
    partOfSpeech: item.partOfSpeech,
    exampleSentence: item.exampleSentence,
    exampleReading: item.exampleReading,
    exampleMeaning: item.exampleMeaning,
    difficulty: item.difficulty,
    notes: item.notes,
    group: item.group,
  }));

  await prisma.vocabulary.createMany({
    data: vocabRecords
  });

  // 4. Create all AudioFile records in a single bulk insert
  console.log("Generating audio files for all vocabulary records in bulk...");
  const audioRecords = vocabRecords.map(record => ({
    contentType: ContentType.VOCABULARY,
    contentId: record.id,
    url: `/api/tts?text=${encodeURIComponent(record.word)}`,
  }));

  await prisma.audioFile.createMany({
    data: audioRecords
  });

  console.log("✅ Seeding completed! 1000+ vocabulary records successfully imported in bulk.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });