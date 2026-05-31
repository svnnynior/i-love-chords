import { useMemo } from 'react'
import { normalizePitch, stripOctave } from '../data/music.js'
import { playNotes } from '../audio/audio.js'

// White keys spanning the range we want to render. The keyboard shows ~1.5
// octaves (C4 through F5) — wide enough for the I/IV/V/vi voicings without
// scrolling on a 375px screen.
const WHITE_KEYS = [
  { name: 'C', octave: 4 },
  { name: 'D', octave: 4 },
  { name: 'E', octave: 4 },
  { name: 'F', octave: 4 },
  { name: 'G', octave: 4 },
  { name: 'A', octave: 4 },
  { name: 'B', octave: 4 },
  { name: 'C', octave: 5 },
  { name: 'D', octave: 5 },
  { name: 'E', octave: 5 },
  { name: 'F', octave: 5 },
]

// Black keys are positioned by the white key they sit *after*. Only certain
// white keys have a black neighbor.
const BLACK_AFTER = {
  C: 'C#',
  D: 'D#',
  F: 'F#',
  G: 'G#',
  A: 'A#',
}

function buildKeys() {
  const whites = WHITE_KEYS.map((k, i) => ({
    type: 'white',
    name: k.name,
    octave: k.octave,
    full: `${k.name}${k.octave}`,
    index: i,
  }))
  const blacks = []
  WHITE_KEYS.forEach((wk, i) => {
    const black = BLACK_AFTER[wk.name]
    if (!black) return
    // Don't add a black after the very last visible white key.
    if (i === WHITE_KEYS.length - 1) return
    blacks.push({
      type: 'black',
      name: black,
      octave: wk.octave,
      full: `${black}${wk.octave}`,
      afterIndex: i,
    })
  })
  return { whites, blacks }
}

function matchesHighlight(noteFull, highlightedSet) {
  if (highlightedSet.has(noteFull)) return true
  // Also accept octave-agnostic matches (when caller passed "C", "F#", etc.).
  const pc = stripOctave(noteFull)
  return highlightedSet.has(pc)
}

export default function PianoKeyboard({
  highlightedNotes = [],
  onKeyPress,
  showLabels = false,
  className = '',
}) {
  const { whites, blacks } = useMemo(buildKeys, [])

  // Normalize highlighted notes (handle flats, with-or-without octave) for
  // quick lookup.
  const highlightedSet = useMemo(() => {
    const s = new Set()
    for (const n of highlightedNotes) {
      const norm = normalizePitch(n)
      s.add(norm)
      s.add(stripOctave(norm))
    }
    return s
  }, [highlightedNotes])

  const handlePress = (note) => {
    if (onKeyPress) onKeyPress(note)
    else playNotes([note], '8n')
  }

  const whiteCount = whites.length
  const blackWidthPct = (100 / whiteCount) * 0.6

  return (
    <div
      className={`relative w-full select-none ${className}`}
      style={{ touchAction: 'manipulation' }}
    >
      <div className="absolute inset-x-0 -top-2 h-2 bg-gradient-to-b from-black/40 to-transparent rounded-t-md pointer-events-none" />
      <div className="relative w-full h-44 sm:h-52 rounded-xl overflow-hidden bg-ebony shadow-key">
        {/* White keys */}
        <div className="absolute inset-0 flex">
          {whites.map((wk) => {
            const isOn = matchesHighlight(wk.full, highlightedSet)
            return (
              <button
                key={wk.full}
                onClick={() => handlePress(wk.full)}
                className={[
                  'relative flex-1 border-r last:border-r-0 border-black/30',
                  'transition-colors duration-150',
                  'active:animate-press',
                  isOn ? 'bg-gold shadow-glow' : 'bg-ivory',
                ].join(' ')}
                style={{ minHeight: 44 }}
                aria-label={wk.full}
              >
                <span
                  className={[
                    'absolute bottom-1 left-0 right-0 text-center text-[10px] tracking-wide',
                    isOn ? 'text-ink/80' : 'text-ink/40',
                    showLabels ? '' : 'opacity-0',
                  ].join(' ')}
                >
                  {wk.name}
                  {wk.octave}
                </span>
                {isOn && (
                  <span className="absolute inset-x-2 top-2 h-1 rounded-full bg-ink/20" />
                )}
              </button>
            )
          })}
        </div>

        {/* Black keys */}
        <div className="absolute inset-0 pointer-events-none">
          {blacks.map((bk) => {
            const isOn = matchesHighlight(bk.full, highlightedSet)
            const leftPct =
              ((bk.afterIndex + 1) / whiteCount) * 100 - blackWidthPct / 2
            return (
              <button
                key={bk.full}
                onClick={() => handlePress(bk.full)}
                className={[
                  'absolute top-0 pointer-events-auto rounded-b-md',
                  'transition-colors duration-150 active:animate-press',
                  isOn
                    ? 'bg-gold shadow-glow'
                    : 'bg-ebony shadow-blackKey',
                ].join(' ')}
                style={{
                  left: `${leftPct}%`,
                  width: `${blackWidthPct}%`,
                  height: '62%',
                  minHeight: 44,
                }}
                aria-label={bk.full}
              >
                <span
                  className={[
                    'absolute bottom-1 left-0 right-0 text-center text-[9px]',
                    isOn ? 'text-ink/80' : 'text-ivory/40',
                    showLabels ? '' : 'opacity-0',
                  ].join(' ')}
                >
                  {bk.name}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
