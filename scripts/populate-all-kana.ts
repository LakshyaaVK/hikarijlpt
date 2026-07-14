import { prisma } from "../src/lib/prisma";

const hiraganaData = [
  { char: "あ", exampleWord: "あめ", exampleReading: "ame", exampleMeaning: "rain", mnemonic: "Looks like an Apple with a stem." },
  { char: "い", exampleWord: "いぬ", exampleReading: "inu", exampleMeaning: "dog", mnemonic: "Looks like two Eels swimming side by side." },
  { char: "う", exampleWord: "うみ", exampleReading: "umi", exampleMeaning: "sea", mnemonic: "Looks like a U on its side." },
  { char: "え", exampleWord: "えき", exampleReading: "eki", exampleMeaning: "station", mnemonic: "Looks like an Exotic bird." },
  { char: "お", exampleWord: "おとこ", exampleReading: "otoko", exampleMeaning: "man", mnemonic: "Looks like an Owl on a branch." },
  { char: "か", exampleWord: "かさ", exampleReading: "kasa", exampleMeaning: "umbrella", mnemonic: "Looks like a Car parked by a cliff." },
  { char: "き", exampleWord: "き", exampleReading: "ki", exampleMeaning: "tree", mnemonic: "Looks like a Key." },
  { char: "く", exampleWord: "くつ", exampleReading: "kutsu", exampleMeaning: "shoes", mnemonic: "Looks like the beak of a Cuckoo bird." },
  { char: "け", exampleWord: "けいさつ", exampleReading: "keisatsu", exampleMeaning: "police", mnemonic: "Looks like a Keg of beer." },
  { char: "こ", exampleWord: "こども", exampleReading: "kodomo", exampleMeaning: "child", mnemonic: "Looks like two Koi fish swimming." },
  { char: "さ", exampleWord: "さかな", exampleReading: "sakana", exampleMeaning: "fish", mnemonic: "Looks like a face looking Sideways." },
  { char: "し", exampleWord: "した", exampleReading: "shita", exampleMeaning: "under", mnemonic: "Looks like a Shepherd's hook." },
  { char: "す", exampleWord: "すいか", exampleReading: "suika", exampleMeaning: "watermelon", mnemonic: "Looks like a Swing going in a loop." },
  { char: "せ", exampleWord: "せかい", exampleReading: "sekai", exampleMeaning: "world", mnemonic: "Looks like setting Sun rays." },
  { char: "そ", exampleWord: "そら", exampleReading: "sora", exampleMeaning: "sky", mnemonic: "Looks like a zigzagging Sewing stitch." },
  { char: "た", exampleWord: "たべもの", exampleReading: "tabemono", exampleMeaning: "food", mnemonic: "Looks like the letters 't' and 'a'." },
  { char: "ち", exampleWord: "ちず", exampleReading: "chizu", exampleMeaning: "map", mnemonic: "Looks like a Cheerleader holding a pom-pom." },
  { char: "つ", exampleWord: "つき", exampleReading: "tsuki", exampleMeaning: "moon", mnemonic: "Looks like a Tsunami wave." },
  { char: "て", exampleWord: "て", exampleReading: "te", exampleMeaning: "hand", mnemonic: "Looks like a broken Tennis racket." },
  { char: "と", exampleWord: "とり", exampleReading: "tori", exampleMeaning: "bird", mnemonic: "Looks like a Toe with a thorn in it." },
  { char: "な", exampleWord: "なつ", exampleReading: "natsu", exampleMeaning: "summer", mnemonic: "Looks like a Nun kneeling in prayer." },
  { char: "に", exampleWord: "にく", exampleReading: "niku", exampleMeaning: "meat", mnemonic: "Looks like a Knee cap and leg." },
  { char: "ぬ", exampleWord: "ぬの", exampleReading: "nuno", exampleMeaning: "cloth", mnemonic: "Looks like Noodles tangled together." },
  { char: "ね", exampleWord: "ねこ", exampleReading: "neko", exampleMeaning: "cat", mnemonic: "Looks like a cat caught in a Net." },
  { char: "の", exampleWord: "のみもの", exampleReading: "nomimono", exampleMeaning: "drink", mnemonic: "Looks like a NO smoking sign." },
  { char: "は", exampleWord: "はな", exampleReading: "hana", exampleMeaning: "flower", mnemonic: "Looks like a capital 'H' and 'a'." },
  { char: "ひ", exampleWord: "ひと", exampleReading: "hito", exampleMeaning: "person", mnemonic: "Looks like a grinning face going 'Hee hee'." },
  { char: "ふ", exampleWord: "ふね", exampleReading: "fune", exampleMeaning: "ship", mnemonic: "Looks like Mount Fuji." },
  { char: "へ", exampleWord: "へや", exampleReading: "heya", exampleMeaning: "room", mnemonic: "Looks like a pointing Head." },
  { char: "ほ", exampleWord: "ほん", exampleReading: "hon", exampleMeaning: "book", mnemonic: "Looks like a Hoe digging the ground." },
  { char: "ま", exampleWord: "まち", exampleReading: "machi", exampleMeaning: "town", mnemonic: "Looks like a Mast of a ship with two sails." },
  { char: "み", exampleWord: "みみ", exampleReading: "mimi", exampleMeaning: "ear", mnemonic: "Looks like the number 21 (Me age)." },
  { char: "む", exampleWord: "むし", exampleReading: "mushi", exampleMeaning: "bug", mnemonic: "Looks like a Moo cow." },
  { char: "め", exampleWord: "め", exampleReading: "me", exampleMeaning: "eye", mnemonic: "Looks like an eye (Me in Japanese)." },
  { char: "も", exampleWord: "もの", exampleReading: "mono", exampleMeaning: "thing", mnemonic: "Looks like a fish hook catching More fish." },
  { char: "や", exampleWord: "やま", exampleReading: "yama", exampleMeaning: "mountain", mnemonic: "Looks like a Yak's head." },
  { char: "ゆ", exampleWord: "ゆき", exampleReading: "yuki", exampleMeaning: "snow", mnemonic: "Looks like a U-turn sign." },
  { char: "よ", exampleWord: "よる", exampleReading: "yoru", exampleMeaning: "night", mnemonic: "Looks like a Yo-yo spinning down." },
  { char: "ら", exampleWord: "らいしゅう", exampleReading: "raishuu", exampleMeaning: "next week", mnemonic: "Looks like a Rabbit facing right." },
  { char: "り", exampleWord: "りんご", exampleReading: "ringo", exampleMeaning: "apple", mnemonic: "Looks like a Ribbon." },
  { char: "る", exampleWord: "るす", exampleReading: "rusu", exampleMeaning: "absence", mnemonic: "Looks like a Route with a loop." },
  { char: "れ", exampleWord: "れきし", exampleReading: "rekishi", exampleMeaning: "history", mnemonic: "Looks like a person Resting." },
  { char: "ろ", exampleWord: "ろく", exampleReading: "roku", exampleMeaning: "six", mnemonic: "Looks like a Route without a loop." },
  { char: "わ", exampleWord: "わたし", exampleReading: "watashi", exampleMeaning: "I/me", mnemonic: "Looks like a Wasp." },
  { char: "を", exampleWord: "を", exampleReading: "wo", exampleMeaning: "(object marker)", mnemonic: "Looks like a person shouting 'Whoa!'." },
  { char: "ん", exampleWord: "ほん", exampleReading: "hon", exampleMeaning: "book", mnemonic: "Looks like a cursive 'n'." }
];

const katakanaData = [
  { char: "ア", exampleWord: "アメリカ", exampleReading: "amerika", exampleMeaning: "America", mnemonic: "Looks like an Axe." },
  { char: "イ", exampleWord: "インド", exampleReading: "indo", exampleMeaning: "India", mnemonic: "Looks like an Eagle looking down." },
  { char: "ウ", exampleWord: "ウサギ", exampleReading: "usagi", exampleMeaning: "rabbit", mnemonic: "Looks like the hiragana う but sharper." },
  { char: "エ", exampleWord: "エレベーター", exampleReading: "erebeetaa", exampleMeaning: "elevator", mnemonic: "Looks like an Elevator doors closing." },
  { char: "オ", exampleWord: "オレンジ", exampleReading: "orenji", exampleMeaning: "orange", mnemonic: "Looks like an Opera singer standing tall." },
  { char: "カ", exampleWord: "カメラ", exampleReading: "kamera", exampleMeaning: "camera", mnemonic: "Looks like the hiragana か without the dash." },
  { char: "キ", exampleWord: "ギター", exampleReading: "gitaa", exampleMeaning: "guitar", mnemonic: "Looks like a Key (just like hiragana)." },
  { char: "ク", exampleWord: "クラス", exampleReading: "kurasu", exampleMeaning: "class", mnemonic: "Looks like a Cook's hat." },
  { char: "ケ", exampleWord: "ケーキ", exampleReading: "keeki", exampleMeaning: "cake", mnemonic: "Looks like the letter K." },
  { char: "コ", exampleWord: "コーヒー", exampleReading: "koohii", exampleMeaning: "coffee", mnemonic: "Looks like two Corners." },
  { char: "サ", exampleWord: "サラダ", exampleReading: "sarada", exampleMeaning: "salad", mnemonic: "Looks like three Sardines stacked." },
  { char: "シ", exampleWord: "シャツ", exampleReading: "shatsu", exampleMeaning: "shirt", mnemonic: "Looks like a smiling face looking up." },
  { char: "ス", exampleWord: "スポーツ", exampleReading: "supootsu", exampleMeaning: "sports", mnemonic: "Looks like a Superman symbol framework." },
  { char: "セ", exampleWord: "センター", exampleReading: "sentaa", exampleMeaning: "center", mnemonic: "Looks like the hiragana せ." },
  { char: "ソ", exampleWord: "ソース", exampleReading: "soosu", exampleMeaning: "sauce", mnemonic: "Looks like a needle and thread Sewing." },
  { char: "タ", exampleWord: "タクシー", exampleReading: "takushii", exampleMeaning: "taxi", mnemonic: "Looks like a Tilted cross." },
  { char: "チ", exampleWord: "チーズ", exampleReading: "chiizu", exampleMeaning: "cheese", mnemonic: "Looks like a Cheerleader's leg." },
  { char: "ツ", exampleWord: "ツアー", exampleReading: "tsuaa", exampleMeaning: "tour", mnemonic: "Looks like a smiling face looking down (Tsunami drops)." },
  { char: "テ", exampleWord: "テレビ", exampleReading: "terebi", exampleMeaning: "TV", mnemonic: "Looks like a Telephone pole." },
  { char: "ト", exampleWord: "トイレ", exampleReading: "toire", exampleMeaning: "toilet", mnemonic: "Looks like a Totem pole." },
  { char: "ナ", exampleWord: "ナイフ", exampleReading: "naifu", exampleMeaning: "knife", mnemonic: "Looks like a Nutcracker." },
  { char: "ニ", exampleWord: "ニュース", exampleReading: "nyuusu", exampleMeaning: "news", mnemonic: "Looks like two Needles." },
  { char: "ヌ", exampleWord: "ヌードル", exampleReading: "nuudoru", exampleMeaning: "noodle", mnemonic: "Looks like a pair of chopsticks grabbing Noodles." },
  { char: "ネ", exampleWord: "ネクタイ", exampleReading: "nekutai", exampleMeaning: "necktie", mnemonic: "Looks like a bird in a Nest." },
  { char: "ノ", exampleWord: "ノート", exampleReading: "nooto", exampleMeaning: "notebook", mnemonic: "Looks like a Nose." },
  { char: "ハ", exampleWord: "ハンバーガー", exampleReading: "hanbaagaa", exampleMeaning: "hamburger", mnemonic: "Looks like a Hut." },
  { char: "ヒ", exampleWord: "ヒーター", exampleReading: "hiitaa", exampleMeaning: "heater", mnemonic: "Looks like a person's Heel." },
  { char: "フ", exampleWord: "フォーク", exampleReading: "fooku", exampleMeaning: "fork", mnemonic: "Looks like a Flag blowing in the wind." },
  { char: "ヘ", exampleWord: "ヘリコプター", exampleReading: "herikoputaa", exampleMeaning: "helicopter", mnemonic: "Same as hiragana へ." },
  { char: "ホ", exampleWord: "ホテル", exampleReading: "hoteru", exampleMeaning: "hotel", mnemonic: "Looks like a Holy cross." },
  { char: "マ", exampleWord: "マウス", exampleReading: "mausu", exampleMeaning: "mouse", mnemonic: "Looks like a Martini glass." },
  { char: "ミ", exampleWord: "ミルク", exampleReading: "miruku", exampleMeaning: "milk", mnemonic: "Looks like three Missiles flying." },
  { char: "ム", exampleWord: "ムード", exampleReading: "muudo", exampleMeaning: "mood", mnemonic: "Looks like a Moose's antlers." },
  { char: "メ", exampleWord: "メニュー", exampleReading: "menyuu", exampleMeaning: "menu", mnemonic: "Looks like a sword cutting a Melon." },
  { char: "モ", exampleWord: "モーター", exampleReading: "mootaa", exampleMeaning: "motor", mnemonic: "Similar to hiragana も but boxier." },
  { char: "ヤ", exampleWord: "ヤンキー", exampleReading: "yankii", exampleMeaning: "yankee (delinquent)", mnemonic: "Looks like a cracked Yak's horn." },
  { char: "ユ", exampleWord: "ユーロ", exampleReading: "yuuro", exampleMeaning: "euro", mnemonic: "Looks like a blocky U." },
  { char: "ヨ", exampleWord: "ヨガ", exampleReading: "yoga", exampleMeaning: "yoga", mnemonic: "Looks like a backwards E (Yodel)." },
  { char: "ラ", exampleWord: "ラジオ", exampleReading: "rajio", exampleMeaning: "radio", mnemonic: "Looks like a Raptor's claw." },
  { char: "リ", exampleWord: "リボン", exampleReading: "ribon", exampleMeaning: "ribbon", mnemonic: "Similar to hiragana り but stiffer." },
  { char: "ル", exampleWord: "ルール", exampleReading: "ruuru", exampleMeaning: "rule", mnemonic: "Looks like two Roots of a tree." },
  { char: "レ", exampleWord: "レモン", exampleReading: "remon", exampleMeaning: "lemon", mnemonic: "Looks like a bent leg (Resting)." },
  { char: "ロ", type: "katakana", exampleWord: "ロボット", exampleReading: "robotto", exampleMeaning: "robot", mnemonic: "Looks like a square box (Robot)." },
  { char: "ワ", exampleWord: "ワイン", exampleReading: "wain", exampleMeaning: "wine", mnemonic: "Looks like a Wine glass." },
  { char: "ヲ", exampleWord: "ヲタク", exampleReading: "wotaku", exampleMeaning: "otaku/geek (old spelling)", mnemonic: "Looks like a Wok with two handles." },
  { char: "ン", exampleWord: "パン", exampleReading: "pan", exampleMeaning: "bread", mnemonic: "Looks like a smiling face (one eye, long mouth)." }
];

async function main() {
  console.log("Adding comprehensive mnemonics and examples...");

  for (const item of hiraganaData) {
    if (!item.char) continue;
    await prisma.hiragana.updateMany({
      where: { character: item.char },
      data: {
        exampleWord: item.exampleWord,
        exampleReading: item.exampleReading,
        exampleMeaning: item.exampleMeaning,
        mnemonic: item.mnemonic,
      },
    });
  }

  for (const item of katakanaData) {
    if (!item.char) continue;
    await prisma.katakana.updateMany({
      where: { character: item.char },
      data: {
        exampleWord: item.exampleWord,
        exampleReading: item.exampleReading,
        exampleMeaning: item.exampleMeaning,
        mnemonic: item.mnemonic,
      },
    });
  }

  console.log("Done updating all Kana!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
