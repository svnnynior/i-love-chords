import { useCallback, useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'pianoApp:state:v1'

const DEFAULT_STATE = {
  currentKey: 'C',
  currentPattern: 'A',
  streak: 0,
  lastPracticeDate: null, // YYYY-MM-DD
  totalMinutes: 0,
  keysMastered: [],
  earStats: { correct: 0, total: 0 },
  practiceHistory: {}, // { "YYYY-MM-DD": minutes }
  audioEnabled: false,
}

function loadInitial() {
  if (typeof window === 'undefined') return DEFAULT_STATE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw)
    return { ...DEFAULT_STATE, ...parsed, earStats: { ...DEFAULT_STATE.earStats, ...(parsed.earStats || {}) } }
  } catch (err) {
    console.warn('Failed to read app state', err)
    return DEFAULT_STATE
  }
}

export function todayISO() {
  const d = new Date()
  const tz = d.getTimezoneOffset() * 60000
  return new Date(d - tz).toISOString().slice(0, 10)
}

function daysBetween(aISO, bISO) {
  const a = new Date(aISO + 'T00:00:00')
  const b = new Date(bISO + 'T00:00:00')
  return Math.round((b - a) / 86400000)
}

export function useAppState() {
  const [state, setState] = useState(loadInitial)
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (err) {
      console.warn('Failed to persist app state', err)
    }
  }, [state])

  const setCurrentKey = useCallback(
    (key) => setState((s) => ({ ...s, currentKey: key })),
    [],
  )
  const setCurrentPattern = useCallback(
    (pattern) => setState((s) => ({ ...s, currentPattern: pattern })),
    [],
  )
  const toggleKeyMastered = useCallback(
    (key) =>
      setState((s) => {
        const has = s.keysMastered.includes(key)
        return {
          ...s,
          keysMastered: has
            ? s.keysMastered.filter((k) => k !== key)
            : [...s.keysMastered, key],
        }
      }),
    [],
  )
  const setAudioEnabled = useCallback(
    (on) => setState((s) => ({ ...s, audioEnabled: !!on })),
    [],
  )
  const recordEarAttempt = useCallback(
    (correct) =>
      setState((s) => ({
        ...s,
        earStats: {
          correct: s.earStats.correct + (correct ? 1 : 0),
          total: s.earStats.total + 1,
        },
      })),
    [],
  )

  // Mark today as practiced, adding minutes to the day and updating streak.
  const recordPractice = useCallback((minutes) => {
    setState((s) => {
      const today = todayISO()
      let nextStreak = s.streak
      if (s.lastPracticeDate === today) {
        nextStreak = s.streak || 1
      } else if (s.lastPracticeDate && daysBetween(s.lastPracticeDate, today) === 1) {
        nextStreak = (s.streak || 0) + 1
      } else {
        nextStreak = 1
      }
      const history = { ...s.practiceHistory }
      history[today] = (history[today] || 0) + minutes
      return {
        ...s,
        streak: nextStreak,
        lastPracticeDate: today,
        totalMinutes: s.totalMinutes + minutes,
        practiceHistory: history,
      }
    })
  }, [])

  const resetAll = useCallback(() => setState(DEFAULT_STATE), [])

  return {
    state,
    setCurrentKey,
    setCurrentPattern,
    toggleKeyMastered,
    setAudioEnabled,
    recordEarAttempt,
    recordPractice,
    resetAll,
  }
}
