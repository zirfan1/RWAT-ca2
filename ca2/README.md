# CA2 — Memory Card Game

A client-side memory (concentration) game built as a custom element on top of
the provided `<shape-card>` element. RWAT CA2.

The `<memory-game>` element is written with **Lit + TypeScript** (the Week 9
library/tooling style). The given `<shape-card>` stays vanilla JS and is not
modified.

## What it does

`<memory-game size="rows x columns">` builds a board of `rows × columns` cards
made of matching pairs (same shape **and** colour). Click a card to flip it;
flip a second to try for a match. Matches stay up, mismatches flip back. The
game tracks the number of clicks, announces a win, saves each result to
Firestore, and can show the average clicks across all recorded games.

```html
<memory-game size="4 x 4"></memory-game>
```

## Project layout

| File | Purpose |
|------|---------|
| `shapecard.js` | Given `<shape-card>` element (vanilla JS) — **unchanged**. |
| `memory-game.ts` | The `<memory-game>` LitElement (Stage 1). |
| `game-logic.ts` | Pure, DOM-free helpers (parse size, match, average) — unit-tested. |
| `firebase.ts` | Firestore persistence: save result + average clicks (Stage 3). |
| `main.ts` | Entry point; registers the element. |
| `index.html` | The page: shape-card template + one `<memory-game>` instance. |
| `tsconfig.json` | TypeScript settings (decorators enabled, as in the Week 9 example). |
| `__tests__/game-logic.test.ts` | Four Jest unit tests (Stage 4). |
| `.github/workflows/ci.yml` | Test → build → deploy pipeline (Stage 4). |

## Run locally (Stage 2)

```bash
npm install
npm run dev      # start the Vite dev server
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## Tests (Stage 4)

```bash
npm test
```

## Firebase setup (Stage 3)

1. Create a Firebase project and a Firestore database (test mode is fine for
   the assignment).
2. In the Firebase console: Project settings → *Your apps* → register a web app
   and copy the config object.
3. Paste it over the `firebaseConfig` placeholder in `firebase.ts`.

Until the config is filled in, the game runs normally but results are not
saved and the average shows "No games recorded yet." — so the app is always
playable.

Results are stored in the `gameResults` collection, one document per finished
game: `{ clicks: <number>, timestamp: <serverTimestamp> }`.

## CI/CD (Stage 4)

`.github/workflows/ci.yml` runs on every push to `main`: install → test →
build → deploy to GitHub Pages. **GitHub only runs workflows from the repo
root**, so copy this file to `<repo-root>/.github/workflows/ci.yml` and enable
Pages (Settings → Pages → Source: *GitHub Actions*). See the comments at the
top of the workflow for details.
