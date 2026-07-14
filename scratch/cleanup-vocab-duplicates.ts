import { prisma } from "../src/lib/prisma";
import { ContentType } from "@prisma/client";

async function main() {
  console.log("Locating duplicate vocabulary records with manual 'vocab-' IDs...");
  
  const leftovers = await prisma.vocabulary.findMany({
    where: {
      id: { startsWith: "vocab-" }
    }
  });

  console.log(`Found ${leftovers.length} duplicate records.`);

  for (const item of leftovers) {
    console.log(`Deleting duplicate: ${item.word} (${item.reading})`);
    
    // Delete associated AudioFiles
    await prisma.audioFile.deleteMany({
      where: { contentType: ContentType.VOCABULARY, contentId: item.id }
    });

    // Delete the vocabulary record
    await prisma.vocabulary.delete({
      where: { id: item.id }
    });
  }

  console.log("Cleanup finished!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
