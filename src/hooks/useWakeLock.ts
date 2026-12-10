import { useEffect } from 'react'

/** Keeps the screen on while `active` is true, where the browser supports it. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let cancelled = false

    const request = async () => {
      try {
        const l = await navigator.wakeLock.request('screen')
        if (cancelled) void l.release()
        else lock = l
      } catch {
        /* denied, e.g. low battery or inside a sandboxed frame */
      }
    }
    // The lock is dropped when the page is hidden; take it again when it comes back.
    const onVisible = () => {
      if (!document.hidden && !lock) void request()
    }

    void request()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisible)
      void lock?.release()
      lock = null
    }
  }, [active])
}
