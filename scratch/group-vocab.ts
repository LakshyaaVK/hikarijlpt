import fs from "fs";
import path from "path";

const vocabPath = path.join(__dirname, "../src/data/vocab.json");
const data = JSON.parse(fs.readFileSync(vocabPath, "utf8"));

// Define mapping from old groups to new themed sections
function getNewGroup(oldGroup: string, word: string): string {
  const g = oldGroup.toLowerCase();
  
  if (g.includes("greetings")) {
    if (word === "私" || word === "あなた" || word === "彼" || word === "彼女" || word === "友達" || word === "先生" || word === "学生" || word === "会社員" || word === "医者" || word === "人" || word === "子供") {
      return "Section 02: People & Occupations";
    }
    return "Section 01: Greetings & Expressions";
  }
  
  if (g.includes("family")) {
    return "Section 03: Family & Home";
  }
  
  if (g.includes("objects")) {
    return "Section 04: Everyday Objects & Tools";
  }
  
  if (g.includes("food")) {
    return "Section 05: Food & Drink";
  }
  
  if (g.includes("nature") || g.includes("weather")) {
    return "Section 09: Nature & Weather";
  }
  
  if (g.includes("time") || g.includes("days")) {
    return "Section 06: Time & Schedule";
  }
  
  if (g.includes("places") || g.includes("directions")) {
    return "Section 07: Places & Directions";
  }
  
  if (g.includes("travel")) {
    return "Section 08: Travel & Transport";
  }
  
  if (g.includes("actions") || g.includes("verbs")) {
    return "Section 10: Daily Actions & Verbs";
  }
  
  if (g.includes("adjectives")) {
    return "Section 11: Adjectives & Traits";
  }
  
  if (g.includes("preferences") || g.includes("hobbies")) {
    return "Section 12: Hobbies & Preferences";
  }
  
  if (g.includes("numbers") || g.includes("counters")) {
    return "Section 13: Numbers & Counters";
  }
  
  if (g.includes("work") || g.includes("school")) {
    if (word.includes("学") || word.includes("校") || word.includes("教") || word.includes("室")) {
      return "Section 07: Places & Directions";
    }
    return "Section 02: People & Occupations";
  }
  
  if (g.includes("shopping") || g.includes("money")) {
    return "Section 04: Everyday Objects & Tools";
  }
  
  return "Section 14: Miscellaneous";
}

const reorganized = data.map((item: any) => ({
  ...item,
  group: getNewGroup(item.group, item.word)
}));

// Group counts
const counts: Record<string, number> = {};
reorganized.forEach((item: any) => {
  counts[item.group] = (counts[item.group] || 0) + 1;
});

console.log("Reorganized counts:", counts);

// Save reorganized vocab back to src/data/vocab.json
fs.writeFileSync(vocabPath, JSON.stringify(reorganized, null, 2), "utf8");
console.log("vocab.json updated successfully!");
