import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * A wall-clock countdown. It reads Date.now() instead of counting ticks,
 * so it stays correct if the tab is throttled or the phone sleeps briefly.
 *
 * `onDone` may return a number of milliseconds to start the next countdown right away
 * (used to chain focus → break).
 */
export function useCountdown(onDone: () => number | void) {
  const [remaining, setRemaining] = useState(0)
  const [running, setRunning] = useState(false)
  const endAt = useRef(0)
  const left = useRef(0)
  const done = useRef(onDone)
  useLayoutEffect(() => {
    done.current = onDone
  })

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const r = endAt.current - Date.now()
      if (r <= 0) {
        const next = done.current()
        if (typeof next === 'number' && next > 0) {
          left.current = next
          endAt.current = Date.now() + next
          setRemaining(next)
        } else {
          left.current = 0
          setRemaining(0)
          setRunning(false)
        }
      } else {
        left.current = r
        setRemaining(r)
      }
    }, 250)
    return () => window.clearInterval(id)
  }, [running])

  const start = useCallback((ms: number) => {
    left.current = ms
    endAt.current = Date.now() + ms
    setRemaining(ms)
    setRunning(true)
  }, [])

  const pause = useCallback(() => {
    left.current = Math.max(0, endAt.current - Date.now())
    setRemaining(left.current)
    setRunning(false)
  }, [])

  const resume = useCallback(() => {
    endAt.current = Date.now() + left.current
    setRunning(true)
  }, [])

  const stop = useCallback(() => setRunning(false), [])

  return { remaining, running, start, pause, resume, stop }
}
