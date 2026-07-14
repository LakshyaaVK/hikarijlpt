const fs = require('fs');

const vocabPath = 'src/data/vocab.json';
const data = JSON.parse(fs.readFileSync(vocabPath, 'utf8'));

let newVocab = [];
let globalLessonIndex = 1;

// Collect all words
let allWords = data;

// Calculate sizes
const totalWords = allWords.length;
const numChunks = 50; 
const baseSize = Math.floor(totalWords / numChunks);
const remainder = totalWords % numChunks;

let startIndex = 0;
for (let i = 0; i < numChunks; i++) {
  const currentSize = baseSize + (i < remainder ? 1 : 0);
  const chunk = allWords.slice(startIndex, startIndex + currentSize);
  
  // Find the most common theme in this chunk based on the old group name to give it a nice title
  const themeCounts = {};
  chunk.forEach(item => {
    // extract base theme
    const theme = item.group.replace(/Lesson \d+:\s*/, '').replace(/\s*\(Part \d+\)$/, '');
    themeCounts[theme] = (themeCounts[theme] || 0) + 1;
  });
  
  let bestTheme = '';
  let maxCount = 0;
  for (const [t, c] of Object.entries(themeCounts)) {
    if (c > maxCount) {
      maxCount = c;
      bestTheme = t;
    }
  }
  
  // Create a nice part suffix if the same theme repeats
  const newGroupName = `Lesson ${String(globalLessonIndex).padStart(2, '0')}: ${bestTheme}`;
  
  chunk.forEach(item => {
    item.group = newGroupName;
    newVocab.push(item);
  });
  
  startIndex += currentSize;
  globalLessonIndex++;
}

// Post-process to add Part 1, Part 2 etc. for repeating themes
const groupThemes = newVocab.map(x => x.group);
const themeOccurrences = {};
groupThemes.forEach(g => {
  themeOccurrences[g] = (themeOccurrences[g] || 0) + 1;
});

// We actually need to figure out how many LESSONS have the same theme.
const lessonTitles = new Set();
newVocab.forEach(x => lessonTitles.add(x.group));

const themeToLessons = {};
for (const title of lessonTitles) {
  const theme = title.replace(/Lesson \d+:\s*/, '');
  if (!themeToLessons[theme]) themeToLessons[theme] = [];
  themeToLessons[theme].push(title);
}

for (const [theme, titles] of Object.entries(themeToLessons)) {
  if (titles.length > 1) {
    titles.forEach((title, idx) => {
      // Find all items with this title and append (Part X)
      newVocab.forEach(item => {
        if (item.group === title) {
          item.group = `${title} (Part ${idx + 1})`;
        }
      });
    });
  }
}

fs.writeFileSync(vocabPath, JSON.stringify(newVocab, null, 2), 'utf8');

// Print statistics
const counts = {};
let lastGroup = null;
let currentGroupCount = 0;

newVocab.forEach(x => {
  counts[x.group] = (counts[x.group] || 0) + 1;
});

console.log(`Split into ${Object.keys(counts).length} sections.`);
for (const [g, c] of Object.entries(counts)) {
  console.log(`${g}: ${c} words`);
}
