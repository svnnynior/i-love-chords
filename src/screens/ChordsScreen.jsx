import { useState } from 'react'
import { Check } from 'lucide-react'
import SectionHeader from '../components/SectionHeader.jsx'
import KeyChips from '../components/KeyChips.jsx'
import PianoKeyboard from '../components/PianoKeyboard.jsx'
import { getKey } from '../data/music.js'
import { playNotes } from '../audio/audio.js'

export default function ChordsScreen({ state, setCurrentKey, toggleKeyMastered }) {
  const key = getKey(state.currentKey)
  const [selectedRoman, setSelectedRoman] = useState(key.chords[0].roman)
  const selectedChord =
    key.chords.find((c) => c.roman === selectedRoman) || key.chords[0]
  const mastered = state.keysMastered.includes(key.id)

  const handleSelect = (chord) => {
    setSelectedRoman(chord.roman)
    if (state.audioEnabled) playNotes(chord.notes, '2n')
  }

  return (
    <div className="pb-32">
      <SectionHeader eyebrow="Vocabulary" title="Chords in" accent={key.name} />
      <div className="px-5">
        <KeyChips
          value={key.id}
          onChange={(k) => {
            setCurrentKey(k)
            setSelectedRoman('I')
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 px-5 mt-4">
        {key.chords.map((c) => {
          const isOn = c.roman === selectedRoman
          return (
            <button
              key={c.roman}
              onClick={() => handleSelect(c)}
              className={[
                'card text-left p-4 transition-all',
                isOn
                  ? 'border-gold/60 shadow-[0_0_0_1px_rgba(201,169,110,0.4)]'
                  : 'hover:border-gold/30',
              ].join(' ')}
            >
              <div className="flex items-baseline justify-between">
                <span className="font-display italic text-gold text-lg">
                  {c.roman}
                </span>
                <span className="text-xs text-muted uppercase tracking-wider">
                  {c.quality}
                </span>
              </div>
              <div className="font-display text-3xl mt-1">{c.name}</div>
              <div className="text-xs text-muted mt-2">
                {c.noteNames.join(' · ')}
              </div>
              <div className="text-[10px] text-muted/70 mt-0.5">
                {c.intervals.join(' – ')}
              </div>
            </button>
          )
        })}
      </div>

      <div className="px-5 mt-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-sm text-muted">Now showing</div>
            <div className="font-display text-2xl">
              {selectedChord.name}{' '}
              <span className="italic text-gold text-lg">
                ({selectedChord.roman})
              </span>
            </div>
          </div>
          <div className="text-right text-xs text-muted leading-tight">
            <div>{selectedChord.noteNames.join(' – ')}</div>
            <div>{selectedChord.intervals.join(' – ')}</div>
          </div>
        </div>
        <PianoKeyboard highlightedNotes={selectedChord.notes} />
      </div>

      <div className="px-5 mt-6">
        <button
          onClick={() => toggleKeyMastered(key.id)}
          className={`btn-ghost w-full justify-between ${
            mastered ? 'border-gold/60 text-gold' : ''
          }`}
        >
          <span>Mark {key.id} as mastered</span>
          <span
            className={`w-6 h-6 rounded-md border flex items-center justify-center ${
              mastered ? 'bg-gold border-gold text-ink' : 'border-hairline'
            }`}
          >
            {mastered && <Check size={16} />}
          </span>
        </button>
      </div>
    </div>
  )
}
