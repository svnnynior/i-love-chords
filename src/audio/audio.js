// Thin wrapper around Tone.js so the rest of the app stays simple and
// tolerates a missing audio context (audio is off by default).

// Salamander Grand Piano V3 — free CC-licensed samples hosted by the Tone.js
// project. We pull one sample per octave at A; Tone.Sampler pitch-shifts to
// fill in everything between. ~7 short MP3s, loads in a second or two.
const SALAMANDER_BASE = 'https://tonejs.github.io/audio/salamander/'
const SALAMANDER_URLS = {
  A1: 'A1.mp3',
  A2: 'A2.mp3',
  A3: 'A3.mp3',
  A4: 'A4.mp3',
  A5: 'A5.mp3',
  A6: 'A6.mp3',
  A7: 'A7.mp3',
}
const SAMPLE_LOAD_TIMEOUT_MS = 8000

let toneModule = null
let reverb = null
let sampler = null
let synthFallback = null // used if samples can't load
let chime = null
let started = false

async function loadTone() {
  if (toneModule) return toneModule
  try {
    toneModule = await import('tone')
    return toneModule
  } catch (err) {
    console.warn('Tone.js failed to load — running silently', err)
    return null
  }
}

function instrument() {
  return sampler || synthFallback
}

export async function startAudio() {
  const Tone = await loadTone()
  if (!Tone) return false
  try {
    await Tone.start()
    if (!reverb) {
      reverb = new Tone.Reverb({ decay: 2.6, wet: 0.18 }).toDestination()
    }
    if (!sampler && !synthFallback) {
      const loadPromise = new Promise((resolve, reject) => {
        const s = new Tone.Sampler({
          urls: SALAMANDER_URLS,
          baseUrl: SALAMANDER_BASE,
          release: 1.4,
          onload: () => resolve(s),
          onerror: (err) => reject(err),
        }).connect(reverb)
        s.volume.value = -6
      })
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('sample load timeout')), SAMPLE_LOAD_TIMEOUT_MS),
      )
      try {
        sampler = await Promise.race([loadPromise, timeoutPromise])
      } catch (err) {
        console.warn('Salamander samples failed — falling back to synth', err)
        synthFallback = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.01, decay: 0.6, sustain: 0.3, release: 1.2 },
        }).connect(reverb)
        synthFallback.volume.value = -10
      }
    }
    if (!chime) {
      chime = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.005, decay: 0.4, sustain: 0, release: 1.0 },
      }).toDestination()
      chime.volume.value = -16
    }
    started = true
    return true
  } catch (err) {
    console.warn('Tone.start failed — running silently', err)
    return false
  }
}

export function isStarted() {
  return started
}

export function playNotes(notes, duration = '4n', time) {
  const inst = instrument()
  if (!started || !inst) return
  try {
    inst.triggerAttackRelease(notes, duration, time)
  } catch (err) {
    console.warn('playNotes failed', err)
  }
}

export function playChime() {
  if (!started || !chime) return
  const Tone = toneModule
  if (!Tone) return
  const now = Tone.now()
  chime.triggerAttackRelease('C6', '8n', now)
  chime.triggerAttackRelease('G6', '4n', now + 0.18)
}

// Schedule a sequence of events (returns a stop fn).
// events: [{ time: beats, notes, duration }]
export async function playSequence(events, bpm = 80, opts = {}) {
  const Tone = await loadTone()
  if (!Tone || !started) return () => {}
  Tone.Transport.stop()
  Tone.Transport.cancel()
  Tone.Transport.bpm.value = bpm
  const beatSec = 60 / bpm
  const totalBeats = opts.totalBeats || 4
  const ids = []
  for (const ev of events) {
    ids.push(
      Tone.Transport.schedule((time) => {
        playNotes(ev.notes, ev.duration || '4n', time)
      }, ev.time * beatSec),
    )
  }
  if (opts.onBeat) {
    for (let b = 0; b < totalBeats; b++) {
      ids.push(
        Tone.Transport.schedule((time) => {
          Tone.Draw.schedule(() => opts.onBeat(b), time)
        }, b * beatSec),
      )
    }
  }
  if (opts.loop) {
    Tone.Transport.loop = true
    Tone.Transport.loopStart = 0
    Tone.Transport.loopEnd = totalBeats * beatSec
  } else {
    Tone.Transport.schedule((time) => {
      Tone.Draw.schedule(() => opts.onEnd && opts.onEnd(), time)
      Tone.Transport.stop()
    }, totalBeats * beatSec)
  }
  Tone.Transport.start('+0.05')
  return () => {
    Tone.Transport.stop()
    Tone.Transport.cancel()
  }
}

export async function stopAll() {
  const Tone = await loadTone()
  if (!Tone) return
  try {
    Tone.Transport.stop()
    Tone.Transport.cancel()
  } catch {
    /* noop */
  }
}
