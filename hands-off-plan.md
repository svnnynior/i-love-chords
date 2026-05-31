# Piano Accompaniment Practice App — Build Spec

I want to build a personal practice web app to help me become better at piano accompaniment for pop songs. Please build this as a Vite + React project I can run locally on my laptop and access from my phone/iPad on the same Wi-Fi network.

## Tech stack

- **Vite + React** (JavaScript, not TypeScript — keep it simple)
- **Tailwind CSS** for styling
- **Tone.js** for in-browser piano audio (optional toggle, off by default)
- **lucide-react** for icons
- **localStorage** for persistence (no backend)

Set up the project, install dependencies, and make sure `npm run dev` works. Configure Vite to expose on the network (`--host`) so I can open it on my phone.

## Who this is for (me)

- I understand music theory (chords, keys, intervals)
- I can play simple two-hand pieces like the famous part of *River Flows in You*
- Goal: accompany singers on pop songs
- My biggest weaknesses: don’t know which patterns to use, slow chord transitions, can’t play by ear yet
- I’ll practice 30 min/day

The app should reflect the practice methodology below — it’s not a generic “music app”, it’s a coach.

## The practice methodology (the app should teach this)

**Phase 1 — Chord vocabulary (weeks 1–3)**
Drill the 5 core pop keys: **C, G, D, A, F**. For each key, master the four chords behind ~90% of pop music: **I, IV, V, vi**.

- C: C, F, G, Am
- G: G, C, D, Em
- D: D, G, A, Bm
- A: A, D, E, F#m
- F: F, Bb, C, Dm

Goal: under 1 second per chord transition.

**Phase 2 — Three accompaniment patterns (weeks 3–6)**

- **Pattern A — Broken chord (ballads, slow pop):** LH plays Root → 5th → octave alternating; RH plays chord on beats 2 & 4.
- **Pattern B — Arpeggiated (emotional, *River Flows* style):** LH plays root on beat 1, then arpeggio up; RH holds chord or adds melody fills.
- **Pattern C — Block + bass (upbeat pop):** LH plays bass on 1, block chord on 2 & 3; RH does rhythmic stabs.

**Phase 3 — Sing + play, and play by ear (weeks 6+)**
Hum while playing. Find the key by humming the “home” note. Use I–IV–V–vi as a framework to guess chord changes.

**Daily 30-min structure the app should guide:**

|Block              |Time  |Focus                            |
|-------------------|------|---------------------------------|
|Chord drills       |10 min|Clean fast transitions in one key|
|Pattern practice   |15 min|Apply one pattern to current key |
|Ear training + song|5 min |Find a key, try to play along    |

## The five tabs

Bottom tab navigation (mobile-first, large touch targets). Each tab is one full screen.

### 1. Practice (default tab)

- Shows “Today’s Plan” with the three blocks (10/15/5 min)
- For each block, suggests what to do based on user’s current focus key + pattern (which the user can set)
- Big start button → enters full-screen timer mode
- Timer auto-advances through blocks with a gentle chime between them
- At end, marks today as practiced (updates streak)

### 2. Chords

- Key selector at top: chips for C / G / D / A / F
- Below: cards for I, IV, V, vi chords in that key
- Tap a chord card → piano keyboard visualization below highlights the chord notes in warm gold
- Shows the chord’s note names and interval breakdown (R – 3 – 5)
- If audio enabled, tapping plays the chord
- “Mark as mastered” checkbox per key (saved to localStorage)

### 3. Patterns

- Pattern selector (A / B / C) with brief description for each
- Piano keyboard below visualizes the pattern
- “Play” button animates the pattern at adjustable tempo (slider: 40–120 BPM)
- Shows a beat indicator (1 - 2 - 3 - 4) above the piano so user can sync
- Pattern uses the user’s currently selected key from the Chords tab (or a default)

### 4. Ear

- “Play progression” button plays a random I–IV–V–vi progression in a random key (requires audio enabled)
- User listens, then identifies the order by tapping chord buttons (I, IV, V, vi)
- Correct → green + score++; wrong → reveal answer + show on keyboard
- Tracks accuracy over time (saved)
- Difficulty modes: “Easy” (2 chords), “Medium” (3 chords), “Hard” (all 4)

### 5. Progress

- Current streak (days in a row)
- Total practice minutes
- Keys mastered checklist (C/G/D/A/F with checkmarks)
- Ear training accuracy (% correct, total attempts)
- Last 7 days as a simple bar chart of minutes practiced

## Reusable: Piano Keyboard component

Build a `<PianoKeyboard />` React component used across Chords, Patterns, and Ear tabs.

- Renders ~1.5 octaves of keys (enough to show chords clearly)
- Props: `highlightedNotes` (array of note names), `onKeyPress` (optional)
- White keys and black keys properly proportioned, with shadows for depth
- Highlighted notes glow warm gold (#c9a96e)
- Tappable — if audio enabled, plays the note

## Design direction

**Aesthetic: “The Quiet Practice Room” — warm, dim, refined.**

- Background: deep warm black (#0e0a07)
- Surface: warm dark brown (#1a1410)
- Ivory (piano white keys, primary text): #f4ede0
- Ebony (piano black keys): #1a1a1a
- Accent gold (highlights, active states): #c9a96e
- Muted text: #8a7e6f

**Typography (load from Google Fonts):**

- Display headings: **Fraunces** (serif, italic for emphasis)
- Body / UI: **Manrope**

**Avoid:** generic purple gradients, Inter/Roboto, cookie-cutter card layouts.

**Touches that matter:**

- Subtle gold hairline dividers (1px, low opacity)
- A small ♪ or ♫ glyph in the header
- Smooth transitions between tabs (fade or slide)
- The piano keyboard should feel like a real instrument — proper shadows, slight key-press animation on tap

## Audio (Tone.js)

- Off by default; toggle in the top bar
- Use `Tone.Sampler` with a small set of free piano samples, OR `Tone.PolySynth` with warm settings if samples are a hassle
- First tap on the audio toggle should call `Tone.start()` to satisfy the browser’s user-gesture requirement
- Be tolerant if audio fails — the app should fully work silently

## Persistence (localStorage)

Single key `pianoApp:state:v1` storing JSON:

```js
{
  currentKey: "C",
  currentPattern: "A",
  streak: 0,
  lastPracticeDate: null,        // ISO date
  totalMinutes: 0,
  keysMastered: [],              // ["C", "G", ...]
  earStats: { correct: 0, total: 0 },
  practiceHistory: {},           // { "2026-06-01": 30, ... }
  audioEnabled: false
}
```

Save on every meaningful change. Load on mount.

Streak logic: if `lastPracticeDate` was yesterday → increment; if today → no-op; otherwise reset to 1.

## Mobile-first details

- All tap targets ≥ 44px
- Bottom nav fixed, content scrollable above it with padding
- Test that the piano keyboard fits on a 375px-wide screen (iPhone SE size)
- Use `viewport-fit=cover` and respect safe areas on iOS

## What I want from you (Claude Code)

1. Set up the Vite + React + Tailwind project
1. Install all dependencies
1. Build the five tabs, the reusable piano keyboard, and the persistence layer
1. Make sure `npm run dev -- --host` works and prints the network URL so I can open it on my phone
1. After building, give me a one-line summary of how to start it and any decisions you made

Please ask me clarifying questions if anything is ambiguous before writing a lot of code. Otherwise, go ahead and build it.