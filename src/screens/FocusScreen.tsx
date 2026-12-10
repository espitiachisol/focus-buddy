import { useEffect, useRef, useState } from 'react'
import { formatClock } from '../lib/format'

interface Props {
  visible: boolean
  phase: 'focus' | 'break'
  remaining: number
  running: boolean
  onPauseToggle: () => void
  onEnd: () => void
}

const CONTROLS_VISIBLE_MS = 3500

/**
 * Only the hamster and the countdown. Tap anywhere to reveal Pause / End for a moment.
 * App remounts this per session (via `key`), so its local state starts fresh each time.
 */
export function FocusScreen({ visible, phase, remaining, running, onPauseToggle, onEnd }: Props) {
  const [showControls, setShowControls] = useState(false)
  const [endArmed, setEndArmed] = useState(false)
  const hideTimer = useRef(0)

  const peek = () => {
    setShowControls(true)
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => {
      setShowControls(false)
      setEndArmed(false)
    }, CONTROLS_VISIBLE_MS)
  }

  useEffect(() => () => window.clearTimeout(hideTimer.current), [])

  const end = () => {
    if (!endArmed) {
      setEndArmed(true)
      peek()
      return
    }
    onEnd()
  }

  return (
    <section className={`screen focus${visible ? ' on' : ''}`} aria-label="Focusing" aria-hidden={!visible}>
      <div className="tap" onClick={peek} />
      <p className={`paused${running ? '' : ' on'}`}>Paused · Mochi froze too</p>
      <div className="floor clock">
        <div className="label">{phase === 'focus' ? 'Focusing' : 'Break time'}</div>
        <div className="time">{formatClock(remaining)}</div>
      </div>
      <div className={`controls${showControls ? ' show' : ''}`}>
        <button
          onClick={() => {
            onPauseToggle()
            peek()
          }}
        >
          {running ? 'Pause' : 'Resume'}
        </button>
        <button onClick={end}>{endArmed ? 'Tap again to end' : 'End'}</button>
      </div>
    </section>
  )
}
