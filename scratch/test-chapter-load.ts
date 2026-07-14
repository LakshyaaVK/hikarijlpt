import { prisma } from "../src/lib/prisma";

async function main() {
  const slug = "n5-vocabulary-1";
  const chapterIndex = 0;

  const unit = await prisma.unit.findUnique({
    where: { slug },
  });

  if (!unit) {
    console.log("Unit not found");
    return;
  }

  console.log("Unit Content Type:", unit.contentType);

  let rawItems: any[] = [];
  if (unit.contentType === "VOCABULARY") {
    rawItems = await prisma.vocabulary.findMany({ orderBy: { word: "asc" } });
  }

  console.log("Raw items count:", rawItems.length);

  const groupedSections: { group: string; items: any[] }[] = [];
  rawItems.forEach((item) => {
    const groupName = item.group || "Misc";
    const existing = groupedSections.find((s) => s.group === groupName);
    if (existing) {
      existing.items.push(item);
    } else {
      groupedSections.push({ group: groupName, items: [item] });
    }
  });

  if (unit.contentType === "VOCABULARY") {
    groupedSections.sort((a, b) => a.group.localeCompare(b.group));
  }

  console.log("Grouped sections count:", groupedSections.length);
  groupedSections.forEach((s, idx) => {
    console.log(`- Group ${idx}: ${s.group} (${s.items.length} items)`);
  });

  const selectedGroup = groupedSections[chapterIndex];
  if (selectedGroup) {
    console.log("Selected group:", selectedGroup.group, "with", selectedGroup.items.length, "items");
  } else {
    console.log("Selected group is undefined");
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
