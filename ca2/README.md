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
| `../.github/workflows/deploy.yml` | Test → build → deploy pipeline (Stage 4), at the **repo root**. |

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

`.github/workflows/deploy.yml` (at the **repo root**, since GitHub only runs
workflows from there) runs on every push to `main`: install → test → build →
deploy. Following the Week 11 example, it publishes the built `ca2/dist` to a
**separate public repository ("Repo B")** using `peaceiris/actions-gh-pages`.

To make the deploy step work you need two things:

1. **Create a public "Repo B"** on GitHub (e.g. `zirfan1/rwat-ca2-site`) and set
   its name in `external_repository` in the workflow.
2. **Create a Personal Access Token** (classic, `repo` scope) and add it to this
   repo as an Actions secret named `DEPLOY_TOKEN`
   (Settings → Secrets and variables → Actions → New repository secret).

To view the live site, enable Pages on **Repo B** (Settings → Pages → Branch:
`main`).
