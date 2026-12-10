const KEY = 'focus-buddy-v1'

export interface Stats {
  /** Sunflower seeds earned, one per finished focus session. */
  seeds: number
  /** Minutes focused today. */
  minutesToday: number
  /** Local date the minutes belong to, YYYY-MM-DD. */
  day: string
  /** Index of the last chosen duration preset. */
  durationIndex: number
}

export const today = () => {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const fresh = (): Stats => ({ seeds: 0, minutesToday: 0, day: today(), durationIndex: 0 })

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return fresh()
    const s = { ...fresh(), ...(JSON.parse(raw) as Partial<Stats>) }
    if (s.day !== today()) return { ...s, day: today(), minutesToday: 0 }
    return s
  } catch {
    return fresh()
  }
}

export function saveStats(s: Stats) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* storage may be unavailable (private mode, sandboxed frame) */
  }
}
