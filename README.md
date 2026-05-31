# I loVe chords

> The **I** and **V** are chord numerals — tonic and dominant. That's the whole joke.

A personal piano-accompaniment practice app. Built to bridge the gap between
"can play *River Flows in You*" and "can comp behind a singer on a pop song."

## What it does

Five tabs, mobile-first, runs on your laptop and any phone/iPad on the same Wi-Fi.

| Tab | Purpose |
|---|---|
| **Practice** | Today's 30-min plan (10/15/5 blocks) with a full-screen timer that auto-advances and updates your streak |
| **Chords** | I / IV / V / vi for each of the 5 core pop keys (C, G, D, A, F), highlighted on a piano keyboard |
| **Patterns** | Three accompaniment patterns (broken chord, arpeggiated, block + bass) played back at adjustable BPM with a beat indicator |
| **Ear** | Random I–IV–V–vi progressions in a random key; tap the chords back in order. Easy / medium / hard |
| **Progress** | Streak, total minutes, keys mastered, ear accuracy, last-7-days bar chart |

All progress is stored in `localStorage` (key `pianoApp:state:v1`). No backend, no accounts.

## Quick start

```bash
npm install
npm run dev
```

Dev server comes up on **port 5180** (not 5173 — that port is taken by another
local project on this machine). The console prints both the local and network
URLs; open the network one on your phone or iPad.

```
  ➜  Local:   http://localhost:5180/
  ➜  Network: http://192.168.x.x:5180/
```

## Audio

- **Off by default.** Tap the speaker chip in the top-right to enable.
- The first tap triggers `Tone.start()` (browsers require a user gesture for audio).
- Sounds come from the **Salamander Grand Piano** samples via the Tone.js CDN
  (~7 small MP3s, pitch-shifted between). First load takes a second or two.
- If the samples can't load within 8s, the app falls back to a triangle-wave
  `PolySynth` so you still get *some* sound.

## Tech stack

Vite 6, React 18 (JavaScript, not TypeScript), Tailwind v3, Tone.js 15,
lucide-react. Zero backend.

## Project layout

```
src/
  App.jsx                   top bar, tab nav, audio toggle
  main.jsx                  React entry
  index.css                 Tailwind base + component classes (.card, .chip, .btn)
  data/music.js             5 keys × 4 chords; 3 accompaniment patterns; chord-note builder
  audio/audio.js            Tone.js wrapper (Sampler with synth fallback)
  state/useAppState.js      localStorage-backed state hook + streak logic
  components/
    PianoKeyboard.jsx       reusable ~1.5 octave keyboard
    KeyChips.jsx            C / G / D / A / F selector
    SectionHeader.jsx       page header with eyebrow + gold accent
  screens/
    PracticeScreen.jsx      30-min session with full-screen timer
    ChordsScreen.jsx        chord cards + keyboard highlights
    PatternsScreen.jsx      pattern playback with BPM slider
    EarScreen.jsx           ear training game
    ProgressScreen.jsx      stats + 7-day bar chart
```

The original spec that drove the build lives in `hands-off-plan.md`.
