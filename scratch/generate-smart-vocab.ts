import fs from 'fs';
import path from 'path';

const vocabPath = path.join(process.cwd(), 'src/data/vocab.json');
const data = JSON.parse(fs.readFileSync(vocabPath, 'utf8'));

interface VocabEntry {
  word: string;
  kana: string;
  meaning: string;
}

// Helper to clean words
const cleanWord = (raw: string) => raw.replace(/[［\[（\(].*?[］\]）\)]/g, '').replace(/[〜～~。、]/g, '').trim() || raw.trim();

// Categories to hold words for templating
const categories: Record<string, VocabEntry[]> = {
  Person: [],
  Place: [],
  Time: [],
  Food: [],
  Object: [],
  TransitiveVerb: [],
  MotionVerb: [],
  IntransitiveVerb: [],
  Adjective: [],
  Greeting: []
};

// Words to exclude from being used as random fillers (to keep sentences simple)
const excludeFromFillers = new Set(['わたし', 'あなた', 'これ', 'それ', 'あれ']);

// 1. Categorize the vocabulary
for (const item of data) {
  const w = cleanWord(item.word);
  const k = cleanWord(item.reading);
  const mean = item.meaning.toLowerCase();
  const pos = item.partOfSpeech;

  const entry = { word: w, kana: k, meaning: item.meaning };

  if (pos === 'Verb') {
    if (mean.includes('go') || mean.includes('come') || mean.includes('return') || mean.includes('arrive')) {
      categories.MotionVerb.push(entry);
    } else if (mean.includes('eat') || mean.includes('drink') || mean.includes('buy') || mean.includes('read') || mean.includes('see') || mean.includes('write') || mean.includes('listen')) {
      categories.TransitiveVerb.push(entry);
    } else {
      categories.IntransitiveVerb.push(entry);
    }
  } else if (pos.includes('Adjective')) {
    categories.Adjective.push(entry);
  } else if (['おはよう', 'こんにちは', 'こんばんは', 'すみません', 'ありがとう'].some(g => k.includes(g))) {
    categories.Greeting.push(entry);
  } else {
    // Nouns
    if (mean.includes('person') || mean.includes('teacher') || mean.includes('student') || mean.includes('friend') || mean.includes('mother') || mean.includes('father') || mean.includes('mr') || mean.includes('ms')) {
      categories.Person.push(entry);
    } else if (mean.includes('school') || mean.includes('bank') || mean.includes('station') || mean.includes('hospital') || mean.includes('park') || mean.includes('country') || mean.includes('company')) {
      categories.Place.push(entry);
    } else if (mean.includes('today') || mean.includes('tomorrow') || mean.includes('yesterday') || mean.includes('morning') || mean.includes('day') || mean.includes('week') || mean.includes('month') || mean.includes('year') || mean.includes('time')) {
      categories.Time.push(entry);
    } else if (mean.includes('apple') || mean.includes('bread') || mean.includes('meat') || mean.includes('fish') || mean.includes('water') || mean.includes('tea') || mean.includes('coffee') || mean.includes('food') || mean.includes('eat')) {
      categories.Food.push(entry);
    } else {
      categories.Object.push(entry);
    }
  }
}

// Fallbacks if categories are empty
const FB = {
  Person: categories.Person.length > 0 ? categories.Person : [{ word: '田中さん', kana: 'たなかさん', meaning: 'Mr. Tanaka' }],
  Place: categories.Place.length > 0 ? categories.Place : [{ word: '学校', kana: 'がっこう', meaning: 'school' }],
  Time: categories.Time.length > 0 ? categories.Time : [{ word: '明日', kana: 'あした', meaning: 'tomorrow' }],
  Food: categories.Food.length > 0 ? categories.Food : [{ word: 'パン', kana: 'パン', meaning: 'bread' }],
  Object: categories.Object.length > 0 ? categories.Object : [{ word: '本', kana: 'ほん', meaning: 'book' }],
  TransitiveVerb: categories.TransitiveVerb.length > 0 ? categories.TransitiveVerb : [{ word: '買います', kana: 'かいます', meaning: 'buy' }],
  MotionVerb: categories.MotionVerb.length > 0 ? categories.MotionVerb : [{ word: '行きます', kana: 'いきます', meaning: 'go' }],
  Adjective: categories.Adjective.length > 0 ? categories.Adjective : [{ word: '新しい', kana: 'あたらしい', meaning: 'new' }]
};

// Seeded random for consistent but unique sentences
let seed = 12345;
function randomChoice<T>(arr: T[]): T {
  seed = (seed * 9301 + 49297) % 233280;
  const rnd = seed / 233280;
  return arr[Math.floor(rnd * arr.length)];
}

// Ensure unique components by combining word with a unique ID
let globalCounter = 0;

interface RawVocabItem {
  word: string;
  reading: string;
  meaning: string;
  partOfSpeech: string;
}

function generateForWord(item: RawVocabItem) {
  globalCounter++;
  const w = cleanWord(item.word);
  const k = cleanWord(item.reading);
  const mean = item.meaning;
  const pos = item.partOfSpeech;
  const meanLow = mean.toLowerCase();

  // Pick random fillers that ARE NOT the current word
  const getF = (catName: keyof typeof FB) => {
    let choices = FB[catName].filter(x => x.word !== w && !excludeFromFillers.has(x.word));
    if (choices.length === 0) choices = FB[catName];
    return randomChoice(choices);
  };

  let sentence = "";
  let reading = "";
  let english = "";

  // Greetings
  if (categories.Greeting.some(x => x.word === w || x.kana === k)) {
    return {
      sentence: `「${w}」と言いました。`,
      reading: `「 ${k} 」 と いいました。`,
      english: `I said, "${mean}".`
    };
  }

  // Verbs
  if (pos === 'Verb') {
    const time = getF('Time');
    const person = getF('Person');

    if (categories.MotionVerb.some(x => x.word === w)) {
      const place = getF('Place');
      const templates = [
        { s: `${time.word}、${place.word}へ${w}。`, r: `${time.kana}、 ${place.kana} へ ${k}。`, e: `${time.meaning}, I ${mean} to the ${place.meaning}.` },
        { s: `${person.word}と一緒に${place.word}へ${w}。`, r: `${person.kana} と いっしょ に ${place.kana} へ ${k}。`, e: `I ${mean} to the ${place.meaning} with ${person.meaning}.` }
      ];
      const t = templates[globalCounter % templates.length];
      return { sentence: t.s, reading: t.r, english: t.e };
    }

    if (categories.TransitiveVerb.some(x => x.word === w)) {
      const obj = (meanLow.includes('eat') || meanLow.includes('drink')) ? getF('Food') : getF('Object');
      const templates = [
        { s: `${time.word}、${obj.word}を${w}。`, r: `${time.kana}、 ${obj.kana} を ${k}。`, e: `${time.meaning}, I ${mean} the ${obj.meaning}.` },
        { s: `${person.word}は${obj.word}を${w}か。`, r: `${person.kana} は ${obj.kana} を ${k} か。`, e: `Did ${person.meaning} ${mean} the ${obj.meaning}?` }
      ];
      const t = templates[globalCounter % templates.length];
      return { sentence: t.s, reading: t.r, english: t.e };
    }

    // Intransitive or others
    return {
      sentence: `${time.word}、部屋で${w}。`,
      reading: `${time.kana}、 へや で ${k}。`,
      english: `${time.meaning}, I ${mean} in the room.`
    };
  }

  // Adjectives
  if (pos.includes('Adjective')) {
    const obj = getF('Object');
    const place = getF('Place');
    const templates = [
      { s: `この${obj.word}はとても${w}です。`, r: `この ${obj.kana} は とても ${k} です。`, e: `This ${obj.meaning} is very ${mean}.` },
      { s: `あの${place.word}は${w}ですね。`, r: `あの ${place.kana} は ${k} ですね。`, e: `That ${place.meaning} is ${mean}, isn't it?` },
      { s: `${w}ものを買いました。`, r: `${k} もの を かいました。`, e: `I bought something ${mean}.` }
    ];
    const t = templates[globalCounter % templates.length];
    return { sentence: t.s, reading: t.r, english: t.e };
  }

  // Nouns
  // Time Noun
  if (categories.Time.some(x => x.word === w)) {
    const verb = getF('MotionVerb');
    const place = getF('Place');
    return {
      sentence: `${w}、${place.word}へ${verb.word}。`,
      reading: `${k}、 ${place.kana} へ ${verb.kana}。`,
      english: `${mean}, I will ${verb.meaning} to the ${place.meaning}.`
    };
  }

  // Person Noun
  if (categories.Person.some(x => x.word === w)) {
    const verb = getF('MotionVerb');
    const place = getF('Place');
    return {
      sentence: `${w}と一緒に${place.word}へ${verb.word}。`,
      reading: `${k} と いっしょ に ${place.kana} へ ${verb.kana}。`,
      english: `I will ${verb.meaning} to the ${place.meaning} with ${mean}.`
    };
  }

  // Place Noun
  if (categories.Place.some(x => x.word === w)) {
    const verb = getF('MotionVerb');
    const time = getF('Time');
    return {
      sentence: `${time.word}、${w}へ${verb.word}。`,
      reading: `${time.kana}、 ${k} へ ${verb.kana}。`,
      english: `${time.meaning}, I will ${verb.meaning} to the ${mean}.`
    };
  }

  // Food Noun
  if (categories.Food.some(x => x.word === w)) {
    const time = getF('Time');
    return {
      sentence: `${time.word}、${w}を食べます。`,
      reading: `${time.kana}、 ${k} を たべます。`,
      english: `${time.meaning}, I will eat ${mean}.`
    };
  }

  // Generic Object
  const verb = getF('TransitiveVerb');
  const person = getF('Person');
  const templates = [
    { s: `新しい${w}を買いたいです。`, r: `あたらしい ${k} を かいたい です。`, e: `I want to buy a new ${mean}.` },
    { s: `${person.word}の${w}は机の上にあります。`, r: `${person.kana} の ${k} は つくえ の うえ に あります。`, e: `${person.meaning}'s ${mean} is on the desk.` },
    { s: `${w}を${verb.word}。`, r: `${k} を ${verb.kana}。`, e: `I will ${verb.meaning} the ${mean}.` }
  ];
  const t = templates[globalCounter % templates.length];
  return { sentence: t.s, reading: t.r, english: t.e };
}

// Generate for all
let updated = 0;
for (const item of data) {
  const gen = generateForWord(item);
  item.exampleSentence = gen.sentence;
  item.exampleReading = gen.reading;

  // Format english gracefully (capitalize first letter)
  let eng = gen.english;
  eng = eng.charAt(0).toUpperCase() + eng.slice(1);
  item.exampleMeaning = eng;
  updated++;
}

// Save
fs.writeFileSync(vocabPath, JSON.stringify(data, null, 2), 'utf8');
console.log(`Successfully generated ${updated} highly-diverse, cross-referenced N5 example sentences!`);
