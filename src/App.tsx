import { useCallback, useEffect, useState } from 'react'
import { ClipPlayer } from './components/ClipPlayer'
import { DURATIONS } from './config/durations'
import { useCountdown } from './hooks/useCountdown'
import { useWakeLock } from './hooks/useWakeLock'
import { chime, unlockAudio } from './lib/chime'
import { formatClock } from './lib/format'
import { enterFullscreen, exitFullscreen } from './lib/fullscreen'
import { loadStats, saveStats, today, type Stats } from './lib/storage'
import { FocusScreen } from './screens/FocusScreen'
import { HomeScreen } from './screens/HomeScreen'

type Screen = 'home' | 'session'
type Phase = 'focus' | 'break'

const TITLE = 'Focus Buddy'

export default function App() {
  const [stats, setStats] = useState<Stats>(loadStats)
  const [screen, setScreen] = useState<Screen>('home')
  const [phase, setPhase] = useState<Phase>('focus')
  const [message, setMessage] = useState('')
  const [breakToken, setBreakToken] = useState(0)
  const [sessionId, setSessionId] = useState(0)

  const preset = DURATIONS[Math.min(stats.durationIndex, DURATIONS.length - 1)]

  useEffect(() => saveStats(stats), [stats])

  const goHome = useCallback((msg: string) => {
    exitFullscreen()
    setMessage(msg)
    setPhase('focus')
    setScreen('home')
  }, [])

  const timer = useCountdown(() => {
    chime()
    if (phase === 'focus') {
      setStats((s) => ({
        ...s,
        seeds: s.seeds + 1,
        minutesToday: (s.day === today() ? s.minutesToday : 0) + preset.focus,
        day: today(),
      }))
      setPhase('break')
      setBreakToken((t) => t + 1)
      return preset.rest * 60_000
    }
    goHome('Nice work! Mochi found a sunflower seed for you')
  })

  useWakeLock(screen === 'session' && timer.running)

  useEffect(() => {
    document.title =
      screen === 'session' ? `${formatClock(timer.remaining)} · ${phase === 'focus' ? 'focusing' : 'break'}` : TITLE
  }, [screen, phase, timer.remaining])

  const start = () => {
    unlockAudio()
    enterFullscreen()
    setMessage('')
    setPhase('focus')
    setScreen('session')
    setSessionId((n) => n + 1)
    timer.start(preset.focus * 60_000)
  }

  const end = () => {
    timer.stop()
    goHome(phase === 'break' ? 'Break over. See you next round' : 'Stopped early. Mochi will wait for you')
  }

  return (
    <main className="phone">
      <ClipPlayer
        mode={screen === 'home' ? 'home' : phase}
        paused={screen === 'session' && !timer.running}
        breakToken={breakToken}
      />
      <HomeScreen
        visible={screen === 'home'}
        stats={stats}
        message={message}
        onPickDuration={(i) => setStats((s) => ({ ...s, durationIndex: i }))}
        onStart={start}
      />
      <FocusScreen
        key={sessionId}
        visible={screen === 'session'}
        phase={phase}
        remaining={timer.remaining}
        running={timer.running}
        onPauseToggle={() => (timer.running ? timer.pause() : timer.resume())}
        onEnd={end}
      />
    </main>
  )
}
