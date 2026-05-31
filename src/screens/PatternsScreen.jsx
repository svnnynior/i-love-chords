import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import SectionHeader from '../components/SectionHeader.jsx'
import KeyChips from '../components/KeyChips.jsx'
import PianoKeyboard from '../components/PianoKeyboard.jsx'
import { getKey, getPattern, PATTERNS } from '../data/music.js'
import { playSequence, stopAll } from '../audio/audio.js'

export default function PatternsScreen({
  state,
  setCurrentKey,
  setCurrentPattern,
}) {
  const key = getKey(state.currentKey)
  const pattern = getPattern(state.currentPattern)
  const chord = key.chords[0] // pattern demo uses the I chord
  const events = pattern.build(chord)

  const [tempo, setTempo] = useState(72)
  const [playing, setPlaying] = useState(false)
  const [beat, setBeat] = useState(-1)
  const [activeNotes, setActiveNotes] = useState([])
  const stopRef = useRef(null)
  const timersRef = useRef([])

  // Clear timers + audio on unmount or pattern change.
  useEffect(() => () => stopPlayback(), [])
  useEffect(() => {
    stopPlayback()
    setBeat(-1)
    setActiveNotes([])
  }, [pattern.id, key.id])

  const stopPlayback = () => {
    setPlaying(false)
    setBeat(-1)
    setActiveNotes([])
    if (stopRef.current) {
      stopRef.current()
      stopRef.current = null
    }
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
    stopAll()
  }

  const start = async () => {
    if (playing) {
      stopPlayback()
      return
    }
    setPlaying(true)
    setBeat(0)
    const beatMs = (60 / tempo) * 1000
    const totalBeats = 4

    // Visual highlight scheduling (independent of audio so it works silently).
    events.forEach((ev) => {
      const id = setTimeout(() => {
        setActiveNotes((cur) => Array.from(new Set([...cur, ...ev.notes])))
        const off = setTimeout(() => {
          setActiveNotes((cur) =>
            cur.filter((n) => !ev.notes.includes(n)),
          )
        }, beatMs * 0.6)
        timersRef.current.push(off)
      }, ev.time * beatMs)
      timersRef.current.push(id)
    })
    for (let b = 0; b < totalBeats; b++) {
      const id = setTimeout(() => setBeat(b), b * beatMs)
      timersRef.current.push(id)
    }
    const endId = setTimeout(() => stopPlayback(), totalBeats * beatMs + 50)
    timersRef.current.push(endId)

    if (state.audioEnabled) {
      stopRef.current = await playSequence(events, tempo, {
        totalBeats,
        onEnd: () => {},
      })
    }
  }

  return (
    <div className="pb-32">
      <SectionHeader eyebrow="Right + Left hand" title="Patterns" />

      <div className="px-5 space-y-3">
        <KeyChips
          value={key.id}
          onChange={(k) => {
            stopPlayback()
            setCurrentKey(k)
          }}
        />

        <div className="flex gap-2">
          {PATTERNS.map((p) => {
            const active = p.id === pattern.id
            return (
              <button
                key={p.id}
                onClick={() => setCurrentPattern(p.id)}
                className={`flex-1 card p-3 text-left transition-all ${
                  active
                    ? 'border-gold/60 shadow-[0_0_0_1px_rgba(201,169,110,0.4)]'
                    : ''
                }`}
              >
                <div className="font-display italic text-gold text-xl">
                  {p.id}
                </div>
                <div className="text-sm leading-tight mt-1">{p.name}</div>
                <div className="text-[11px] text-muted leading-tight mt-0.5">
                  {p.subtitle}
                </div>
              </button>
            )
          })}
        </div>

        <p className="text-sm text-muted leading-relaxed pt-1">
          {pattern.description}
        </p>
      </div>

      <div className="px-5 mt-5">
        <div className="flex items-center justify-between mb-2 text-sm">
          <span className="text-muted">
            Using <span className="text-ivory">{chord.name}</span> (I in {key.id})
          </span>
          <div className="flex items-center gap-1">
            {[0, 1, 2, 3].map((b) => (
              <span
                key={b}
                className={`w-2.5 h-2.5 rounded-full transition-colors ${
                  beat === b ? 'bg-gold' : 'bg-ivory/15'
                }`}
              />
            ))}
          </div>
        </div>

        <PianoKeyboard highlightedNotes={activeNotes} />
      </div>

      <div className="px-5 mt-5 space-y-4">
        <div className="flex items-center justify-between">
          <button onClick={start} className="btn-primary w-32">
            {playing ? <Pause size={18} /> : <Play size={18} />}
            {playing ? 'Stop' : 'Play'}
          </button>
          <div className="text-right">
            <div className="font-display text-2xl">{tempo}</div>
            <div className="text-[10px] uppercase tracking-widest text-muted">
              BPM
            </div>
          </div>
        </div>
        <input
          type="range"
          min="40"
          max="120"
          step="1"
          value={tempo}
          onChange={(e) => setTempo(parseInt(e.target.value, 10))}
          className="w-full accent-gold"
        />
        <div className="flex justify-between text-[10px] text-muted">
          <span>40</span>
          <span>80</span>
          <span>120</span>
        </div>
        {!state.audioEnabled && (
          <p className="text-xs text-muted italic">
            Audio is off — enable it from the top bar to hear the pattern.
          </p>
        )}
      </div>
    </div>
  )
}
