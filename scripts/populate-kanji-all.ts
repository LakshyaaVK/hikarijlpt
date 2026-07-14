import { prisma } from "../src/lib/prisma";
import { JlptLevel } from "@prisma/client";

export const kanjiData = [
  // === CHAPTER 1 ===
  // Count 1 to 5
  { character: "一", meaning: "One", onyomi: "イチ、イツ", kunyomi: "ひと-、ひと.つ", strokeCount: 1, group: "Count 1 to 5", exampleWord: "一日", exampleReading: "いちにち", exampleMeaning: "one day / first day of the month", mnemonic: "Just one horizontal line." },
  { character: "二", meaning: "Two", onyomi: "ニ、ジ", kunyomi: "ふた、ふた.つ", strokeCount: 2, group: "Count 1 to 5", exampleWord: "二日", exampleReading: "ふつか", exampleMeaning: "two days / second day of the month", mnemonic: "Two horizontal lines." },
  { character: "三", meaning: "Three", onyomi: "サン", kunyomi: "み、み.つ、みっ.つ", strokeCount: 3, group: "Count 1 to 5", exampleWord: "三日", exampleReading: "みっか", exampleMeaning: "three days / third day of the month", mnemonic: "Three horizontal lines." },
  { character: "四", meaning: "Four", onyomi: "シ", kunyomi: "よ、よ.つ、よっ.つ、よん", strokeCount: 5, group: "Count 1 to 5", exampleWord: "四日", exampleReading: "よっか", exampleMeaning: "four days / fourth day of the month", mnemonic: "Looks like a window with curtains." },
  { character: "五", meaning: "Five", onyomi: "ゴ", kunyomi: "いつ、いつ.つ", strokeCount: 4, group: "Count 1 to 5", exampleWord: "五日", exampleReading: "いつか", exampleMeaning: "five days / fifth day of the month", mnemonic: "Looks like a hand with 5 fingers grasping." },
  
  // Count 6 to 10
  { character: "六", meaning: "Six", onyomi: "ロク", kunyomi: "む、む.つ、むっ.つ、むい", strokeCount: 4, group: "Count 6 to 10", exampleWord: "六日", exampleReading: "むいか", exampleMeaning: "six days / sixth day of the month", mnemonic: "A top hat on top of two legs." },
  { character: "七", meaning: "Seven", onyomi: "シチ", kunyomi: "なな、なな.つ、なの", strokeCount: 2, group: "Count 6 to 10", exampleWord: "七日", exampleReading: "なのか", exampleMeaning: "seven days / seventh day of the month", mnemonic: "An upside-down number 7." },
  { character: "八", meaning: "Eight", onyomi: "ハチ", kunyomi: "や、や.つ、やっ.つ、よう", strokeCount: 2, group: "Count 6 to 10", exampleWord: "八日", exampleReading: "ようか", exampleMeaning: "eight days / eighth day of the month", mnemonic: "Two lines parting; looks like a mountain peak." },
  { character: "九", meaning: "Nine", onyomi: "キュウ、ク", kunyomi: "ここの、ここの.つ", strokeCount: 2, group: "Count 6 to 10", exampleWord: "九日", exampleReading: "ここのか", exampleMeaning: "nine days / ninth day of the month", mnemonic: "Looks like a person running." },
  { character: "十", meaning: "Ten", onyomi: "ジュウ、ジッ", kunyomi: "とお、と", strokeCount: 2, group: "Count 6 to 10", exampleWord: "十日", exampleReading: "とおか", exampleMeaning: "ten days / tenth day of the month", mnemonic: "A simple plus sign." },

  // Nature 1
  { character: "日", meaning: "Day, Sun", onyomi: "ニチ、ジツ", kunyomi: "ひ、-び、-か", strokeCount: 4, group: "Nature 1", exampleWord: "日本", exampleReading: "にほん", exampleMeaning: "Japan", mnemonic: "A box with a line inside; looks like the sun." },
  { character: "月", meaning: "Month, Moon", onyomi: "ゲツ、ガツ", kunyomi: "つき", strokeCount: 4, group: "Nature 1", exampleWord: "月曜日", exampleReading: "げつようび", exampleMeaning: "Monday", mnemonic: "A crescent moon with clouds." },
  { character: "川", meaning: "River", onyomi: "セン", kunyomi: "かわ", strokeCount: 3, group: "Nature 1", exampleWord: "小川", exampleReading: "おがわ", exampleMeaning: "brook / stream", mnemonic: "Three flowing lines of a river." },
  { character: "山", meaning: "Mountain", onyomi: "サン", kunyomi: "やま", strokeCount: 3, group: "Nature 1", exampleWord: "富士山", exampleReading: "ふじさん", exampleMeaning: "Mt. Fuji", mnemonic: "Three mountain peaks." },

  // Nature 2
  { character: "火", meaning: "Fire", onyomi: "カ", kunyomi: "ひ、-び、ほ-", strokeCount: 4, group: "Nature 2", exampleWord: "火曜日", exampleReading: "かようび", exampleMeaning: "Tuesday", mnemonic: "A person with arms up in panic around fire sparks." },
  { character: "水", meaning: "Water", onyomi: "スイ", kunyomi: "みず、みず-", strokeCount: 4, group: "Nature 2", exampleWord: "水曜日", exampleReading: "すいようび", exampleMeaning: "Wednesday", mnemonic: "Water splashing out from a stream." },
  { character: "木", meaning: "Tree, Wood", onyomi: "ボク、モク", kunyomi: "き、こ-", strokeCount: 4, group: "Nature 2", exampleWord: "木曜日", exampleReading: "もくようび", exampleMeaning: "Thursday", mnemonic: "A tree trunk with branches and roots." },
  { character: "本", meaning: "Book, Source", onyomi: "ホン", kunyomi: "もと", strokeCount: 5, group: "Nature 2", exampleWord: "日本語", exampleReading: "にほんご", exampleMeaning: "Japanese language", mnemonic: "A tree with a mark indicating its root/origin." },
  { character: "土", meaning: "Soil, Earth", onyomi: "ド、ト", kunyomi: "つち", strokeCount: 3, group: "Nature 2", exampleWord: "土曜日", exampleReading: "どようび", exampleMeaning: "Saturday", mnemonic: "A plant growing out of the soil." },
  { character: "去", meaning: "Past, Go away", onyomi: "キョ、コ", kunyomi: "さ.る", strokeCount: 5, group: "Nature 2", exampleWord: "去年", exampleReading: "きょねん", exampleMeaning: "last year", mnemonic: "A lid closing over a container, locking it in the past." },

  // People 1
  { character: "王", meaning: "King", onyomi: "オウ", kunyomi: "", strokeCount: 4, group: "People 1", exampleWord: "女王", exampleReading: "じょおう", exampleMeaning: "queen", mnemonic: "Three horizontal lines representing heaven, earth, and mankind, joined by a king." },
  { character: "生", meaning: "Life, Birth", onyomi: "セイ、ショウ", kunyomi: "い.きる、う.む、なま", strokeCount: 5, group: "People 1", exampleWord: "学生", exampleReading: "がくせい", exampleMeaning: "student", mnemonic: "A plant growing out of the ground." },
  { character: "国", meaning: "Country", onyomi: "国", kunyomi: "くに", strokeCount: 8, group: "People 1", exampleWord: "外国", exampleReading: "がいこく", exampleMeaning: "foreign country", mnemonic: "A king enclosed inside border walls." },
  { character: "刀", meaning: "Sword", onyomi: "トウ", kunyomi: "かたな", strokeCount: 2, group: "People 1", exampleWord: "日本刀", exampleReading: "にほんとう", exampleMeaning: "Japanese sword", mnemonic: "Looks like a curved sword blade." },
  { character: "力", meaning: "Power", onyomi: "リョク、リキ", kunyomi: "ちから", strokeCount: 2, group: "People 1", exampleWord: "電力", exampleReading: "でんりょく", exampleMeaning: "electricity / electric power", mnemonic: "Looks like a flexed arm showing off muscle power." },
  { character: "弓", meaning: "Bow", onyomi: "キュウ", kunyomi: "ゆみ", strokeCount: 3, group: "People 1", exampleWord: "弓道", exampleReading: "きゅうどう", exampleMeaning: "Japanese archery", mnemonic: "Looks like a bent bow string." },

  // Place 1
  { character: "市", meaning: "City, Market", onyomi: "シ", kunyomi: "いち", strokeCount: 5, group: "Place 1", exampleWord: "市民", exampleReading: "しみん", exampleMeaning: "citizen", mnemonic: "A market stall under a roof." },
  { character: "田", meaning: "Rice field", onyomi: "デン", kunyomi: "た", strokeCount: 5, group: "Place 1", exampleWord: "田舎", exampleReading: "いなか", exampleMeaning: "countryside / rural area", mnemonic: "A grid dividing a square rice field." },
  { character: "町", meaning: "Town", onyomi: "チョウ", kunyomi: "まち", strokeCount: 7, group: "Place 1", exampleWord: "町長", exampleReading: "ちょうちょう", exampleMeaning: "town mayor", mnemonic: "Fields (田) next to a street corner (丁) make a town." },
  { character: "村", meaning: "Village", onyomi: "ソン", kunyomi: "むら", strokeCount: 7, group: "Place 1", exampleWord: "村人", exampleReading: "むらびと", exampleMeaning: "villager", mnemonic: "Trees (木) matching rules (寸) form a village." },

  // People 2
  { character: "父", meaning: "Father", onyomi: "フ", kunyomi: "ちち、とう-さん", strokeCount: 4, group: "People 2", exampleWord: "お父さん", exampleReading: "おとうさん", exampleMeaning: "father", mnemonic: "Crossing sticks representing authority." },
  { character: "母", meaning: "Mother", onyomi: "ボ", kunyomi: "はは、かあ-さん", strokeCount: 5, group: "People 2", exampleWord: "お母さん", exampleReading: "おかあさん", exampleMeaning: "mother", mnemonic: "A woman with two dots representing breasts feeding a child." },
  { character: "子", meaning: "Child", onyomi: "シ、ス", kunyomi: "こ", strokeCount: 3, group: "People 2", exampleWord: "子ども", exampleReading: "こども", exampleMeaning: "child", mnemonic: "A baby with outstretched arms in swaddling clothes." },
  { character: "女", meaning: "Woman", onyomi: "ジョ、ニョ", kunyomi: "おんな、め", strokeCount: 3, group: "People 2", exampleWord: "女の子", exampleReading: "おんなのこ", exampleMeaning: "girl", mnemonic: "A kneeling woman bowing gracefully." },
  { character: "好", meaning: "Like, Favorite", onyomi: "コウ", kunyomi: "す.き、よ.い", strokeCount: 6, group: "People 2", exampleWord: "大好きな", exampleReading: "だいすきな", exampleMeaning: "beloved / very favorite", mnemonic: "A woman (女) holding her baby child (子) because she likes them." },
  { character: "男", meaning: "Man", onyomi: "ダン、ナン", kunyomi: "おとこ", strokeCount: 7, group: "People 2", exampleWord: "男の子", exampleReading: "おとこのこ", exampleMeaning: "boy", mnemonic: "Power (力) working in the rice fields (田) represents a man." },

  // People 3
  { character: "人", meaning: "Person", onyomi: "ジン、ニン", kunyomi: "ひと", strokeCount: 2, group: "People 3", exampleWord: "日本人", exampleReading: "にほんじん", exampleMeaning: "Japanese person", mnemonic: "Two legs of a standing human." },
  { character: "入", meaning: "Enter, Insert", onyomi: "ニュウ", kunyomi: "はい.る、い.れる", strokeCount: 2, group: "People 3", exampleWord: "入口", exampleReading: "いりぐch", exampleMeaning: "entrance", mnemonic: "A person entering through a tent door." },
  { character: "毎", meaning: "Every", onyomi: "マイ", kunyomi: "ごと", strokeCount: 6, group: "People 3", exampleWord: "毎日", exampleReading: "まいにち", exampleMeaning: "every day", mnemonic: "A woman carrying hairpins daily." },
  { character: "友", meaning: "Friend", onyomi: "ユウ", kunyomi: "とも", strokeCount: 4, group: "People 3", exampleWord: "友達", exampleReading: "ともだち", exampleMeaning: "friend / friends", mnemonic: "Two hands clasped together in friendship." },
  { character: "反", meaning: "Anti-, Opposite", onyomi: "ハン、ホン", kunyomi: "そ.る", strokeCount: 4, group: "People 3", exampleWord: "反対", exampleReading: "はんたい", exampleMeaning: "opposite / opposition", mnemonic: "A hand sliding down a cliff wall in opposition." },

  // Body 1
  { character: "口", meaning: "Mouth", onyomi: "コウ、ク", kunyomi: "くち、ぐち", strokeCount: 3, group: "Body 1", exampleWord: "出口", exampleReading: "でぐち", exampleMeaning: "exit", mnemonic: "An open mouth shape." },
  { character: "言", meaning: "Say, Word", onyomi: "ゲン、ゴン", kunyomi: "い.う、こと", strokeCount: 7, group: "Body 1", exampleWord: "言葉", exampleReading: "ことば", exampleMeaning: "words / language", mnemonic: "Lines representing speech emerging from a mouth." },
  { character: "目", meaning: "Eye", onyomi: "モク、ボク", kunyomi: "目", strokeCount: 5, group: "Body 1", exampleWord: "目薬", exampleReading: "めぐすり", exampleMeaning: "eye drops", mnemonic: "An eye turned vertically." },
  { character: "見", meaning: "See, Look", onyomi: "ケン", kunyomi: "み.る、み.せる", strokeCount: 7, group: "Body 1", exampleWord: "花見", exampleReading: "はなみ", exampleMeaning: "cherry blossom viewing", mnemonic: "An eye (目) walking on legs to see things." },
  { character: "自", meaning: "Self", onyomi: "ジ、シ", kunyomi: "みずか.ら", strokeCount: 6, group: "Body 1", exampleWord: "自分", exampleReading: "じぶん", exampleMeaning: "oneself", mnemonic: "Pointing to one's nose to refer to oneself." },
  { character: "耳", meaning: "Ear", onyomi: "ジ", kunyomi: "みみ", strokeCount: 6, group: "Body 1", exampleWord: "耳鳴り", exampleReading: "みみなり", exampleMeaning: "ringing in the ears", mnemonic: "The detailed shape of an ear canal." },

  // Body 2
  { character: "首", meaning: "Neck, Leader", onyomi: "シュ", kunyomi: "くび", strokeCount: 9, group: "Body 2", exampleWord: "首都", exampleReading: "しゅと", exampleMeaning: "capital city", mnemonic: "A head with horns/hair showing the neck." },
  { character: "手", meaning: "Hand", onyomi: "シュ", kunyomi: "て", strokeCount: 4, group: "Body 2", exampleWord: "下手な", exampleReading: "へたな", exampleMeaning: "unskillful / poor at", mnemonic: "A hand with fingers spread out." },
  { character: "心", meaning: "Heart, Mind", onyomi: "シン", kunyomi: "こころ", strokeCount: 4, group: "Body 2", exampleWord: "安心", exampleReading: "あんしん", exampleMeaning: "peace of mind / relief", mnemonic: "Four chambers of a beating heart." },
  { character: "体", meaning: "Body", onyomi: "タイ、テイ", kunyomi: "からだ", strokeCount: 7, group: "Body 2", exampleWord: "体重", exampleReading: "たいじゅう", exampleMeaning: "body weight", mnemonic: "A person (人) leaning on a tree (本) to rest their body." },

  // Count 100, 1000
  { character: "百", meaning: "Hundred", onyomi: "ヒャク、ビャク", kunyomi: "", strokeCount: 6, group: "Count 100, 1000", exampleWord: "三百", exampleReading: "さんびゃく", exampleMeaning: "three hundred", mnemonic: "Adding a line above white (白) to count a hundred." },
  { character: "千", meaning: "Thousand", onyomi: "セン", kunyomi: "ち", strokeCount: 3, group: "Count 100, 1000", exampleWord: "千円", exampleReading: "せんえん", exampleMeaning: "one thousand yen", mnemonic: "Looks like a person with a line through them." },
  { character: "万", meaning: "Ten Thousand", onyomi: "マン、バン", kunyomi: "", strokeCount: 3, group: "Count 100, 1000", exampleWord: "一万", exampleReading: "いちまん", exampleMeaning: "ten thousand", mnemonic: "A scorpion-like symbol denoting a large number." },
  { character: "円", meaning: "Yen, Circle", onyomi: "エン", kunyomi: "まる.い", strokeCount: 4, group: "Count 100, 1000", exampleWord: "千円", exampleReading: "せんえん", exampleMeaning: "one thousand yen", mnemonic: "A round boundary containing money coins." },

  // === CHAPTER 2 ===
  // Quantity 1
  { character: "大", meaning: "Big, Large", onyomi: "ダイ、タイ", kunyomi: "おお.きい", strokeCount: 3, group: "Quantity 1", exampleWord: "大きい", exampleReading: "おおきい", exampleMeaning: "big / large", mnemonic: "A person spreading their arms wide to show size." },
  { character: "太", meaning: "Fat, Thick", onyomi: "タイ、タ", kunyomi: "ふと.い", strokeCount: 4, group: "Quantity 1", exampleWord: "太い", exampleReading: "ふとい", exampleMeaning: "thick / fat", mnemonic: "A big person (大) with an extra drop of fat." },
  { character: "小", meaning: "Small", onyomi: "ショウ", kunyomi: "ちい.さい", strokeCount: 3, group: "Quantity 1", exampleWord: "小さい", exampleReading: "ちいさい", exampleMeaning: "small", mnemonic: "A core line divided into small bits." },
  { character: "少", meaning: "Few, Little", onyomi: "ショウ", kunyomi: "すく.ない、すこ.し", strokeCount: 4, group: "Quantity 1", exampleWord: "少し", exampleReading: "すこし", exampleMeaning: "a little / few", mnemonic: "Cutting a small (小) piece even smaller." },
  { character: "夕", meaning: "Evening", onyomi: "セキ", kunyomi: "ゆう", strokeCount: 3, group: "Quantity 1", exampleWord: "夕方", exampleReading: "ゆうがた", exampleMeaning: "evening", mnemonic: "A crescent moon appearing at dusk." },
  { character: "多", meaning: "Many, Much", onyomi: "タ", kunyomi: "おお.い", strokeCount: 6, group: "Quantity 1", exampleWord: "多くの", exampleReading: "おおくの", exampleMeaning: "many", mnemonic: "Two crescent moons (夕) stacked together." },

  // Quantity 2
  { character: "高", meaning: "High, Expensive", onyomi: "コウ", kunyomi: "たか.い", strokeCount: 10, group: "Quantity 2", exampleWord: "高い", exampleReading: "たかい", exampleMeaning: "high / expensive", mnemonic: "A tall pagoda tower." },
  { character: "安", meaning: "Cheap, Safe", onyomi: "アン", kunyomi: "やす.い", strokeCount: 6, group: "Quantity 2", exampleWord: "安い", exampleReading: "やすい", exampleMeaning: "cheap", mnemonic: "A woman (女) inside a safe house roof." },
  { character: "長", meaning: "Long, Leader", onyomi: "チョウ", kunyomi: "なが.い", strokeCount: 8, group: "Quantity 2", exampleWord: "長い", exampleReading: "ながい", exampleMeaning: "long", mnemonic: "A leader with long hair waving." },
  { character: "半", meaning: "Half", onyomi: "ハン", kunyomi: "なか.ば", strokeCount: 5, group: "Quantity 2", exampleWord: "半分", exampleReading: "はんぶん", exampleMeaning: "half", mnemonic: "Cutting a line symmetrically into two equal parts." },

  // Position 1
  { character: "上", meaning: "Up, Above", onyomi: "ジョウ", kunyomi: "うえ、あ.げる", strokeCount: 3, group: "Position 1", exampleWord: "上着", exampleReading: "うわぎ", exampleMeaning: "jacket / coat", mnemonic: "A vertical pole above a horizontal ground line." },
  { character: "下", meaning: "Down, Below", onyomi: "カ、ゲ", kunyomi: "した、さ.げる", strokeCount: 3, group: "Position 1", exampleWord: "地下鉄", exampleReading: "ちかてつ", exampleMeaning: "subway", mnemonic: "A marker below a ground baseline." },
  { character: "中", meaning: "Middle, Inside", onyomi: "チュウ", kunyomi: "なか", strokeCount: 4, group: "Position 1", exampleWord: "一日中", exampleReading: "いちにちじゅう", exampleMeaning: "all day long", mnemonic: "An arrow shooting right through the center of a target." },
  { character: "石", meaning: "Stone", onyomi: "セキ、シャク", kunyomi: "いし", strokeCount: 5, group: "Position 1", exampleWord: "小石", exampleReading: "こいし", exampleMeaning: "pebble / small stone", mnemonic: "A square stone rolling off a cliff." },
  { character: "右", meaning: "Right", onyomi: "ウ、ユウ", kunyomi: "みぎ", strokeCount: 5, group: "Position 1", exampleWord: "右手", exampleReading: "みぎて", exampleMeaning: "right hand", mnemonic: "Using your hand (𠂇) to put food into your mouth (口)." },
  { character: "左", meaning: "Left", onyomi: "サ", kunyomi: "ひだり", strokeCount: 5, group: "Position 1", exampleWord: "左手", exampleReading: "ひだりて", exampleMeaning: "left hand", mnemonic: "Using your hand (𠂇) to hold a ruler/work tool (工)." },

  // Position 2
  { character: "外", meaning: "Outside", onyomi: "ガイ、ゲ", kunyomi: "そと、ほか", strokeCount: 5, group: "Position 2", exampleWord: "外国人", exampleReading: "がいこくじん", exampleMeaning: "foreigner", mnemonic: "Predicting (卜) outside the sunset (夕) hours." },
  { character: "内", meaning: "Inside", onyomi: "ナイ、ダイ", kunyomi: "うち", strokeCount: 4, group: "Position 2", exampleWord: "内側", exampleReading: "うちがわ", exampleMeaning: "inside", mnemonic: "A person entering under a small archway." },
  { character: "出", meaning: "Go Out, Send Out", onyomi: "シュツ", kunyomi: "で.る、だ.す", strokeCount: 5, group: "Position 2", exampleWord: "出口", exampleReading: "でぐち", exampleMeaning: "exit", mnemonic: "Two mountains stacked, showing rising peaks." },
  { character: "元", meaning: "Origin, Health", onyomi: "ゲン、ガン", kunyomi: "もと", strokeCount: 4, group: "Position 2", exampleWord: "元気な", exampleReading: "げんきな", exampleMeaning: "lively / healthy", mnemonic: "Two lines above a standing person." },
  { character: "先", meaning: "Ahead, Previous", onyomi: "セン", kunyomi: "さき", strokeCount: 6, group: "Position 2", exampleWord: "先生", exampleReading: "せんせい", exampleMeaning: "teacher", mnemonic: "A foot walking forward ahead of others." },

  // Nature 3
  { character: "林", meaning: "Woods", onyomi: "リン", kunyomi: "はやし", strokeCount: 8, group: "Nature 3", exampleWord: "小林", exampleReading: "こばやし", exampleMeaning: "Kobayashi (surname)", mnemonic: "Two trees side by side forming a grove/woods." },
  { character: "森", meaning: "Forest", onyomi: "シン", kunyomi: "もり", strokeCount: 12, group: "Nature 3", exampleWord: "森", exampleReading: "もり", exampleMeaning: "forest", mnemonic: "Three trees grouped together forming a dense forest." },
  { character: "休", meaning: "Rest", onyomi: "キュウ", kunyomi: "やす.む", strokeCount: 6, group: "Nature 3", exampleWord: "休み", exampleReading: "やすみ", exampleMeaning: "holiday / rest day", mnemonic: "A person (人) leaning against a tree (木) to rest." },
  { character: "花", meaning: "Flower", onyomi: "カ", kunyomi: "はな", strokeCount: 7, group: "Nature 3", exampleWord: "花火", exampleReading: "はなび", exampleMeaning: "fireworks", mnemonic: "Grass (艹) transforming (化) into a beautiful flower." },
  { character: "化", meaning: "Transform, Change", onyomi: "カ、ケ", kunyomi: "ば.ける", strokeCount: 4, group: "Nature 3", exampleWord: "文化", exampleReading: "ぶんか", exampleMeaning: "culture", mnemonic: "A person standing next to someone flipped upside down." },
  { character: "空", meaning: "Sky, Empty", onyomi: "クウ", kunyomi: "そら、あ.く", strokeCount: 8, group: "Nature 3", exampleWord: "空港", exampleReading: "くうこう", exampleMeaning: "airport", mnemonic: "A roof cavity (穴) showing the open sky." },

  // Nature 4
  { character: "米", meaning: "Rice, America", onyomi: "マイ、ベイ", kunyomi: "こめ", strokeCount: 6, group: "Nature 4", exampleWord: "米国", exampleReading: "べいこく", exampleMeaning: "USA", mnemonic: "Rice grains spread out around a stalk." },
  { character: "草", meaning: "Grass", onyomi: "ソウ", kunyomi: "くさ", strokeCount: 9, group: "Nature 4", exampleWord: "雑草", exampleReading: "ざっそう", exampleMeaning: "weed", mnemonic: "Grass (艹) growing towards the early morning sun." },
  { character: "海", meaning: "Sea, Ocean", onyomi: "カイ", kunyomi: "うみ", strokeCount: 9, group: "Nature 4", exampleWord: "海外", exampleReading: "かいがい", exampleMeaning: "overseas", mnemonic: "Water drops (氵) next to mother (毎) represents the mother sea." },
  { character: "天", meaning: "Heaven, Sky", onyomi: "テン", kunyomi: "あめ、あま", strokeCount: 4, group: "Nature 4", exampleWord: "天気", exampleReading: "てんき", exampleMeaning: "weather", mnemonic: "A line above a person, representing the infinite sky above." },
  { character: "矢", meaning: "Arrow", onyomi: "シ", kunyomi: "や", strokeCount: 5, group: "Nature 4", exampleWord: "矢", exampleReading: "や", exampleMeaning: "arrow", mnemonic: "Looks like a flighted arrow." },

  // Color 1
  { character: "色", meaning: "Color", onyomi: "ショク、シキ", kunyomi: "いろ", strokeCount: 6, group: "Color 1", exampleWord: "景色", exampleReading: "けしき", exampleMeaning: "scenery", mnemonic: "Two figures representing a variety of colors." },
  { character: "白", meaning: "White", onyomi: "ハク、ビャク", kunyomi: "しろ.い", strokeCount: 5, group: "Color 1", exampleWord: "白い", exampleReading: "しろい", exampleMeaning: "white", mnemonic: "A single sun ray showing pure white light." },
  { character: "赤", meaning: "Red", onyomi: "セキ、シャク", kunyomi: "あか.い", strokeCount: 7, group: "Color 1", exampleWord: "赤ちゃん", exampleReading: "あかちゃん", exampleMeaning: "baby", mnemonic: "A large fire (火) glowing red hot." },
  { character: "黒", meaning: "Black", onyomi: "コク", kunyomi: "くろ.い", strokeCount: 11, group: "Color 1", exampleWord: "黒い", exampleReading: "くろい", exampleMeaning: "black", mnemonic: "Soot inside a furnace chimney." },

  // Color 2
  { character: "青", meaning: "Blue, Green", onyomi: "セイ、ショウ", kunyomi: "あお.い", strokeCount: 8, group: "Color 2", exampleWord: "青い", exampleReading: "あおい", exampleMeaning: "blue / green", mnemonic: "Young growing grass under a clear blue sky." },
  { character: "黄", meaning: "Yellow", onyomi: "コウ、オウ", kunyomi: "き", strokeCount: 11, group: "Color 2", exampleWord: "黄色い", exampleReading: "きいろい", exampleMeaning: "yellow", mnemonic: "Yellow fields under a setting sun." },
  { character: "灰", meaning: "Ash, Gray", onyomi: "カイ", kunyomi: "はい", strokeCount: 6, group: "Color 2", exampleWord: "灰色", exampleReading: "はいいろ", exampleMeaning: "gray / ash color", mnemonic: "Fire coals left under a cliff slope." },
  { character: "金", meaning: "Gold, Money", onyomi: "キン、コン", kunyomi: "かね、かな", strokeCount: 8, group: "Color 2", exampleWord: "お金", exampleReading: "おかね", exampleMeaning: "money", mnemonic: "Gold nuggets buried deep inside the earth." },

  // Position 3
  { character: "方", meaning: "Direction, Way", onyomi: "ホウ", kunyomi: "かた", strokeCount: 4, group: "Position 3", exampleWord: "方法", exampleReading: "ほうほう", exampleMeaning: "method / way", mnemonic: "A plow marking a neat direction in the field." },
  { character: "東", meaning: "East", onyomi: "トウ", kunyomi: "ひがし", strokeCount: 8, group: "Position 3", exampleWord: "東京", exampleReading: "とうきょう", exampleMeaning: "Tokyo", mnemonic: "The sun rising behind a tree trunk in the east." },
  { character: "西", meaning: "West", onyomi: "セイ、サイ", kunyomi: "にし", strokeCount: 6, group: "Position 3", exampleWord: "関西", exampleReading: "かんさい", exampleMeaning: "Kansai region", mnemonic: "A bird returning to its nest in the west at sunset." },
  { character: "北", meaning: "North", onyomi: "ホク", kunyomi: "きた", strokeCount: 5, group: "Position 3", exampleWord: "北海道", exampleReading: "ほっかいどう", exampleMeaning: "Hokkaido", mnemonic: "Two people sitting back-to-back to block out the cold north wind." },
  { character: "南", meaning: "South", onyomi: "ナン、ナ", kunyomi: "みなみ", strokeCount: 9, group: "Position 3", exampleWord: "南国", exampleReading: "なんごく", exampleMeaning: "southern country", mnemonic: "A warm fence framing lush southern plants." },

  // === CHAPTER 3 ===
  // Position 4
  { character: "前", meaning: "Before, Front", onyomi: "ゼン", kunyomi: "まえ", strokeCount: 9, group: "Position 4", exampleWord: "名前", exampleReading: "なまえ", exampleMeaning: "name", mnemonic: "A boat heading forward before others." },
  { character: "後", meaning: "After, Behind", onyomi: "ゴ、コ", kunyomi: "のち、うしろ、あと", strokeCount: 9, group: "Position 4", exampleWord: "午後", exampleReading: "ごご", exampleMeaning: "PM / afternoon", mnemonic: "A traveler walking behind others lagging." },
  { character: "帰", meaning: "Return", onyomi: "キ", kunyomi: "かえ.る", strokeCount: 10, group: "Position 4", exampleWord: "日帰り", exampleReading: "ひがえり", exampleMeaning: "day trip", mnemonic: "An apron and Broom representing returning home." },
  { character: "門", meaning: "Gate", onyomi: "モン", kunyomi: "かど", strokeCount: 8, group: "Position 4", exampleWord: "校門", exampleReading: "こうもん", exampleMeaning: "school gate", mnemonic: "Two swinging gate doors." },
  { character: "間", meaning: "Between, Interval", onyomi: "カン、ケン", kunyomi: "あいだ、ま", strokeCount: 12, group: "Position 4", exampleWord: "時間", exampleReading: "じかん", exampleMeaning: "time", mnemonic: "The sun shining through the cracks of a gate." },

  // Animal 1
  { character: "犬", meaning: "Dog", onyomi: "ケン", kunyomi: "いぬ", strokeCount: 4, group: "Animal 1", exampleWord: "子犬", exampleReading: "こいぬ", exampleMeaning: "puppy", mnemonic: "A large animal with a tail dot." },
  { character: "貝", meaning: "Shellfish", onyomi: "バイ", kunyomi: "かい", strokeCount: 7, group: "Animal 1", exampleWord: "貝殻", exampleReading: "かいがら", exampleMeaning: "seashell", mnemonic: "A clam shell showing its walking feelers." },
  { character: "魚", meaning: "Fish", onyomi: "ギョ", kunyomi: "さかな、うお", strokeCount: 11, group: "Animal 1", exampleWord: "金魚", exampleReading: "きんぎょ", exampleMeaning: "goldfish", mnemonic: "A fish's head, body, scales, and tail fin." },
  { character: "馬", meaning: "Horse", onyomi: "バ", kunyomi: "うま、ま", strokeCount: 10, group: "Animal 1", exampleWord: "乗馬", exampleReading: "じょうば", exampleMeaning: "horseback riding", mnemonic: "A horse's mane and four running legs." },
  { character: "駅", meaning: "Station", onyomi: "エキ", kunyomi: "", strokeCount: 14, group: "Animal 1", exampleWord: "駅長", exampleReading: "エキチョウ", exampleMeaning: "station master", mnemonic: "Horses (馬) stopping at the layout hub (尺)." },
  { character: "牛", meaning: "Cow", onyomi: "ギュウ", kunyomi: "うし", strokeCount: 4, group: "Animal 1", exampleWord: "牛肉", exampleReading: "ぎゅうにく", exampleMeaning: "beef", mnemonic: "A cow's head showing horns." },

  // Animal 2
  { character: "虫", meaning: "Bug, Insect", onyomi: "チュウ", kunyomi: "むし", strokeCount: 6, group: "Animal 2", exampleWord: "昆虫", exampleReading: "こんちゅう", exampleMeaning: "insect", mnemonic: "A small crawling snake/bug." },
  { character: "風", meaning: "Wind", onyomi: "フウ", kunyomi: "かぜ", strokeCount: 9, group: "Animal 2", exampleWord: "台風", exampleReading: "たいふう", exampleMeaning: "typhoon", mnemonic: "Insects (虫) flying inside a strong gust box." },
  { character: "強", meaning: "Strong", onyomi: "キョウ、ゴウ", kunyomi: "つよ.い", strokeCount: 11, group: "Animal 2", exampleWord: "勉強", exampleReading: "べんきょう", exampleMeaning: "study", mnemonic: "A large insect stretching a tight bow." },
  { character: "鳥", meaning: "Bird", onyomi: "チョウ", kunyomi: "とり", strokeCount: 11, group: "Animal 2", exampleWord: "小鳥", exampleReading: "ことり", exampleMeaning: "small bird / songbird", mnemonic: "A bird's beak, eyes, feathers, and tail claw." },
  { character: "豚", meaning: "Pig", onyomi: "トン", kunyomi: "ぶた", strokeCount: 11, group: "Animal 2", exampleWord: "豚肉", exampleReading: "ぶたにく", exampleMeaning: "pork", mnemonic: "Flesh (月) next to a domestic pig." },
  { character: "家", meaning: "House, Family", onyomi: "カ、ケ", kunyomi: "いえ、や", strokeCount: 10, group: "Animal 2", exampleWord: "家族", exampleReading: "かぞく", exampleMeaning: "family", mnemonic: "A roof enclosing a domestic pig (representing home)." }
];

async function main() {
  console.log("Seeding N5 Kanji chapters 1, 2, and 3...");

  // Seed Kanji
  for (const k of kanjiData) {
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

  console.log("✅ All N5 Kanji chapters seeded successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
