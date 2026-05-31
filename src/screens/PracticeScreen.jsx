import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Square } from 'lucide-react'
import SectionHeader from '../components/SectionHeader.jsx'
import { getKey, getPattern } from '../data/music.js'
import { playChime } from '../audio/audio.js'

const BLOCKS = [
  {
    id: 'chord-drills',
    minutes: 10,
    title: 'Chord drills',
    focus: (key) =>
      `Clean, fast transitions through I–IV–V–vi in ${key.id}. Aim for under 1 second per change.`,
  },
  {
    id: 'pattern',
    minutes: 15,
    title: 'Pattern practice',
    focus: (key, pattern) =>
      `Apply Pattern ${pattern.id} (${pattern.name}) to every chord in ${key.id}.`,
  },
  {
    id: 'ear',
    minutes: 5,
    title: 'Ear + song',
    focus: () =>
      'Find the key of a song you love by humming the home note. Try I–IV–V–vi against it.',
  },
]

const TOTAL_MINUTES = BLOCKS.reduce((a, b) => a + b.minutes, 0)

function formatTime(sec) {
  const m = Math.floor(sec / 60)
  const s = Math.max(0, sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function PracticeScreen({ state, recordPractice }) {
  const key = getKey(state.currentKey)
  const pattern = getPattern(state.currentPattern)

  const [active, setActive] = useState(false) // is full-screen timer up
  const [running, setRunning] = useState(false)
  const [blockIdx, setBlockIdx] = useState(0)
  const [remaining, setRemaining] = useState(BLOCKS[0].minutes * 60)
  const [completedToday, setCompletedToday] = useState(false)
  const tickRef = useRef(null)

  useEffect(() => {
    if (!running) return
    tickRef.current = setInterval(() => {
      setRemaining((r) => r - 1)
    }, 1000)
    return () => clearInterval(tickRef.current)
  }, [running])

  useEffect(() => {
    if (!active || remaining > 0) return
    // Block finished — chime, advance, or end.
    if (blockIdx < BLOCKS.length - 1) {
      playChime()
      const next = blockIdx + 1
      setBlockIdx(next)
      setRemaining(BLOCKS[next].minutes * 60)
    } else {
      playChime()
      setRunning(false)
      setCompletedToday(true)
      recordPractice(TOTAL_MINUTES)
    }
  }, [remaining, active, blockIdx, recordPractice])

  const startSession = () => {
    setActive(true)
    setBlockIdx(0)
    setRemaining(BLOCKS[0].minutes * 60)
    setRunning(true)
    setCompletedToday(false)
  }
  const togglePause = () => setRunning((r) => !r)
  const skipBlock = () => {
    if (blockIdx < BLOCKS.length - 1) {
      const next = blockIdx + 1
      setBlockIdx(next)
      setRemaining(BLOCKS[next].minutes * 60)
    } else {
      setRemaining(0)
    }
  }
  const reset = () => {
    setActive(false)
    setRunning(false)
    setBlockIdx(0)
    setRemaining(BLOCKS[0].minutes * 60)
  }

  if (active) {
    const block = BLOCKS[blockIdx]
    const totalSec = block.minutes * 60
    const pct = ((totalSec - remaining) / totalSec) * 100
    return (
      <div className="min-h-[calc(100vh-180px)] flex flex-col px-5 pb-32 animate-fadeIn">
        <div className="pt-6">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted">
            Block {blockIdx + 1} of {BLOCKS.length}
          </p>
          <h1 className="font-display text-4xl mt-1">
            {block.title}{' '}
            <span className="italic text-gold">·</span>
          </h1>
          <p className="text-muted mt-2 leading-relaxed">
            {block.focus(key, pattern)}
          </p>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="relative w-60 h-60 flex items-center justify-center">
            <svg className="absolute inset-0" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="46"
                stroke="rgba(201,169,110,0.15)"
                strokeWidth="2"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="46"
                stroke="#c9a96e"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 46}
                strokeDashoffset={2 * Math.PI * 46 * (1 - pct / 100)}
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <div className="text-center">
              <div className="font-display text-6xl">
                {formatTime(remaining)}
              </div>
              <div className="text-[11px] uppercase tracking-widest text-muted mt-1">
                {running ? 'in session' : 'paused'}
              </div>
            </div>
          </div>

          {completedToday && (
            <div className="mt-6 text-center animate-fadeIn">
              <div className="font-display italic text-gold text-xl">
                Practiced. Streak saved.
              </div>
              <div className="text-muted text-sm mt-1">
                Same time tomorrow?
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-3 mt-4">
          <button onClick={togglePause} className="btn-primary w-32">
            {running ? <Pause size={18} /> : <Play size={18} />}
            {running ? 'Pause' : 'Resume'}
          </button>
          <button onClick={skipBlock} className="btn-ghost">
            Skip
          </button>
          <button onClick={reset} className="btn-ghost">
            <Square size={16} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="pb-32">
      <SectionHeader
        eyebrow={`Today · ${TOTAL_MINUTES} min`}
        title="Today's"
        accent="practice"
      />

      <section className="px-5">
        <div className="card p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-muted">
              Focus
            </div>
            <div className="font-display text-2xl mt-0.5">
              {key.id}{' '}
              <span className="italic text-gold text-base">major</span>
            </div>
            <div className="text-sm text-muted">
              Pattern {pattern.id} · {pattern.name}
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-3xl text-gold">
              {state.streak}
            </div>
            <div className="text-[10px] uppercase tracking-widest text-muted">
              day streak
            </div>
          </div>
        </div>
      </section>

      <section className="mt-5 px-5 space-y-3">
        {BLOCKS.map((b, i) => (
          <div key={b.id} className="card p-4">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-3">
                <span className="font-display italic text-gold text-xl">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="font-display text-lg">{b.title}</span>
              </div>
              <span className="text-sm text-muted">{b.minutes} min</span>
            </div>
            <p className="text-sm text-muted mt-2 leading-relaxed">
              {b.focus(key, pattern)}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-6 px-5">
        <button onClick={startSession} className="btn-primary w-full text-base">
          <Play size={18} />
          Start 30-minute session
        </button>
        <button
          onClick={() => recordPractice(5)}
          className="btn-ghost w-full mt-2 text-sm"
        >
          <RotateCcw size={14} />
          Log 5 quick minutes instead
        </button>
      </section>
    </div>
  )
}
