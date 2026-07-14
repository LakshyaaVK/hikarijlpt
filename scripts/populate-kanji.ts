import { prisma } from "../src/lib/prisma";
import { JlptLevel } from "@prisma/client";

const kanjiChapters = [
  // 1. Count 1 to 5
  { character: "一", meaning: "One", onyomi: "イチ、イツ", kunyomi: "ひと-、ひと.つ", strokeCount: 1, group: "Count 1 to 5", exampleWord: "一日", exampleReading: "いちにち", exampleMeaning: "one day / first day of the month", mnemonic: "Just one horizontal line." },
  { character: "二", meaning: "Two", onyomi: "ニ、ジ", kunyomi: "ふた、ふた.つ", strokeCount: 2, group: "Count 1 to 5", exampleWord: "二日", exampleReading: "ふつか", exampleMeaning: "two days / second day of the month", mnemonic: "Two horizontal lines." },
  { character: "三", meaning: "Three", onyomi: "サン", kunyomi: "み、み.つ、みっ.つ", strokeCount: 3, group: "Count 1 to 5", exampleWord: "三日", exampleReading: "みっか", exampleMeaning: "three days / third day of the month", mnemonic: "Three horizontal lines." },
  { character: "四", meaning: "Four", onyomi: "シ", kunyomi: "よ、よ.つ、よっ.つ、よん", strokeCount: 5, group: "Count 1 to 5", exampleWord: "四日", exampleReading: "よっか", exampleMeaning: "four days / fourth day of the month", mnemonic: "Looks like a window with curtains." },
  { character: "五", meaning: "Five", onyomi: "ゴ", kunyomi: "いつ、いつ.つ", strokeCount: 4, group: "Count 1 to 5", exampleWord: "五日", exampleReading: "いつか", exampleMeaning: "five days / fifth day of the month", mnemonic: "Looks like a hand with 5 fingers grasping." },
  
  // 2. Count 6 to 10
  { character: "六", meaning: "Six", onyomi: "ロク", kunyomi: "む、む.つ、むっ.つ、むい", strokeCount: 4, group: "Count 6 to 10", exampleWord: "六日", exampleReading: "むいか", exampleMeaning: "six days / sixth day of the month", mnemonic: "A top hat on top of two legs." },
  { character: "七", meaning: "Seven", onyomi: "シチ", kunyomi: "なな、なな.つ、なの", strokeCount: 2, group: "Count 6 to 10", exampleWord: "七日", exampleReading: "なのか", exampleMeaning: "seven days / seventh day of the month", mnemonic: "An upside-down number 7." },
  { character: "八", meaning: "Eight", onyomi: "ハチ", kunyomi: "や、や.つ、やっ.つ、よう", strokeCount: 2, group: "Count 6 to 10", exampleWord: "八日", exampleReading: "ようか", exampleMeaning: "eight days / eighth day of the month", mnemonic: "Two lines parting; looks like a mountain peak." },
  { character: "九", meaning: "Nine", onyomi: "キュウ、ク", kunyomi: "ここの、ここの.つ", strokeCount: 2, group: "Count 6 to 10", exampleWord: "九日", exampleReading: "ここのか", exampleMeaning: "nine days / ninth day of the month", mnemonic: "Looks like a person running." },
  { character: "十", meaning: "Ten", onyomi: "ジュウ、ジッ", kunyomi: "とお、と", strokeCount: 2, group: "Count 6 to 10", exampleWord: "十日", exampleReading: "とおか", exampleMeaning: "ten days / tenth day of the month", mnemonic: "A simple plus sign." },

  // 3. Nature 1
  { character: "日", meaning: "Day, Sun", onyomi: "ニチ、ジツ", kunyomi: "ひ、-び、-か", strokeCount: 4, group: "Nature 1", exampleWord: "日本", exampleReading: "にほん", exampleMeaning: "Japan", mnemonic: "A box with a line inside; looks like the sun." },
  { character: "月", meaning: "Month, Moon", onyomi: "ゲツ、ガツ", kunyomi: "つき", strokeCount: 4, group: "Nature 1", exampleWord: "月曜日", exampleReading: "げつようび", exampleMeaning: "Monday", mnemonic: "A crescent moon with clouds." },
  { character: "川", meaning: "River", onyomi: "セン", kunyomi: "かわ", strokeCount: 3, group: "Nature 1", exampleWord: "小川", exampleReading: "おがわ", exampleMeaning: "brook / stream", mnemonic: "Three flowing lines of a river." },
  { character: "山", meaning: "Mountain", onyomi: "サン", kunyomi: "やま", strokeCount: 3, group: "Nature 1", exampleWord: "富士山", exampleReading: "ふじさん", exampleMeaning: "Mt. Fuji", mnemonic: "Three mountain peaks." },

  // 4. Nature 2
  { character: "火", meaning: "Fire", onyomi: "カ", kunyomi: "ひ、-び、ほ-", strokeCount: 4, group: "Nature 2", exampleWord: "火曜日", exampleReading: "かようび", exampleMeaning: "Tuesday", mnemonic: "A person with arms up in panic around fire sparks." },
  { character: "水", meaning: "Water", onyomi: "スイ", kunyomi: "みず、みず-", strokeCount: 4, group: "Nature 2", exampleWord: "水曜日", exampleReading: "すいようび", exampleMeaning: "Wednesday", mnemonic: "Water splashing out from a stream." },
  { character: "木", meaning: "Tree, Wood", onyomi: "ボク、モク", kunyomi: "き、こ-", strokeCount: 4, group: "Nature 2", exampleWord: "木曜日", exampleReading: "もくようび", exampleMeaning: "Thursday", mnemonic: "A tree trunk with branches and roots." },
  { character: "本", meaning: "Book, Source", onyomi: "ホン", kunyomi: "もと", strokeCount: 5, group: "Nature 2", exampleWord: "日本語", exampleReading: "にほんご", exampleMeaning: "Japanese language", mnemonic: "A tree with a mark indicating its root/origin." },
  { character: "土", meaning: "Soil, Earth", onyomi: "ド、ト", kunyomi: "つち", strokeCount: 3, group: "Nature 2", exampleWord: "土曜日", exampleReading: "どようび", exampleMeaning: "Saturday", mnemonic: "A plant growing out of the soil." },
  { character: "去", meaning: "Past, Go away", onyomi: "キョ、コ", kunyomi: "さ.る", strokeCount: 5, group: "Nature 2", exampleWord: "去年", exampleReading: "きょねん", exampleMeaning: "last year", mnemonic: "A lid closing over a container, locking it in the past." },

  // 5. People 1
  { character: "王", meaning: "King", onyomi: "オウ", kunyomi: "", strokeCount: 4, group: "People 1", exampleWord: "女王", exampleReading: "じょおう", exampleMeaning: "queen", mnemonic: "Three horizontal lines representing heaven, earth, and mankind, joined by a king." },
  { character: "生", meaning: "Life, Birth", onyomi: "セイ、ショウ", kunyomi: "い.きる、う.む、なま", strokeCount: 5, group: "People 1", exampleWord: "学生", exampleReading: "がくせい", exampleMeaning: "student", mnemonic: "A plant growing out of the ground." },
  { character: "国", meaning: "Country", onyomi: "コク", kunyomi: "くに", strokeCount: 8, group: "People 1", exampleWord: "外国", exampleReading: "がいこく", exampleMeaning: "foreign country", mnemonic: "A king enclosed inside border walls." },
  { character: "刀", meaning: "Sword", onyomi: "トウ", kunyomi: "かたな", strokeCount: 2, group: "People 1", exampleWord: "日本刀", exampleReading: "にほんとう", exampleMeaning: "Japanese sword", mnemonic: "Looks like a curved sword blade." },
  { character: "力", meaning: "Power", onyomi: "リョク、リキ", kunyomi: "ちから", strokeCount: 2, group: "People 1", exampleWord: "電力", exampleReading: "でんりょく", exampleMeaning: "electricity / electric power", mnemonic: "Looks like a flexed arm showing off muscle power." },
  { character: "弓", meaning: "Bow", onyomi: "キュウ", kunyomi: "ゆみ", strokeCount: 3, group: "People 1", exampleWord: "弓道", exampleReading: "きゅうどう", exampleMeaning: "Japanese archery", mnemonic: "Looks like a bent bow string." },

  // 6. Place 1
  { character: "市", meaning: "City, Market", onyomi: "シ", kunyomi: "いち", strokeCount: 5, group: "Place 1", exampleWord: "市民", exampleReading: "しみん", exampleMeaning: "citizen", mnemonic: "A market stall under a roof." },
  { character: "田", meaning: "Rice field", onyomi: "デン", kunyomi: "た", strokeCount: 5, group: "Place 1", exampleWord: "田舎", exampleReading: "いなか", exampleMeaning: "countryside / rural area", mnemonic: "A grid dividing a square rice field." },
  { character: "町", meaning: "Town", onyomi: "チョウ", kunyomi: "まち", strokeCount: 7, group: "Place 1", exampleWord: "町長", exampleReading: "ちょうちょう", exampleMeaning: "town mayor", mnemonic: "Fields (田) next to a street corner (丁) make a town." },
  { character: "村", meaning: "Village", onyomi: "ソン", kunyomi: "むら", strokeCount: 7, group: "Place 1", exampleWord: "村人", exampleReading: "むらびと", exampleMeaning: "villager", mnemonic: "Trees (木) matching rules (寸) form a village." },

  // 7. People 2
  { character: "父", meaning: "Father", onyomi: "フ", kunyomi: "ちち、とう-さん", strokeCount: 4, group: "People 2", exampleWord: "お父さん", exampleReading: "おとうさん", exampleMeaning: "father", mnemonic: "Crossing sticks representing authority." },
  { character: "母", meaning: "Mother", onyomi: "ボ", kunyomi: "はは、かあ-さん", strokeCount: 5, group: "People 2", exampleWord: "お母さん", exampleReading: "おかあさん", exampleMeaning: "mother", mnemonic: "A woman with two dots representing breasts feeding a child." },
  { character: "子", meaning: "Child", onyomi: "シ、ス", kunyomi: "こ", strokeCount: 3, group: "People 2", exampleWord: "子ども", exampleReading: "こども", exampleMeaning: "child", mnemonic: "A baby with outstretched arms in swaddling clothes." },
  { character: "女", meaning: "Woman", onyomi: "ジョ、ニョ", kunyomi: "おんな、め", strokeCount: 3, group: "People 2", exampleWord: "女の子", exampleReading: "おんなのこ", exampleMeaning: "girl", mnemonic: "A kneeling woman bowing gracefully." },
  { character: "好", meaning: "Like, Favorite", onyomi: "コウ", kunyomi: "す.き、よ.い", strokeCount: 6, group: "People 2", exampleWord: "大好きな", exampleReading: "だいすきな", exampleMeaning: "beloved / very favorite", mnemonic: "A woman (女) holding her baby child (子) because she likes them." },
  { character: "男", meaning: "Man", onyomi: "ダン、ナン", kunyomi: "おとこ", strokeCount: 7, group: "People 2", exampleWord: "男の子", exampleReading: "おとこのこ", exampleMeaning: "boy", mnemonic: "Power (力) working in the rice fields (田) represents a man." },

  // 8. People 3
  { character: "人", meaning: "Person", onyomi: "ジン、ニン", kunyomi: "ひと", strokeCount: 2, group: "People 3", exampleWord: "日本人", exampleReading: "にほんじん", exampleMeaning: "Japanese person", mnemonic: "Two legs of a standing human." },
  { character: "入", meaning: "Enter, Insert", onyomi: "ニュウ", kunyomi: "はい.る、い.れる", strokeCount: 2, group: "People 3", exampleWord: "入口", exampleReading: "いりぐち", exampleMeaning: "entrance", mnemonic: "A person entering through a tent door." },
  { character: "毎", meaning: "Every", onyomi: "マイ", kunyomi: "ごと", strokeCount: 6, group: "People 3", exampleWord: "毎日", exampleReading: "まいにち", exampleMeaning: "every day", mnemonic: "A woman carrying hairpins daily." },
  { character: "友", meaning: "Friend", onyomi: "ユウ", kunyomi: "とも", strokeCount: 4, group: "People 3", exampleWord: "友達", exampleReading: "ともだち", exampleMeaning: "friend / friends", mnemonic: "Two hands clasped together in friendship." },
  { character: "反", meaning: "Anti-, Opposite", onyomi: "ハン、ホン", kunyomi: "そ.る", strokeCount: 4, group: "People 3", exampleWord: "反対", exampleReading: "はんたい", exampleMeaning: "opposite / opposition", mnemonic: "A hand sliding down a cliff wall in opposition." },

  // 9. Body 1
  { character: "口", meaning: "Mouth", onyomi: "コウ、ク", kunyomi: "くち、ぐち", strokeCount: 3, group: "Body 1", exampleWord: "出口", exampleReading: "でぐち", exampleMeaning: "exit", mnemonic: "An open mouth shape." },
  { character: "言", meaning: "Say, Word", onyomi: "ゲン、ゴン", kunyomi: "い.う、こと", strokeCount: 7, group: "Body 1", exampleWord: "言葉", exampleReading: "ことば", exampleMeaning: "words / language", mnemonic: "Lines representing speech emerging from a mouth." },
  { character: "目", meaning: "Eye", onyomi: "モク、ボク", kunyomi: "め", strokeCount: 5, group: "Body 1", exampleWord: "目薬", exampleReading: "めぐすり", exampleMeaning: "eye drops", mnemonic: "An eye turned vertically." },
  { character: "見", meaning: "See, Look", onyomi: "ケン", kunyomi: "み.る、み.せる", strokeCount: 7, group: "Body 1", exampleWord: "花見", exampleReading: "ハナミ", exampleMeaning: "cherry blossom viewing", mnemonic: "An eye (目) walking on legs to see things." },
  { character: "自", meaning: "Self", onyomi: "ジ、シ", kunyomi: "みずか.ら", strokeCount: 6, group: "Body 1", exampleWord: "自分", exampleReading: "じぶん", exampleMeaning: "oneself", mnemonic: "Pointing to one's nose to refer to oneself." },
  { character: "耳", meaning: "Ear", onyomi: "ジ", kunyomi: "みみ", strokeCount: 6, group: "Body 1", exampleWord: "耳鳴り", exampleReading: "みみなり", exampleMeaning: "ringing in the ears", mnemonic: "The detailed shape of an ear canal." },

  // 10. Body 2
  { character: "首", meaning: "Neck, Leader", onyomi: "シュ", kunyomi: "くび", strokeCount: 9, group: "Body 2", exampleWord: "首都", exampleReading: "しゅと", exampleMeaning: "capital city", mnemonic: "A head with horns/hair showing the neck." },
  { character: "手", meaning: "Hand", onyomi: "シュ", kunyomi: "て", strokeCount: 4, group: "Body 2", exampleWord: "下手な", exampleReading: "へたな", exampleMeaning: "unskillful / poor at", mnemonic: "A hand with fingers spread out." },
  { character: "心", meaning: "Heart, Mind", onyomi: "シン", kunyomi: "こころ", strokeCount: 4, group: "Body 2", exampleWord: "安心", exampleReading: "あんしん", exampleMeaning: "peace of mind / relief", mnemonic: "Four chambers of a beating heart." },
  { character: "体", meaning: "Body", onyomi: "タイ、テイ", kunyomi: "からだ", strokeCount: 7, group: "Body 2", exampleWord: "体重", exampleReading: "たいじゅう", exampleMeaning: "body weight", mnemonic: "A person (人) leaning on a tree (本) to rest their body." },

  // 11. Count 100, 1000
  { character: "百", meaning: "Hundred", onyomi: "ヒャク、ビャク", kunyomi: "", strokeCount: 6, group: "Count 100, 1000", exampleWord: "三百", exampleReading: "さんびゃく", exampleMeaning: "three hundred", mnemonic: "Adding a line above white (白) to count a hundred." },
  { character: "千", meaning: "Thousand", onyomi: "セン", kunyomi: "ち", strokeCount: 3, group: "Count 100, 1000", exampleWord: "千円", exampleReading: "せんえん", exampleMeaning: "one thousand yen", mnemonic: "Looks like a person with a line through them." },
  { character: "万", meaning: "Ten Thousand", onyomi: "マン、バン", kunyomi: "", strokeCount: 3, group: "Count 100, 1000", exampleWord: "一万", exampleReading: "いちまん", exampleMeaning: "ten thousand", mnemonic: "A scorpion-like symbol denoting a large number." },
  { character: "円", meaning: "Yen, Circle", onyomi: "エン", kunyomi: "まる.い", strokeCount: 4, group: "Count 100, 1000", exampleWord: "千円", exampleReading: "せんえん", exampleMeaning: "one thousand yen", mnemonic: "A round boundary containing money coins." }
];

async function main() {
  console.log("Seeding extensive N5 Kanji database...");

  // Find the kanji unit
  let unit = await prisma.unit.findUnique({
    where: { slug: "n5-kanji-1" },
  });

  if (!unit) {
    unit = await prisma.unit.create({
      data: {
        title: "N5 Kanji Course",
        slug: "n5-kanji-1",
        description: "Learn basic N5 Kanji characters in chapters.",
        level: JlptLevel.N5,
        contentType: "KANJI",
        orderIndex: 12,
        isPublished: true,
        iconEmoji: "🈴",
        estimatedMinutes: 30,
      },
    });
  }

  // Seeding Kanji characters
  for (let i = 0; i < kanjiChapters.length; i++) {
    const k = kanjiChapters[i];
    await prisma.kanji.upsert({
      where: { character: k.character },
      update: {
        meaning: k.meaning,
        onyomi: k.onyomi,
        kunyomi: k.kunyomi,
        strokeCount: k.strokeCount,
        group: k.group,
        exampleWord: k.exampleWord,
        exampleReading: k.exampleReading,
        exampleMeaning: k.exampleMeaning,
        mnemonic: k.mnemonic,
        jlptLevel: JlptLevel.N5,
      },
      create: {
        character: k.character,
        meaning: k.meaning,
        onyomi: k.onyomi,
        kunyomi: k.kunyomi,
        strokeCount: k.strokeCount,
        group: k.group,
        exampleWord: k.exampleWord,
        exampleReading: k.exampleReading,
        exampleMeaning: k.exampleMeaning,
        mnemonic: k.mnemonic,
        jlptLevel: JlptLevel.N5,
      },
    });
  }

  console.log("✅ Kanji seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
