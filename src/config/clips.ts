/**
 * Mochi's video clips.
 *
 * To add a clip:
 *   1. Process the raw video with `scripts/encode-clip.sh` (8 fps, no audio).
 *   2. Put the result in `public/clips/`.
 *   3. Add it to the matching list below.
 *
 * Every clip should start and end on (almost) the same frame as the key art,
 * so clips can be swapped with a short crossfade.
 */

export interface IdleClip {
  name: string
  /** Relative chance of being picked when an idle clip is due. */
  weight: number
  /** Short note for humans; not shown in the UI. */
  note?: string
}

export interface ClipConfig {
  /** Quiet loops that play most of the time. */
  idle: IdleClip[]
  /** Small moments mixed in every so often during focus. */
  events: { name: string; note?: string }[]
  /** Plays once when a break starts, then idle clips take over. */
  breakStart: string
  /** The idle clip shown first and used as the poster frame. */
  first: string
}

export const CLIPS: ClipConfig = {
  idle: [
    { name: 'idle-main', weight: 6, note: '待機1' },
    { name: 'idle-doze', weight: 2, note: '待機2 閉眼偷睡 (played forward then reversed)' },
    { name: 'idle-blink', weight: 2, note: '待機3 小扎眼' },
  ],
  events: [
    { name: 'event-yawn', note: '小事件1 打哈欠' },
    { name: 'event-page-turn', note: '小事件2 翻書' },
    { name: 'event-look-away', note: '小事件3 分心轉頭' },
    { name: 'event-nose-itch', note: '小事件4 鼻子癢扎眼' },
    { name: 'event-slow-blink', note: '小事件5 慢慢閉眼' },
  ],
  breakStart: 'break-book-down',
  first: 'idle-main',
}

/**
 * During focus, how many idle clips play between two events (picked at random, inclusive).
 * With ~10 s clips: 1–1 ≈ an event every 20 s, 1–2 ≈ every 25 s, 0–1 ≈ every 15 s.
 */
export const IDLE_BETWEEN_EVENTS = { min: 1, max: 1 }

/** Crossfade between clips, in milliseconds. Keep in sync with `.clip` in styles.css. */
export const CROSSFADE_MS = 350

export const clipUrl = (name: string) => `${import.meta.env.BASE_URL}clips/${name}.mp4`

export const allClipNames = (c: ClipConfig = CLIPS) => [
  ...c.idle.map((x) => x.name),
  ...c.events.map((x) => x.name),
  c.breakStart,
]
