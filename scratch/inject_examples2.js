const fs = require('fs');

const vocabPath = 'src/data/vocab.json';
const vocabData = JSON.parse(fs.readFileSync(vocabPath, 'utf8'));

let matchCount = 0;
let modifyCount = 0;

for (let i = 1; i <= 10; i++) {
  try {
    const examples = JSON.parse(fs.readFileSync(`scratch/examples_${i}.json`, 'utf8'));
    for (const word in examples) {
      matchCount++;
      // Since there could be duplicate words (e.g. むだ, 意味), let's update all matching words
      let modified = false;
      for (const entry of vocabData) {
        if (entry.word === word) {
          entry.exampleSentence = examples[word].s;
          entry.exampleReading = examples[word].r;
          entry.exampleMeaning = examples[word].e;
          // Clean up the `examples` array we accidentally added
          if (entry.examples) {
            delete entry.examples;
          }
          modified = true;
        }
      }
      if (modified) {
        modifyCount++;
      } else {
        console.log(`Word not found in vocabData: ${word}`);
      }
    }
  } catch (e) {
    console.error(`Could not process scratch/examples_${i}.json:`, e.message);
  }
}

fs.writeFileSync(vocabPath, JSON.stringify(vocabData, null, 2), 'utf8');
console.log(`Matched ${matchCount} words from scratch files.`);
console.log(`Modified ${modifyCount} distinct words in vocab.json.`);
