import urllib.request
import yaml

url = "https://raw.githubusercontent.com/vitto4/MinnaNoDS/master/minna-no-ds.yaml"
print("Downloading YAML dataset...")
response = urllib.request.urlopen(url)
data = yaml.safe_load(response.read())

print("Loaded keys:", data.keys())

total_words = 0
for i in range(1, 26):
  lesson_key = f"lesson-{i:02d}"
  if lesson_key in data:
    words = data[lesson_key]
    total_words += len(words)
    print(f"- Lesson {i:02d}: {len(words)} words")

print("Total words in Lessons 1 to 25:", total_words)
