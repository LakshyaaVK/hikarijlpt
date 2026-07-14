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
      const entry = vocabData.find(v => v.word === word);
      if (entry) {
        entry.examples = [examples[word]];
        modifyCount++;
      }
    }
  } catch (e) {
    console.error(`Could not process scratch/examples_${i}.json:`, e.message);
  }
}

fs.writeFileSync(vocabPath, JSON.stringify(vocabData, null, 2), 'utf8');
console.log(`Matched ${matchCount} words from scratch files.`);
console.log(`Modified ${modifyCount} entries in vocab.json.`);
