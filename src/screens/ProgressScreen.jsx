import { Check, Flame, Music2, Target, Timer } from 'lucide-react'
import SectionHeader from '../components/SectionHeader.jsx'
import { KEY_IDS } from '../data/music.js'
import { todayISO } from '../state/useAppState.js'

function last7Days() {
  const out = []
  const now = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const tz = d.getTimezoneOffset() * 60000
    out.push(new Date(d - tz).toISOString().slice(0, 10))
  }
  return out
}

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export default function ProgressScreen({ state }) {
  const days = last7Days()
  const today = todayISO()
  const values = days.map((d) => state.practiceHistory[d] || 0)
  const max = Math.max(30, ...values)
  const accuracy = state.earStats.total
    ? Math.round((state.earStats.correct / state.earStats.total) * 100)
    : 0

  return (
    <div className="pb-32">
      <SectionHeader eyebrow="Where you are" title="Progress" />

      <div className="grid grid-cols-2 gap-3 px-5">
        <StatCard
          icon={<Flame size={18} />}
          label="Day streak"
          value={state.streak}
          suffix={state.streak === 1 ? 'day' : 'days'}
        />
        <StatCard
          icon={<Timer size={18} />}
          label="Total practice"
          value={state.totalMinutes}
          suffix="min"
        />
        <StatCard
          icon={<Target size={18} />}
          label="Ear accuracy"
          value={accuracy}
          suffix="%"
        />
        <StatCard
          icon={<Music2 size={18} />}
          label="Keys mastered"
          value={state.keysMastered.length}
          suffix={`/ ${KEY_IDS.length}`}
        />
      </div>

      <section className="px-5 mt-6">
        <h2 className="font-display text-xl mb-2">Last 7 days</h2>
        <div className="card p-4">
          <div className="flex items-end justify-between gap-2 h-32">
            {values.map((v, i) => {
              const heightPct = v === 0 ? 4 : Math.max(8, (v / max) * 100)
              const isToday = days[i] === today
              return (
                <div key={days[i]} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className={`w-full rounded-md transition-all ${
                      v > 0 ? 'bg-gold' : 'bg-ivory/10'
                    } ${isToday ? 'shadow-glow' : ''}`}
                    style={{ height: `${heightPct}%` }}
                    title={`${v} min`}
                  />
                  <span
                    className={`text-[10px] ${
                      isToday ? 'text-gold' : 'text-muted'
                    }`}
                  >
                    {DAY_LABELS[new Date(days[i] + 'T00:00:00').getDay()]}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="px-5 mt-6">
        <h2 className="font-display text-xl mb-2">Keys</h2>
        <div className="card divide-y divide-hairline">
          {KEY_IDS.map((k) => {
            const done = state.keysMastered.includes(k)
            return (
              <div
                key={k}
                className="flex items-center justify-between px-4 py-3"
              >
                <span className="font-display text-lg">
                  {k}{' '}
                  <span className="text-muted text-sm font-body">major</span>
                </span>
                <span
                  className={`w-6 h-6 rounded-md flex items-center justify-center ${
                    done
                      ? 'bg-gold text-ink'
                      : 'border border-hairline text-muted'
                  }`}
                >
                  {done && <Check size={14} />}
                </span>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function StatCard({ icon, label, value, suffix }) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-muted text-xs uppercase tracking-widest">
        <span className="text-gold">{icon}</span> {label}
      </div>
      <div className="mt-2 font-display text-3xl">
        {value}
        {suffix && (
          <span className="text-base text-muted ml-1 font-body">{suffix}</span>
        )}
      </div>
    </div>
  )
}
