# CLAUDE.md

Word Builder: a solo word game. A random big word (7-9 letters) appears, and the player has 3 minutes to build as many smaller words from its letters as they can. The results screen shows how many valid words they found. Client-only React app deployed to GitHub Pages. Multiplayer is planned later, so keep game rules in pure code.

This file holds only what you can't learn from the code. Don't add a map of the folders or a list of commands: read the code, `package.json` and `.github/workflows/` instead. If a rule can be checked by oxlint, TypeScript, Jest or CI, put it there and not here.

## How Vadym wants the code

- Stack: Vite, React, TypeScript strict, Tailwind 4, oxlint, npm. Every function is an arrow function, components included.
- Components only render. State, effects and event handlers go into a custom hook in `src/hooks/`; pure logic goes into `src/utils/` and gets unit tests.
- Tests use Jest (with `@swc/jest`), not Vitest. They live in the top-level `test/` folder, mirroring `src/`, never next to the code. Coverage must stay at 95% or more.
- Browser storage: `sessionStorage` only, never `localStorage`.
- Don't add a dependency without saying why. Never commit secrets.

## Product decisions

- Rules live in one place: `validateWord` (`src/utils/validation.ts`) and `gameReducer` (`src/utils/game.ts`). Multiplayer should reuse them, not copy them.
- A word counts if it is at least 3 letters, is not the big word, only uses the big word's letters (each at most as often as it occurs), is not a duplicate, and is in the dictionary. Input is lowercase a-z only.
- Definitions (Vadym): the big word has a round "?" icon button next to it, on the game screen and on the results screen. Hover, keyboard focus or tap opens a tooltip with the definition, fetched lazily from dictionaryapi.dev (first definition of up to two parts of speech) and cached in `sessionStorage`; it shows loading / "No definition found" / "Couldn't load" states and never blocks the game. Vadym wants it on the big word only, not on the words the player found or on the "Show all words" list. The tooltip is `position: fixed` (so it can't be clipped) and closes on leave, blur, scroll or Esc.
- The dictionary is bundled and offline, and holds **common words only** (Vadym: obscure Scrabble words like "gae" or "egma" must not count). `src/data/valid-words.json` is built by `scripts/build-words.mjs` from: the `word-list` Scrabble list (a word must be in it), the 10,000 most common English words (`most-common-words-by-language`) for 4+ letters, plus 4+ letter words from the 50,000 most popular (`popular-english-words`) that are lowercase WordNet words with a tagged sense or 3+ senses (`wordnet-db`; keeps "peach" or "garment", drops names and rare junk), a hand-picked 3-letter list (`scripts/short-words.txt`, because frequency lists are full of abbreviations and names at 3 letters), and regular inflections (plurals, -ed, -ing, -er...) of those that are also in the 50,000 most popular words (`popular-english-words`). `scripts/exclude.txt` removes first names, places and abbreviations that slipped through. It is a separate chunk, loaded at startup.
- A word that is just another listed word plus "s" (plural) or "ed"/"d" (past tense) does not count (Vadym): `games`, `owned`, `hated` are out, `game`, `own`, `hate` stay. `isPlainInflection` (`src/utils/inflections.ts`) rejects them in `validateWord` before the online check, and the build script drops them from the list; a test keeps the two in sync. `news`, `hers`, `ours`, `yours` are kept (`KEEP_FORMS` in the script) because they are different words. Plurals by "es" (masses), "ies", -ing and -er forms are still allowed.
- Big words are everyday words of 7-9 letters (Vadym went back to these: the 15+ letter words gave hundreds of options), hand-picked in `scripts/candidates.txt`; the build keeps only those with 25+ possible words (about 25-180 each). The game shows "Words: X of N possible" (N counts the dictionary's words plus any extra word confirmed online, so X never exceeds N; Vadym found a separate "Goal: 10" next to 33 found words confusing, so there is no goal). The results screen shows "X words found of N possible", and "Show all words" lists them all in a scrollable box. Big words are base forms: no plurals (+s) or past tense (+ed) of another word (a test checks this). Every big word has a bundled definition in `src/data/big-word-definitions.json` (`npm run build:definitions`; `scripts/definitions-fallback.json` covers words dictionaryapi.dev lacks), so the "?" tooltip works offline. Re-run it whenever the big words change.
- `src/data/big-words.json` and `valid-words.json` are generated. To change the big words or the dictionary, edit `scripts/candidates.txt`, `short-words.txt` or `exclude.txt` (or the thresholds in the script) and run `npm run build:words`. Don't edit the JSON by hand. `test/data/words.test.ts` pins the exact list for "messages" as a sanity check.
- Online fallback (Vadym approved): a word that passes every letter rule but is missing from the offline list is checked against the free dictionaryapi.dev (no key). Found = accepted; 404 = "Not in the dictionary"; timeout (4s), rate limit or network error = rejected with a short message, never blocking the game. Answers are cached in `sessionStorage`. Only such words are sent, nothing else. The web service says 200 for acronyms and names too ("nato" is a tree in Wiktionary), so only words of the Scrabble list that fit inside some big word (`src/data/extra-words.json`, built by `build-words.mjs`, loaded on demand) may be confirmed online (`checkWordOnlineIfKnown`). Don't send other data to it.
- Timer: 3 minutes, based on a deadline (`Date.now()`), not on counting ticks, so a throttled tab doesn't drift.

## How to work with Vadym

- Reply in English, even when Vadym writes in Ukrainian, unless he asks for Ukrainian.
- Questions and investigations are read-only. Change code only when a change is requested.
- Before a non-trivial change, state a short plan. Keep each PR to one topic.
- Before saying a task is done, run the same checks as `.github/workflows/ci.yml` and report failures as they are.
