import { KEY_IDS } from '../data/music.js'

export default function KeyChips({ value, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto px-5 pb-1 -mx-5 scrollbar-hide">
      {KEY_IDS.map((k) => {
        const active = value === k
        return (
          <button
            key={k}
            onClick={() => onChange(k)}
            className={`chip font-display text-base ${active ? 'chip-active' : ''}`}
          >
            {k}
          </button>
        )
      })}
    </div>
  )
}
