import { useMemo, useRef, useState } from 'react'
import { CheckCircle2, Play, RotateCcw, XCircle } from 'lucide-react'
import SectionHeader from '../components/SectionHeader.jsx'
import PianoKeyboard from '../components/PianoKeyboard.jsx'
import { DEGREES, KEY_IDS, getKey } from '../data/music.js'
import { playNotes } from '../audio/audio.js'

const DIFFICULTY = [
  { id: 'easy', label: 'Easy', length: 2 },
  { id: 'medium', label: 'Medium', length: 3 },
  { id: 'hard', label: 'Hard', length: 4 },
]

function makeProgression(length) {
  const keyId = KEY_IDS[Math.floor(Math.random() * KEY_IDS.length)]
  const seq = []
  for (let i = 0; i < length; i++) {
    seq.push(DEGREES[Math.floor(Math.random() * DEGREES.length)])
  }
  return { keyId, seq }
}

export default function EarScreen({ state, recordEarAttempt }) {
  const [difficulty, setDifficulty] = useState('easy')
  const [progression, setProgression] = useState(null)
  const [guesses, setGuesses] = useState([])
  const [revealed, setRevealed] = useState(false)
  const [feedback, setFeedback] = useState(null) // 'correct' | 'wrong' | null
  const [reveal, setReveal] = useState([]) // chord notes to highlight
  const playTimers = useRef([])

  const key = progression ? getKey(progression.keyId) : null
  const chordsByRoman = useMemo(() => {
    if (!key) return {}
    return Object.fromEntries(key.chords.map((c) => [c.roman, c]))
  }, [key])

  const cleanup = () => {
    playTimers.current.forEach(clearTimeout)
    playTimers.current = []
  }

  const playProgression = (prog) => {
    cleanup()
    setReveal([])
    if (!state.audioEnabled) return
    const beatMs = 800
    prog.seq.forEach((roman, i) => {
      const chord = getKey(prog.keyId).chords.find((c) => c.roman === roman)
      const id = setTimeout(() => {
        playNotes(chord.notes, '2n')
      }, i * beatMs)
      playTimers.current.push(id)
    })
  }

  const startRound = () => {
    const length = DIFFICULTY.find((d) => d.id === difficulty).length
    const prog = makeProgression(length)
    setProgression(prog)
    setGuesses([])
    setRevealed(false)
    setFeedback(null)
    setReveal([])
    playProgression(prog)
  }

  const handleGuess = (roman) => {
    if (!progression || revealed) return
    const nextGuesses = [...guesses, roman]
    setGuesses(nextGuesses)
    if (state.audioEnabled) {
      const chord = chordsByRoman[roman]
      if (chord) playNotes(chord.notes, '4n')
    }

    if (nextGuesses.length === progression.seq.length) {
      const correct = nextGuesses.every(
        (g, i) => g === progression.seq[i],
      )
      setFeedback(correct ? 'correct' : 'wrong')
      setRevealed(true)
      recordEarAttempt(correct)
      if (!correct) {
        // Reveal the correct chords on the keyboard, one at a time.
        cleanup()
        progression.seq.forEach((roman, i) => {
          const chord = chordsByRoman[roman]
          const id = setTimeout(() => {
            setReveal(chord.notes)
            if (state.audioEnabled) playNotes(chord.notes, '2n')
          }, i * 900)
          playTimers.current.push(id)
        })
      }
    }
  }

  const accuracy = state.earStats.total
    ? Math.round((state.earStats.correct / state.earStats.total) * 100)
    : 0

  return (
    <div className="pb-32">
      <SectionHeader eyebrow="Ear training" title="Hear it," accent="name it" />

      <div className="px-5 flex items-center justify-between text-sm">
        <div className="flex gap-1">
          {DIFFICULTY.map((d) => (
            <button
              key={d.id}
              onClick={() => setDifficulty(d.id)}
              className={`chip text-xs ${
                difficulty === d.id ? 'chip-active' : ''
              }`}
              style={{ minHeight: 36, padding: '6px 12px' }}
            >
              {d.label}
            </button>
          ))}
        </div>
        <div className="text-right">
          <div className="font-display text-lg text-gold">{accuracy}%</div>
          <div className="text-[10px] uppercase tracking-widest text-muted">
            accuracy · {state.earStats.total} tries
          </div>
        </div>
      </div>

      <div className="px-5 mt-5">
        {!state.audioEnabled && (
          <div className="card p-4 text-sm text-muted leading-relaxed">
            Ear training needs audio. Tap the speaker icon in the top bar to
            enable it.
          </div>
        )}
        <div className="flex gap-3 mt-4">
          <button onClick={startRound} className="btn-primary flex-1" disabled={!state.audioEnabled}>
            <Play size={18} />
            {progression ? 'New progression' : 'Play progression'}
          </button>
          {progression && (
            <button
              onClick={() => playProgression(progression)}
              className="btn-ghost"
              disabled={!state.audioEnabled}
            >
              <RotateCcw size={18} />
            </button>
          )}
        </div>
      </div>

      {progression && (
        <div className="px-5 mt-6 animate-fadeIn">
          <div className="text-sm text-muted">
            Key of <span className="text-ivory">{progression.keyId}</span> —
            tap the chords in order:
          </div>

          <div className="grid grid-cols-4 gap-2 mt-3">
            {DEGREES.map((roman) => {
              const chord = chordsByRoman[roman]
              return (
                <button
                  key={roman}
                  onClick={() => handleGuess(roman)}
                  disabled={revealed}
                  className="card py-4 text-center hover:border-gold/30 disabled:opacity-60"
                >
                  <div className="font-display italic text-gold text-xl">
                    {roman}
                  </div>
                  <div className="text-xs text-muted mt-0.5">
                    {chord ? chord.name : ''}
                  </div>
                </button>
              )
            })}
          </div>

          <div className="flex gap-2 mt-4 min-h-[36px]">
            {progression.seq.map((roman, i) => {
              const guess = guesses[i]
              const isRight = guess && guess === roman
              const isWrong = guess && guess !== roman
              return (
                <div
                  key={i}
                  className={`flex-1 h-10 rounded-md border flex items-center justify-center text-sm font-display italic ${
                    guess
                      ? isRight
                        ? 'border-gold/60 text-gold bg-gold/10'
                        : 'border-red-400/50 text-red-300 bg-red-500/10'
                      : 'border-hairline text-muted'
                  }`}
                >
                  {revealed ? roman : guess || '·'}
                </div>
              )
            })}
          </div>

          {feedback === 'correct' && (
            <div className="mt-4 flex items-center gap-2 text-gold animate-fadeIn">
              <CheckCircle2 size={18} />
              Perfect ear.
            </div>
          )}
          {feedback === 'wrong' && (
            <div className="mt-4 flex items-center gap-2 text-red-300 animate-fadeIn">
              <XCircle size={18} />
              Not quite — the right answer was{' '}
              <span className="text-ivory italic">
                {progression.seq.join(' → ')}
              </span>
            </div>
          )}

          <div className="mt-5">
            <PianoKeyboard highlightedNotes={reveal} />
          </div>
        </div>
      )}
    </div>
  )
}
