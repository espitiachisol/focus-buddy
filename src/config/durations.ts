export interface DurationPreset {
  /** Focus length in minutes. */
  focus: number
  /** Break length in minutes. */
  rest: number
  /** Small label in front of the minutes, e.g. "Try". */
  tag?: string
}

export const DURATIONS: DurationPreset[] = [
  { focus: 25, rest: 5 },
  { focus: 50, rest: 10 },
  { focus: 15, rest: 3 },
  { focus: 1, rest: 1, tag: 'Try' },
]
