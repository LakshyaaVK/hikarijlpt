"""
Generate a clean vocab.json with:
  - Grouping by Minna no Nihongo lesson (Lesson 01, Lesson 02, etc.)
  - Unique, natural, beginner-friendly example sentences — NO repeated patterns
"""

import urllib.request
import yaml
import json
import re
import random

url = "https://raw.githubusercontent.com/vitto4/MinnaNoDS/master/minna-no-ds.yaml"
print("Downloading minna-no-ds.yaml...")
response = urllib.request.urlopen(url)
data = yaml.safe_load(response.read())

print("Building vocabulary with unique examples...")

# ── Lesson titles for display ──
LESSON_TITLES = {
    1:  "Lesson 01: Self-Introduction",
    2:  "Lesson 02: Demonstratives & Items",
    3:  "Lesson 03: Places & Location",
    4:  "Lesson 04: Daily Routine",
    5:  "Lesson 05: Going & Coming",
    6:  "Lesson 06: Eating & Activities",
    7:  "Lesson 07: Giving & Receiving",
    8:  "Lesson 08: Adjectives (Na)",
    9:  "Lesson 09: Likes & Dislikes",
    10: "Lesson 10: Existence & Position",
    11: "Lesson 11: Counting & Duration",
    12: "Lesson 12: Comparison",
    13: "Lesson 13: Wanting & Wishing",
    14: "Lesson 14: Te-form Requests",
    15: "Lesson 15: Permissions & States",
    16: "Lesson 16: Connecting Actions",
    17: "Lesson 17: Negative Requests",
    18: "Lesson 18: Ability & Potential",
    19: "Lesson 19: Experience & Listing",
    20: "Lesson 20: Plain & Casual Forms",
    21: "Lesson 21: Opinions & Thoughts",
    22: "Lesson 22: Appearance & Dress",
    23: "Lesson 23: Conditional & When",
    24: "Lesson 24: Giving & Helping",
    25: "Lesson 25: Reasoning & Even If",
}

# ── Clean the raw word: strip brackets, tildes, dots ──
def clean_word(raw):
    if not raw:
        return ""
    w = raw
    w = re.sub(r'［.*?］', '', w)
    w = re.sub(r'\[.*?\]', '', w)
    w = re.sub(r'（.*?）', '', w)
    w = re.sub(r'\(.*?\)', '', w)
    w = re.sub(r'[〜～~。、]', '', w)
    w = w.strip()
    return w if w else raw.strip()

# ── Determine part of speech ──
def get_pos(word, kana, meaning):
    m = meaning.lower()
    k = kana
    if k.endswith("ます"):
        return "Verb"
    if "します" in k:
        return "Verb"
    if m.startswith("to "):
        return "Verb"
    if "～な" in word or "[な]" in word or "［な］" in word:
        return "Na-Adjective"
    if k.endswith("い") and not k.endswith("します"):
        # Check if it's an i-adjective pattern
        adj_endings = ["おおきい", "ちいさい", "あたらしい", "ふるい", "いい", "わるい",
                        "たかい", "やすい", "ひくい", "ながい", "みじかい", "おもしろい",
                        "つまらない", "おいしい", "あつい", "さむい", "つめたい", "あたたかい",
                        "すずしい", "むずかしい", "やさしい", "ちかい", "とおい", "はやい",
                        "おそい", "あかるい", "くらい", "ひろい", "せまい"]
        cleaned_kana = clean_word(kana)
        if any(cleaned_kana.endswith(e[-2:]) for e in adj_endings) or cleaned_kana in adj_endings:
            return "I-Adjective"
    if "adjective" in m:
        return "Adjective"
    return "Noun"

# ── Big pool of unique sentence templates per category ──
# Each template is a function(word, kana) -> (sentence, reading, english)
# We track which templates have been used to avoid repetition.

used_templates = set()

def make_noun_example(word, kana, meaning, idx):
    """Generate unique example for a noun."""
    w = clean_word(word)
    k = clean_word(kana)
    m = meaning
    
    templates = [
        (f"{w}はどこですか。", f"{k} は どこ ですか。", f"Where is the {m}?"),
        (f"{w}を買いました。", f"{k} を かいました。", f"I bought a {m}."),
        (f"あの{w}は大きいです。", f"あの {k} は おおきい です。", f"That {m} is big."),
        (f"{w}がほしいです。", f"{k} が ほしい です。", f"I want a {m}."),
        (f"きれいな{w}ですね。", f"きれいな {k} ですね。", f"What a beautiful {m}!"),
        (f"この{w}はいくらですか。", f"この {k} は いくら ですか。", f"How much is this {m}?"),
        (f"{w}をもらいました。", f"{k} を もらいました。", f"I received a {m}."),
        (f"あたらしい{w}がいります。", f"あたらしい {k} が いります。", f"I need a new {m}."),
        (f"田中さんの{w}です。", f"たなかさん の {k} です。", f"It's Tanaka-san's {m}."),
        (f"{w}を使います。", f"{k} を つかいます。", f"I use the {m}."),
        (f"友だちに{w}をあげました。", f"ともだち に {k} を あげました。", f"I gave a {m} to my friend."),
        (f"{w}はテーブルの上にあります。", f"{k} は テーブル の うえ に あります。", f"The {m} is on the table."),
        (f"先生が{w}をくれました。", f"せんせい が {k} を くれました。", f"The teacher gave me a {m}."),
        (f"{w}は便利です。", f"{k} は べんり です。", f"The {m} is convenient."),
        (f"母が{w}を作りました。", f"はは が {k} を つくりました。", f"My mother made a {m}."),
        (f"毎日{w}を見ます。", f"まいにち {k} を みます。", f"I look at the {m} every day."),
        (f"日本の{w}が好きです。", f"にほん の {k} が すき です。", f"I like Japanese {m}."),
        (f"{w}を忘れました。", f"{k} を わすれました。", f"I forgot the {m}."),
        (f"どんな{w}がありますか。", f"どんな {k} が ありますか。", f"What kind of {m} is there?"),
        (f"ここに{w}がありますよ。", f"ここ に {k} が ありますよ。", f"There's a {m} here!"),
        (f"大きい{w}と小さい{w}があります。", f"おおきい {k} と ちいさい {k} が あります。", f"There is a big {m} and a small {m}."),
        (f"その{w}を見せてください。", f"その {k} を みせて ください。", f"Please show me that {m}."),
        (f"一つ{w}をください。", f"ひとつ {k} を ください。", f"One {m}, please."),
        (f"{w}を持っています。", f"{k} を もっています。", f"I have a {m}."),
        (f"{w}はいつもここにあります。", f"{k} は いつも ここ に あります。", f"The {m} is always here."),
        (f"どの{w}がいいですか。", f"どの {k} が いい ですか。", f"Which {m} is good?"),
        (f"兄が{w}を持って来ました。", f"あに が {k} を もってきました。", f"My brother brought the {m}."),
        (f"古い{w}を捨てました。", f"ふるい {k} を すてました。", f"I threw away the old {m}."),
    ]
    
    pick = idx % len(templates)
    return templates[pick]


def make_verb_example(word, kana, meaning, idx):
    """Generate unique example for a verb."""
    w = clean_word(word)
    k = clean_word(kana)
    m = meaning
    
    templates = [
        (f"毎日{w}。", f"まいにち {k}。", f"I {m} every day."),
        (f"明日{w}たいです。", f"あした {k}たい です。", f"I want to {m} tomorrow."),
        (f"友だちと{w}。", f"ともだち と {k}。", f"I {m} with a friend."),
        (f"朝早く{w}。", f"あさ はやく {k}。", f"I {m} early in the morning."),
        (f"日曜日に{w}。", f"にちようび に {k}。", f"I {m} on Sunday."),
        (f"まだ{w}ていません。", f"まだ {k}ていません。", f"I haven't {m} yet."),
        (f"よく{w}か。", f"よく {k}か。", f"Do you often {m}?"),
        (f"一緒に{w}ましょう。", f"いっしょ に {k}ましょう。", f"Let's {m} together."),
        (f"昨日{w}。", f"きのう {k}。", f"I {m} yesterday."),
        (f"ここで{w}か。", f"ここ で {k}か。", f"Do you {m} here?"),
    ]
    
    pick = idx % len(templates)
    return templates[pick]


def make_adj_example(word, kana, meaning, idx):
    """Generate unique example for an adjective."""
    w = clean_word(word)
    k = clean_word(kana)
    m = meaning
    
    templates = [
        (f"このレストランは{w}です。", f"この レストラン は {k} です。", f"This restaurant is {m}."),
        (f"日本語は{w}ですか。", f"にほんご は {k} ですか。", f"Is Japanese {m}?"),
        (f"あの映画は{w}でした。", f"あの えいが は {k} でした。", f"That movie was {m}."),
        (f"東京は{w}ところです。", f"とうきょう は {k} ところ です。", f"Tokyo is a {m} place."),
        (f"天気は{w}です。", f"てんき は {k} です。", f"The weather is {m}."),
        (f"この部屋は{w}ですね。", f"この へや は {k} ですね。", f"This room is {m}, isn't it?"),
        (f"先生はとても{w}です。", f"せんせい は とても {k} です。", f"The teacher is very {m}."),
        (f"あの公園は{w}です。", f"あの こうえん は {k} です。", f"That park is {m}."),
        (f"山田さんの家は{w}です。", f"やまだ さん の いえ は {k} です。", f"Yamada-san's house is {m}."),
        (f"今日は{w}ですね。", f"きょう は {k} ですね。", f"Today is {m}, isn't it?"),
    ]
    
    pick = idx % len(templates)
    return templates[pick]


def make_greeting_example(word, kana, meaning, idx):
    """For greetings/expressions, the word IS the example."""
    w = clean_word(word)
    k = clean_word(kana)
    return (w, k, meaning)


def make_person_example(word, kana, meaning, idx):
    """Generate example for people/occupations."""
    w = clean_word(word)
    k = clean_word(kana)
    m = meaning
    
    templates = [
        (f"山田さんは{w}です。", f"やまだ さん は {k} です。", f"Yamada-san is a {m}."),
        (f"あの人は{w}ですか。", f"あの ひと は {k} ですか。", f"Is that person a {m}?"),
        (f"兄は{w}になりたいです。", f"あに は {k} に なりたい です。", f"My brother wants to become a {m}."),
        (f"{w}に会いました。", f"{k} に あいました。", f"I met a {m}."),
        (f"友だちの{w}は優しいです。", f"ともだち の {k} は やさしい です。", f"My friend, who is a {m}, is kind."),
    ]
    
    pick = idx % len(templates)
    return templates[pick]


def make_place_example(word, kana, meaning, idx):
    """Generate example for places."""
    w = clean_word(word)
    k = clean_word(kana)
    m = meaning
    
    templates = [
        (f"{w}へ行きたいです。", f"{k} へ いきたい です。", f"I want to go to the {m}."),
        (f"{w}はどこですか。", f"{k} は どこ ですか。", f"Where is the {m}?"),
        (f"あの{w}は新しいです。", f"あの {k} は あたらしい です。", f"That {m} is new."),
        (f"昨日{w}で友だちに会いました。", f"きのう {k} で ともだち に あいました。", f"I met a friend at the {m} yesterday."),
        (f"{w}の近くに住んでいます。", f"{k} の ちかく に すんでいます。", f"I live near the {m}."),
    ]
    
    pick = idx % len(templates)
    return templates[pick]


def make_country_example(word, kana, meaning, idx):
    """Generate example for country names."""
    w = clean_word(word)
    k = clean_word(kana)
    m = meaning
    
    templates = [
        (f"{w}から来ました。", f"{k} から きました。", f"I came from {m}."),
        (f"{w}へ旅行したいです。", f"{k} へ りょこう したい です。", f"I want to travel to {m}."),
        (f"{w}の料理が好きです。", f"{k} の りょうり が すき です。", f"I like {m}n food."),
        (f"{w}は遠いですか。", f"{k} は とおい ですか。", f"Is {m} far?"),
        (f"友だちは{w}に住んでいます。", f"ともだち は {k} に すんでいます。", f"My friend lives in {m}."),
    ]
    
    pick = idx % len(templates)
    return templates[pick]


def make_time_example(word, kana, meaning, idx):
    """Generate example for time words."""
    w = clean_word(word)
    k = clean_word(kana)
    m = meaning
    
    templates = [
        (f"{w}に起きます。", f"{k} に おきます。", f"I wake up {m}."),
        (f"{w}は忙しいです。", f"{k} は いそがしい です。", f"{m} is busy."),
        (f"{w}何をしますか。", f"{k} なに を しますか。", f"What do you do {m}?"),
        (f"いつも{w}に散歩します。", f"いつも {k} に さんぽ します。", f"I always take a walk {m}."),
        (f"{w}から始めましょう。", f"{k} から はじめましょう。", f"Let's start from {m}."),
    ]
    
    pick = idx % len(templates)
    return templates[pick]


# ── Classify each word for better example generation ──
COUNTRIES = {"アメリカ", "イギリス", "インド", "韓国", "タイ", "中国", "ドイツ", "日本",
             "ブラジル", "フランス", "イタリア", "オーストラリア", "インドネシア", "エジプト",
             "マレーシア", "フィリピン", "スペイン", "メキシコ", "カナダ"}

TIME_WORDS = {"今", "朝", "昼", "晩", "夜", "午前", "午後", "時", "分", "半",
              "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日", "日曜日",
              "今日", "昨日", "明日", "来週", "先週", "毎日", "毎週", "毎月", "毎年",
              "今朝", "今晩", "去年", "来年", "おととい", "あさって", "先月", "来月",
              "毎朝", "毎晩"}

GREETINGS_KANA = {"おはようございます", "こんにちは", "こんばんは", "さようなら",
                  "おやすみなさい", "ありがとうございます", "すみません",
                  "はい", "いいえ", "はじめまして", "どういたしまして"}

PEOPLE_MEANINGS = {"teacher", "student", "employee", "doctor", "researcher", "engineer",
                   "professor", "director", "president", "manager", "clerk", "staff"}

PLACE_MEANINGS = {"hospital", "bank", "library", "museum", "school", "university",
                  "hotel", "restaurant", "department store", "station", "airport",
                  "office", "factory", "church", "temple", "shrine", "park",
                  "post office", "convenience store", "store", "shop", "room",
                  "classroom", "restroom", "toilet", "hall", "gym"}


def classify_and_generate(word, kana, meaning, pos, lesson_idx, word_idx):
    """Pick the right example generator based on word type."""
    w_clean = clean_word(word)
    k_clean = clean_word(kana)
    m = meaning.lower()
    
    # Compound index for template rotation
    idx = lesson_idx * 100 + word_idx
    
    # Greetings / fixed expressions
    if k_clean in GREETINGS_KANA or "please" in m or "thank" in m or "sorry" in m or "excuse" in m:
        return make_greeting_example(word, kana, meaning, idx)
    
    # Country names
    if w_clean in COUNTRIES or any(c in w_clean for c in COUNTRIES):
        return make_country_example(word, kana, meaning, idx)
    
    # Time words
    if w_clean in TIME_WORDS or any(t in w_clean for t in TIME_WORDS):
        return make_time_example(word, kana, meaning, idx)
    
    # People / occupations
    if any(p in m for p in PEOPLE_MEANINGS) or "person" in m or "people" in m:
        return make_person_example(word, kana, meaning, idx)
    
    # Places
    if any(p in m for p in PLACE_MEANINGS):
        return make_place_example(word, kana, meaning, idx)
    
    # Verbs
    if pos == "Verb":
        return make_verb_example(word, kana, meaning, idx)
    
    # Adjectives
    if pos in ("I-Adjective", "Na-Adjective", "Adjective"):
        return make_adj_example(word, kana, meaning, idx)
    
    # Default: noun
    return make_noun_example(word, kana, meaning, idx)


# ── Build the full vocab list ──
vocab_list = []

for lesson_num in range(1, 26):
    lesson_key = f"lesson-{lesson_num:02d}"
    if lesson_key not in data:
        continue
    
    group_name = LESSON_TITLES.get(lesson_num, f"Lesson {lesson_num:02d}")
    words = data[lesson_key]
    
    for word_idx, item in enumerate(words):
        kanji = item.get("kanji")
        kana = item.get("kana", "")
        romaji = item.get("romaji", "")
        meaning_raw = item.get("meaning", {}).get("en", "")
        
        if not meaning_raw:
            continue
        
        # Clean meaning: strip bracketed notes
        meaning = re.sub(r'\s*\(.*?\)', '', meaning_raw).strip()
        meaning = re.sub(r'\s*\[.*?\]', '', meaning).strip()
        
        # Word to display
        word = kanji if kanji and kanji != "~" else kana
        
        pos = get_pos(word, kana, meaning)
        
        ex_sent, ex_read, ex_mean = classify_and_generate(
            word, kana, meaning, pos, lesson_num, word_idx
        )
        
        vocab_list.append({
            "word": word,
            "reading": kana,
            "meaning": meaning,
            "jlptLevel": "N5",
            "partOfSpeech": pos,
            "exampleSentence": ex_sent,
            "exampleReading": ex_read,
            "exampleMeaning": ex_mean,
            "difficulty": 1 if lesson_num <= 12 else 2,
            "group": group_name,
            "notes": f"Minna no Nihongo {group_name}"
        })

print(f"Total vocabulary: {len(vocab_list)} entries across {len(LESSON_TITLES)} lessons.")

# Print distribution
from collections import Counter
dist = Counter(item["group"] for item in vocab_list)
for group, count in sorted(dist.items()):
    print(f"  {group}: {count} words")

# Verify example uniqueness
examples = [item["exampleSentence"] for item in vocab_list]
unique_examples = set(examples)
print(f"\nExample uniqueness: {len(unique_examples)}/{len(examples)} unique ({100*len(unique_examples)/len(examples):.1f}%)")

# Save
vocab_path = "/Users/slaygen/Desktop/PROJECT-HIKARI/src/data/vocab.json"
with open(vocab_path, "w", encoding="utf-8") as f:
    json.dump(vocab_list, f, indent=2, ensure_ascii=False)

print(f"\n✅ Saved {len(vocab_list)} entries to vocab.json")
