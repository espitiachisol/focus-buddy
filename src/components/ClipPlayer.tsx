import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CLIPS, CROSSFADE_MS, EVENT_GAP, allClipNames, clipUrl } from '../config/clips'

export type PlayerMode = 'home' | 'focus' | 'break'

interface Props {
  mode: PlayerMode
  paused: boolean
  /** Increase this number to play the break-start clip. */
  breakToken: number
}

const names = allClipNames()
const idleNames = new Set(CLIPS.idle.map((c) => c.name))

function pickIdle() {
  const total = CLIPS.idle.reduce((a, c) => a + c.weight, 0)
  let r = Math.random() * total
  for (const c of CLIPS.idle) if ((r -= c.weight) < 0) return c.name
  return CLIPS.first
}

const nextGap = () => EVENT_GAP.min + Math.random() * (EVENT_GAP.max - EVENT_GAP.min)

/**
 * Stacks every clip as a <video> and crossfades between them.
 * Idle clips play most of the time; during focus an event clip is mixed in every so often.
 */
export function ClipPlayer({ mode, paused, breakToken }: Props) {
  const videos = useRef<Record<string, HTMLVideoElement | null>>({})
  const [current, setCurrent] = useState(CLIPS.first)
  const now = useRef(CLIPS.first)
  const switching = useRef(false)
  const lastEventAt = useRef(0)
  const gap = useRef(EVENT_GAP.min)
  const lastEvent = useRef('')
  const live = useRef({ mode, paused })
  useLayoutEffect(() => {
    live.current = { mode, paused }
  })

  const cut = useCallback((name: string) => {
    const prev = videos.current[now.current]
    const next = videos.current[name]
    if (!next) return
    now.current = name
    switching.current = false
    try {
      next.currentTime = 0
    } catch {
      /* not loaded yet */
    }
    if (!live.current.paused) void next.play().catch(() => {})
    setCurrent(name)
    if (prev && prev !== next)
      window.setTimeout(() => {
        if (videos.current[now.current] !== prev) prev.pause()
      }, CROSSFADE_MS + 50)
  }, [])

  const pickNext = useCallback(() => {
    if (live.current.mode === 'focus' && Date.now() - lastEventAt.current > gap.current) {
      const pool = CLIPS.events
        .map((e) => e.name)
        .filter((n) => n !== lastEvent.current && (videos.current[n]?.readyState ?? 0) >= 3)
      if (pool.length) {
        lastEventAt.current = Date.now()
        gap.current = nextGap()
        lastEvent.current = pool[Math.floor(Math.random() * pool.length)]
        return lastEvent.current
      }
    }
    return pickIdle()
  }, [])

  // Start the next clip a little before the current one ends, so the crossfade covers the seam.
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const v = videos.current[now.current]
      if (!live.current.paused && v && !switching.current && v.duration && v.currentTime >= v.duration - CROSSFADE_MS / 1000) {
        switching.current = true
        cut(pickNext())
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [cut, pickNext])

  useEffect(() => {
    const v = videos.current[now.current]
    if (!v) return
    if (paused) v.pause()
    else void v.play().catch(() => {})
  }, [paused])

  useEffect(() => {
    if (breakToken > 0) cut(CLIPS.breakStart)
  }, [breakToken, cut])

  useEffect(() => {
    if (mode === 'focus') {
      lastEventAt.current = Date.now()
      gap.current = nextGap()
    }
    if (mode === 'home' && !idleNames.has(now.current)) cut(CLIPS.first)
  }, [mode, cut])

  return (
    <div className="clips" aria-hidden="true">
      {names.map((n) => (
        <video
          key={n}
          ref={(el) => {
            videos.current[n] = el
          }}
          className={n === current ? 'clip on' : 'clip'}
          src={clipUrl(n)}
          muted
          playsInline
          preload="auto"
          autoPlay={n === CLIPS.first}
        />
      ))}
    </div>
  )
}
