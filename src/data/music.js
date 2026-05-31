// Music theory data for the practice app.
// Keys are limited to the 5 core pop keys; each key exposes its I, IV, V, vi.

export const PITCH_CLASSES = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
]

const FLAT_TO_SHARP = {
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
}

// Normalize a note name (e.g. "Bb" -> "A#"). Strips an optional octave.
export function normalizePitch(name) {
  const m = /^([A-G])([#b]?)(-?\d+)?$/.exec(name)
  if (!m) return name
  const [, letter, accidental, octave] = m
  let pitch = letter + (accidental || '')
  if (accidental === 'b') pitch = FLAT_TO_SHARP[letter + 'b'] || pitch
  return octave !== undefined ? `${pitch}${octave}` : pitch
}

// Triad intervals in semitones from root.
const TRIADS = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
}

function pitchIndex(p) {
  return PITCH_CLASSES.indexOf(normalizePitch(p))
}

// Build chord notes with octaves anchored around `baseOctave` (rises if needed
// so notes stay in ascending order — keeps chord voicings playable on the small
// keyboard).
export function buildChordNotes(rootName, quality = 'major', baseOctave = 4) {
  const rootIdx = pitchIndex(rootName)
  const intervals = TRIADS[quality] || TRIADS.major
  const notes = []
  let lastIdx = -1
  let octave = baseOctave
  for (const interval of intervals) {
    const absolute = rootIdx + interval
    const pitchIdx = absolute % 12
    if (pitchIdx <= lastIdx) octave += 0 // ascending guaranteed because intervals are ascending
    const noteName = PITCH_CLASSES[pitchIdx]
    notes.push(`${noteName}${octave + Math.floor((absolute) / 12)}`)
    lastIdx = pitchIdx
  }
  return notes
}

function chord(displayRoot, quality, romanLabel, baseOctave = 4) {
  const notes = buildChordNotes(displayRoot, quality, baseOctave)
  return {
    name: displayRoot + (quality === 'minor' ? 'm' : ''),
    displayRoot,
    quality,
    roman: romanLabel,
    notes, // e.g. ["C4","E4","G4"]
    noteNames: notes.map((n) => n.replace(/-?\d+$/, '')),
    intervals: quality === 'minor' ? ['R', 'b3', '5'] : ['R', '3', '5'],
  }
}

// Definition of the 5 core keys and the four chords per key.
export const KEYS = [
  {
    id: 'C',
    name: 'C major',
    tonic: 'C',
    chords: [
      chord('C', 'major', 'I'),
      chord('F', 'major', 'IV'),
      chord('G', 'major', 'V'),
      chord('A', 'minor', 'vi'),
    ],
  },
  {
    id: 'G',
    name: 'G major',
    tonic: 'G',
    chords: [
      chord('G', 'major', 'I'),
      chord('C', 'major', 'IV'),
      chord('D', 'major', 'V'),
      chord('E', 'minor', 'vi'),
    ],
  },
  {
    id: 'D',
    name: 'D major',
    tonic: 'D',
    chords: [
      chord('D', 'major', 'I'),
      chord('G', 'major', 'IV'),
      chord('A', 'major', 'V'),
      chord('B', 'minor', 'vi'),
    ],
  },
  {
    id: 'A',
    name: 'A major',
    tonic: 'A',
    chords: [
      chord('A', 'major', 'I'),
      chord('D', 'major', 'IV'),
      chord('E', 'major', 'V'),
      chord('F#', 'minor', 'vi'),
    ],
  },
  {
    id: 'F',
    name: 'F major',
    tonic: 'F',
    chords: [
      chord('F', 'major', 'I'),
      chord('Bb', 'major', 'IV'),
      chord('C', 'major', 'V'),
      chord('D', 'minor', 'vi'),
    ],
  },
]

export const KEY_IDS = KEYS.map((k) => k.id)

export function getKey(id) {
  return KEYS.find((k) => k.id === id) || KEYS[0]
}

// Accompaniment patterns. Each pattern returns the list of events to play
// for a given chord, expressed as { time (beats), notes, hand, duration }.
// 4/4 time, 4 beats long.
export const PATTERNS = [
  {
    id: 'A',
    name: 'Broken chord',
    subtitle: 'Ballads, slow pop',
    description:
      'LH walks Root → 5 → Octave → 5; RH lays the chord on beats 2 & 4.',
    build: (chord) => {
      const [root, third, fifth] = chord.notes
      const lowRoot = downOctave(root)
      const lowFifth = downOctave(fifth)
      const lowOct = root // back to original root one octave above the lowRoot
      const events = [
        { time: 0, notes: [lowRoot], hand: 'L', duration: '4n' },
        { time: 1, notes: [root, third, fifth], hand: 'R', duration: '4n' },
        { time: 1, notes: [lowFifth], hand: 'L', duration: '4n' },
        { time: 2, notes: [lowOct], hand: 'L', duration: '4n' },
        { time: 3, notes: [root, third, fifth], hand: 'R', duration: '4n' },
        { time: 3, notes: [lowFifth], hand: 'L', duration: '4n' },
      ]
      return events
    },
  },
  {
    id: 'B',
    name: 'Arpeggiated',
    subtitle: 'Emotional, “River Flows” style',
    description:
      'LH plays root then arpeggio up; RH holds the chord and adds soft fills.',
    build: (chord) => {
      const [root, third, fifth] = chord.notes
      const lowRoot = downOctave(root)
      const events = [
        { time: 0, notes: [lowRoot], hand: 'L', duration: '2n' },
        { time: 0, notes: [root, third, fifth], hand: 'R', duration: '1n' },
        { time: 1, notes: [downOctave(third)], hand: 'L', duration: '8n' },
        { time: 1.5, notes: [downOctave(fifth)], hand: 'L', duration: '8n' },
        { time: 2, notes: [root], hand: 'L', duration: '8n' },
        { time: 2.5, notes: [third], hand: 'L', duration: '8n' },
        { time: 3, notes: [fifth], hand: 'L', duration: '4n' },
      ]
      return events
    },
  },
  {
    id: 'C',
    name: 'Block + bass',
    subtitle: 'Upbeat pop',
    description:
      'LH bass on 1, block chord on 2 & 3; RH rhythmic stabs on the offbeats.',
    build: (chord) => {
      const [root, third, fifth] = chord.notes
      const lowRoot = downOctave(root)
      const events = [
        { time: 0, notes: [lowRoot], hand: 'L', duration: '4n' },
        { time: 1, notes: [root, third, fifth], hand: 'L', duration: '8n' },
        { time: 1.5, notes: [root, third, fifth], hand: 'R', duration: '8n' },
        { time: 2, notes: [root, third, fifth], hand: 'L', duration: '8n' },
        { time: 2.5, notes: [root, third, fifth], hand: 'R', duration: '8n' },
        { time: 3, notes: [lowRoot], hand: 'L', duration: '4n' },
        { time: 3.5, notes: [root, third, fifth], hand: 'R', duration: '8n' },
      ]
      return events
    },
  },
]

export function getPattern(id) {
  return PATTERNS.find((p) => p.id === id) || PATTERNS[0]
}

// Helpers
function downOctave(noteWithOctave) {
  const m = /^([A-G]#?)(-?\d+)$/.exec(noteWithOctave)
  if (!m) return noteWithOctave
  return `${m[1]}${parseInt(m[2], 10) - 1}`
}

export function stripOctave(noteWithOctave) {
  return noteWithOctave.replace(/-?\d+$/, '')
}

// Roman numerals shown across the app.
export const DEGREES = ['I', 'IV', 'V', 'vi']
