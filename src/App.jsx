import { useEffect, useState } from 'react'
import {
  BarChart3,
  Ear,
  Music,
  Piano,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react'
import { useAppState } from './state/useAppState.js'
import { startAudio } from './audio/audio.js'
import PracticeScreen from './screens/PracticeScreen.jsx'
import ChordsScreen from './screens/ChordsScreen.jsx'
import PatternsScreen from './screens/PatternsScreen.jsx'
import EarScreen from './screens/EarScreen.jsx'
import ProgressScreen from './screens/ProgressScreen.jsx'

const TABS = [
  { id: 'practice', label: 'Practice', Icon: Piano },
  { id: 'chords', label: 'Chords', Icon: Music },
  { id: 'patterns', label: 'Patterns', Icon: Waves },
  { id: 'ear', label: 'Ear', Icon: Ear },
  { id: 'progress', label: 'Progress', Icon: BarChart3 },
]

export default function App() {
  const app = useAppState()
  const [tab, setTab] = useState('practice')
  const [bootingAudio, setBootingAudio] = useState(false)

  // If user previously enabled audio, *don't* auto-start — browsers require a
  // user gesture. Just show audio as "off" until they tap.
  useEffect(() => {
    if (app.state.audioEnabled) {
      // Reflect in state but require a gesture to actually start.
    }
  }, [app.state.audioEnabled])

  const handleAudioToggle = async () => {
    if (app.state.audioEnabled) {
      app.setAudioEnabled(false)
      return
    }
    setBootingAudio(true)
    const ok = await startAudio()
    setBootingAudio(false)
    app.setAudioEnabled(ok)
  }

  // If audioEnabled was true from storage on load, do a silent start on first
  // user interaction with the page.
  useEffect(() => {
    if (!app.state.audioEnabled) return
    const onFirst = async () => {
      await startAudio()
      window.removeEventListener('pointerdown', onFirst)
    }
    window.addEventListener('pointerdown', onFirst, { once: true })
    return () => window.removeEventListener('pointerdown', onFirst)
  }, [app.state.audioEnabled])

  return (
    <div className="min-h-screen bg-ink text-ivory flex flex-col">
      <TopBar
        audioOn={app.state.audioEnabled}
        booting={bootingAudio}
        onToggleAudio={handleAudioToggle}
      />

      <main className="flex-1 overflow-y-auto pt-2">
        <div key={tab} className="animate-fadeIn">
          {tab === 'practice' && (
            <PracticeScreen
              state={app.state}
              recordPractice={app.recordPractice}
            />
          )}
          {tab === 'chords' && (
            <ChordsScreen
              state={app.state}
              setCurrentKey={app.setCurrentKey}
              toggleKeyMastered={app.toggleKeyMastered}
            />
          )}
          {tab === 'patterns' && (
            <PatternsScreen
              state={app.state}
              setCurrentKey={app.setCurrentKey}
              setCurrentPattern={app.setCurrentPattern}
            />
          )}
          {tab === 'ear' && (
            <EarScreen
              state={app.state}
              recordEarAttempt={app.recordEarAttempt}
            />
          )}
          {tab === 'progress' && <ProgressScreen state={app.state} />}
        </div>
      </main>

      <BottomNav tab={tab} setTab={setTab} />
    </div>
  )
}

function TopBar({ audioOn, booting, onToggleAudio }) {
  return (
    <header className="pt-safe sticky top-0 z-20 bg-ink/85 backdrop-blur-md">
      <div className="flex items-center justify-between px-5 h-14 border-b border-hairline">
        <div className="flex items-center gap-2">
          <span className="text-gold text-xl font-display italic">♪</span>
          <span className="font-display text-base tracking-wide">
            <span className="italic text-gold">I</span> lo
            <span className="italic text-gold">V</span>e chords
          </span>
        </div>
        <button
          onClick={onToggleAudio}
          className={`chip text-xs ${audioOn ? 'chip-active' : ''}`}
          style={{ minHeight: 36, padding: '6px 10px' }}
          aria-label="toggle audio"
        >
          {booting ? (
            <span className="opacity-70">…</span>
          ) : audioOn ? (
            <>
              <Volume2 size={14} /> On
            </>
          ) : (
            <>
              <VolumeX size={14} /> Off
            </>
          )}
        </button>
      </div>
    </header>
  )
}

function BottomNav({ tab, setTab }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-ink/95 backdrop-blur-md border-t border-hairline pb-safe">
      <div className="grid grid-cols-5 max-w-screen-sm mx-auto">
        {TABS.map(({ id, label, Icon }) => {
          const active = id === tab
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className="flex flex-col items-center gap-1 py-2.5 relative"
              style={{ minHeight: 56 }}
            >
              <span
                className={`transition-colors ${
                  active ? 'text-gold' : 'text-muted'
                }`}
              >
                <Icon size={20} />
              </span>
              <span
                className={`text-[10px] tracking-wide ${
                  active ? 'text-ivory' : 'text-muted'
                }`}
              >
                {label}
              </span>
              {active && (
                <span className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-px bg-gold" />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
