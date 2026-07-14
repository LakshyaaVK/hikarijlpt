"""
Generate proper Japanese example sentences using OpenRouter API (Tencent free model).
Processes vocab.json in batches, sending words to the LLM for natural example generation.
"""

import json
import os
import urllib.request
import time
import re
import sys

API_KEY = os.getenv("OPENROUTER_API_KEY", "")
API_URL = "https://openrouter.ai/api/v1/chat/completions"
MODEL = "tencent/hy3:free"

VOCAB_PATH = "/Users/slaygen/Desktop/PROJECT-HIKARI/src/data/vocab.json"
BATCH_SIZE = 20  # Words per API call

def call_openrouter(prompt, retries=3):
    """Call OpenRouter API with retry logic."""
    payload = json.dumps({
        "model": MODEL,
        "messages": [
            {
                "role": "system",
                "content": "You are a Japanese language expert who creates natural, beginner-friendly JLPT N5 example sentences. You always respond with valid JSON only, no markdown."
            },
            {
                "role": "user", 
                "content": prompt
            }
        ],
        "temperature": 0.7,
        "max_tokens": 4000,
    }).encode("utf-8")
    
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://project-hikari.dev",
        "X-Title": "Project Hikari Vocab Generator",
    }
    
    for attempt in range(retries):
        try:
            req = urllib.request.Request(API_URL, data=payload, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=60) as resp:
                result = json.loads(resp.read().decode("utf-8"))
                content = result["choices"][0]["message"]["content"]
                return content
        except Exception as e:
            print(f"  ⚠ Attempt {attempt+1} failed: {e}")
            if attempt < retries - 1:
                time.sleep(2 * (attempt + 1))
            else:
                return None


def parse_llm_response(response_text, words):
    """Parse the LLM JSON response into a dict keyed by word."""
    if not response_text:
        return {}
    
    # Try to extract JSON from the response
    text = response_text.strip()
    
    # Remove markdown code fences if present
    text = re.sub(r'^```json\s*', '', text)
    text = re.sub(r'^```\s*', '', text)
    text = re.sub(r'\s*```$', '', text)
    
    try:
        data = json.loads(text)
        if isinstance(data, list):
            result = {}
            for item in data:
                word = item.get("word", "")
                if word:
                    result[word] = item
            return result
        elif isinstance(data, dict):
            return data
    except json.JSONDecodeError:
        # Try to find JSON array in the text
        match = re.search(r'\[.*\]', text, re.DOTALL)
        if match:
            try:
                data = json.loads(match.group())
                result = {}
                for item in data:
                    word = item.get("word", "")
                    if word:
                        result[word] = item
                return result
            except:
                pass
    
    return {}


def build_prompt(batch):
    """Build a prompt for generating examples for a batch of words."""
    word_list = []
    for item in batch:
        word_list.append(f'  {{"word": "{item["word"]}", "reading": "{item["reading"]}", "meaning": "{item["meaning"]}", "pos": "{item["partOfSpeech"]}"}}')
    
    words_json = ",\n".join(word_list)
    
    return f"""Generate a natural, beginner-friendly Japanese example sentence for each word below.

Rules:
- Each sentence must use JLPT N5 grammar only (です/ます form)
- The sentence must naturally demonstrate the word's meaning
- Keep sentences short (5-15 characters Japanese)
- Every sentence must be DIFFERENT - no repeated patterns
- For greetings/expressions, use a realistic conversational context
- For verbs, show the verb being used in a real daily situation
- For adjectives, pair with different nouns (food, weather, people, places, objects)
- For nouns, show the noun in a practical context
- For adverbs/particles/conjunctions, show them connecting ideas naturally
- DO NOT use これは～です for everything
- DO NOT use the same subject/object repeatedly

Return ONLY a JSON array with this exact format (no other text):
[
  {{"word": "...", "sentence": "Japanese sentence", "sentenceReading": "full hiragana reading with spaces", "sentenceMeaning": "English translation"}}
]

Words:
[
{words_json}
]"""


def main():
    # Load vocab
    with open(VOCAB_PATH, "r", encoding="utf-8") as f:
        vocab = json.load(f)
    
    total = len(vocab)
    print(f"Loaded {total} vocabulary items.")
    print(f"Processing in batches of {BATCH_SIZE}...")
    
    # Track progress
    updated = 0
    failed = 0
    
    # Process in batches
    for batch_start in range(0, total, BATCH_SIZE):
        batch_end = min(batch_start + BATCH_SIZE, total)
        batch = vocab[batch_start:batch_end]
        batch_num = batch_start // BATCH_SIZE + 1
        total_batches = (total + BATCH_SIZE - 1) // BATCH_SIZE
        
        print(f"\n[Batch {batch_num}/{total_batches}] Processing words {batch_start+1}-{batch_end}...", flush=True)
        
        prompt = build_prompt(batch)
        response = call_openrouter(prompt)
        
        if not response:
            print(f"  ✗ Failed to get response for batch {batch_num}", flush=True)
            failed += len(batch)
            continue
        
        parsed = parse_llm_response(response, batch)
        
        if not parsed:
            print(f"  ✗ Failed to parse response for batch {batch_num}", flush=True)
            print(f"  Raw response: {response[:200]}...", flush=True)
            failed += len(batch)
            continue
        
        # Update vocab items with generated examples
        batch_updated = 0
        for item in batch:
            word = item["word"]
            if word in parsed:
                gen = parsed[word]
                item["exampleSentence"] = gen.get("sentence", item["exampleSentence"])
                item["exampleReading"] = gen.get("sentenceReading", item["exampleReading"])
                item["exampleMeaning"] = gen.get("sentenceMeaning", item["exampleMeaning"])
                batch_updated += 1
        
        updated += batch_updated
        print(f"  ✓ Updated {batch_updated}/{len(batch)} words", flush=True)
        
        # Save incrementally
        with open(VOCAB_PATH, "w", encoding="utf-8") as f:
            json.dump(vocab, f, indent=2, ensure_ascii=False)
        
        # Rate limiting - be gentle
        time.sleep(1)
    
    # Save updated vocab
    with open(VOCAB_PATH, "w", encoding="utf-8") as f:
        json.dump(vocab, f, indent=2, ensure_ascii=False)
    
    print(f"\n{'='*50}")
    print(f"✅ Done! Updated {updated}/{total} words ({failed} failed)")
    print(f"Saved to {VOCAB_PATH}")


if __name__ == "__main__":
    main()
