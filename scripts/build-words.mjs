// Builds src/data/big-words.json and src/data/valid-words.json from scripts/candidates.txt
// and the `word-list` package (an offline English word list that includes inflected forms).
// Run with: npm run build:words
import fs from 'node:fs';
import wordListPath from 'word-list';

const MIN_WORD = 3;
const MIN_SUBWORDS = 70;
const EXCLUDE = new Set(['flavours', 'organise']); // British spellings

const dictionary = fs.readFileSync(wordListPath, 'utf8').split('\n').filter((w) => w.length >= MIN_WORD);
const candidates = fs.readFileSync(new URL('./candidates.txt', import.meta.url), 'utf8').split(/\s+/).filter(Boolean);

const countLetters = (word) => {
  const counts = {};
  for (const letter of word) counts[letter] = (counts[letter] ?? 0) + 1;
  return counts;
};

const subWordsOf = (big) => {
  const available = countLetters(big);
  return dictionary.filter((word) => {
    if (word === big || word.length > big.length) return false;
    return Object.entries(countLetters(word)).every(([letter, n]) => (available[letter] ?? 0) >= n);
  });
};

const bigWords = [];
const valid = new Set();
for (const word of [...new Set(candidates)].sort()) {
  if (word.length < 7 || word.length > 9 || EXCLUDE.has(word)) continue;
  const subs = subWordsOf(word);
  if (subs.length < MIN_SUBWORDS) continue;
  bigWords.push(word);
  subs.forEach((s) => valid.add(s));
}

const out = (name, data) => fs.writeFileSync(new URL(`../src/data/${name}`, import.meta.url), JSON.stringify(data) + '\n');
out('big-words.json', bigWords);
out('valid-words.json', [...valid].sort());
process.stdout.write(`${bigWords.length} big words, ${valid.size} valid words\n`);
