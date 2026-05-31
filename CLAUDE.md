# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # dev server at http://localhost:5180 (--host, so LAN accessible)
npm run build    # production build — run this before declaring a change done
npm run preview  # serve the dist/ build locally (--host)
```

No test runner, no linter configured — `npm run build` is the only automated correctness check.

## What this is

A personal, single-user piano-accompaniment practice web app. Not a product —
no signups, no backend, no analytics, no SEO. The owner uses it on their phone
and laptop on the same Wi-Fi. The full original spec is in `hands-off-plan.md`
and is the source of truth for *what to build*; this file covers *how it's
built* and what to be careful about.

## App structure

Five tabs, each a full-screen component in `src/screens/`:

| Tab | File | Purpose |
|---|---|---|
| Practice | `PracticeScreen.jsx` | Timed 30-min session (3 sequential blocks with a countdown timer per block) |
| Chords | `ChordsScreen.jsx` | Browse the 4 chords per key; mark keys mastered |
| Patterns | `PatternsScreen.jsx` | Listen to / read the 3 accompaniment patterns with an animated keyboard |
| Ear | `EarScreen.jsx` | Ear-training game: play a chord, guess which Roman numeral it is |
| Progress | `ProgressScreen.jsx` | Streak, total minutes, calendar heatmap, ear stats |

Shared components in `src/components/`: `PianoKeyboard` (visual 2-octave keyboard with highlight support), `SectionHeader` (eyebrow + title with optional italic gold accent word), `KeyChips` (row of key-selector pills).

## Stack and conventions

- **Vite 6 + React 18 + JavaScript** (intentionally not TypeScript — keep it simple)
- **Tailwind v3** (not v4 — v3's `tailwind.config.js` was preferred for theme customization)
- **Tone.js 15** for audio, **lucide-react** for icons
- **No router** — tabs are plain React state in `App.jsx`
- State lives in **one hook** (`useAppState`) backed by **one localStorage key**: `pianoApp:state:v1`
- Mobile-first; all tap targets ≥ 44px; respect iOS safe-area insets (`pb-safe`, `pt-safe` utility classes in `index.css`)

## The brand: "I loVe chords"

The wordmark intentionally capitalizes the **I** and the **V** because those
are the chord numerals (tonic and dominant). The top-bar wordmark in
`src/App.jsx` styles those two letters as italic gold — the same treatment
Roman numerals get on the chord cards. **Do not "fix" this to "I Love Chords"**;
the spelling is the joke.

The npm package name and folder name use plain kebab-case (`i-love-chords`)
because those have their own conventions.

## Dev server port

Default port is **5180**, not Vite's normal 5173, because the owner has
another local project (`personal-nutrition-tracker`) already bound to 5173.
`vite.config.js` sets `port: 5180, strictPort: false` so it'll bump if 5180 is
also busy. If you see the wrong app rendering at `localhost:5173`, that's why.

## Audio — gotchas

Audio lives in `src/audio/audio.js`. A few sharp edges:

- **`Tone.Sampler.loaded` is a `boolean` getter, NOT a Promise.** Calling
  `.then()` on it throws a TypeError. Use the `onload` / `onerror` callbacks
  passed in the constructor, or `Tone.loaded()` (the global). An earlier
  version of this file used `sampler.loaded.then(...)` and the audio toggle
  hung forever — don't reintroduce that pattern.
- Samples come from the Tone.js CDN
  (`https://tonejs.github.io/audio/salamander/`). If they don't load in 8s,
  fall back to a triangle `PolySynth` so the app stays usable offline-ish.
- Audio must be started by a user gesture. The first tap on the speaker chip
  in the top bar calls `Tone.start()`. On reload, if `audioEnabled` was true
  in storage, audio is *not* auto-resumed — the app silently waits for the
  next pointer event before re-arming.
- The chime between practice blocks is a separate `Tone.Synth`, not the
  Sampler — it's a transition cue, not music.

## Music data

`src/data/music.js` is hardcoded to the practice methodology, not exhaustive
theory:

- 5 keys: **C, G, D, A, F**
- 4 chords per key: **I, IV, V, vi**
- 3 accompaniment patterns: **A** (broken chord), **B** (arpeggiated), **C** (block + bass)
- Pattern `build(chord)` returns events `{ time (beats), notes, hand, duration }` consumed by both the audio scheduler and the visual highlight scheduler

If you need a chord not in this set, build it via `buildChordNotes(root, quality, baseOctave)`.

## State shape

`pianoApp:state:v1` JSON:

```js
{
  currentKey: "C",
  currentPattern: "A",
  streak: 0,
  lastPracticeDate: "YYYY-MM-DD" | null,
  totalMinutes: 0,
  keysMastered: [],            // ["C", "G", ...]
  earStats: { correct, total },
  practiceHistory: {},         // { "YYYY-MM-DD": minutes }
  audioEnabled: false,
}
```

Streak logic (in `recordPractice`): yesterday → increment; today → no-op;
otherwise reset to 1. Persists on every state change via a `useEffect`.

## What NOT to add

The owner explicitly wants this to stay small and focused. Avoid scope creep:

- **No backend.** Single-user, single-device. localStorage only.
- **No song library, no MIDI input, no recording, no song-by-song lessons.**
  This trains the underlying skill, not specific songs.
- **No accounts, no auth, no sync.**
- **No desktop redesign.** Mobile-first. Desktop just gets the same layout
  centered.
- **No new dependencies without a clear reason.** Tone, React, Tailwind,
  lucide-react is the whole list.

## When making changes

- Verify with `npm run build` to catch syntax / import errors before saying
  done. The build is fast (~2s) and catches a lot.
- For UI changes, actually open the page (network URL works from any device)
  and use the feature. Type-checks don't verify feature correctness.
- Keep the warm-dim, gold-accented aesthetic. Reach for the theme tokens in
  `tailwind.config.js` before introducing new colors:
  - **Backgrounds**: `ink` (page bg), `surface` (cards), `surfaceRaised` (hover states)
  - **Text**: `ivory` (primary), `muted` (secondary/labels), `gold` (accent/active)
  - **Borders**: `hairline` (gold at 15% opacity — use for all dividers and card borders)
  - **Subdued accent**: `goldMuted` (disabled or inactive gold elements), `ebony`
  - **Fonts**: `font-display` (Fraunces serif — headings, numerals), `font-body` (Manrope — everything else)
- Prefer the component classes from `src/index.css` over reinventing button/card styles:
  - `.card` — dark surface + border + rounded corners
  - `.btn-primary` — gold-fill pill button
  - `.btn-ghost` — bordered pill button
  - `.chip` / `.chip-active` — small inline toggle (used in top bar audio toggle)
