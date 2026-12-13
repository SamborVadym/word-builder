# Word Builder

You get a big word. Build as many smaller words from its letters as you can in 3 minutes.

Live: https://samborvadym.github.io/word-builder/ (once GitHub Pages is enabled)

```sh
npm install
npm run dev
npm run lint && npm run typecheck && npm run test:coverage && npm run build
```

Words are checked against a bundled offline list of common English words, with a lookup on dictionaryapi.dev for real words missing from it. Regenerate the data files with `npm run build:words`.
