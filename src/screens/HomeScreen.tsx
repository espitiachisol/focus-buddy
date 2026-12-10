import { DURATIONS } from '../config/durations'
import type { Stats } from '../lib/storage'

interface Props {
  visible: boolean
  stats: Stats
  message: string
  onPickDuration: (index: number) => void
  onStart: () => void
}

export function HomeScreen({ visible, stats, message, onPickDuration, onStart }: Props) {
  return (
    <section className={`screen floor home${visible ? ' on' : ''}`} aria-label="Start" aria-hidden={!visible}>
      <p className="toast" aria-live="polite">
        {message}
      </p>
      <p className="meta">
        Today {stats.minutesToday} min focused · {stats.seeds} sunflower {stats.seeds === 1 ? 'seed' : 'seeds'}
      </p>
      <div className="durations" role="radiogroup" aria-label="Focus length">
        {DURATIONS.map((d, i) => (
          <button
            key={i}
            className="duration"
            role="radio"
            aria-checked={i === stats.durationIndex}
            onClick={() => onPickDuration(i)}
          >
            {d.tag && <small>{d.tag} </small>}
            {d.focus} min
          </button>
        ))}
      </div>
      <button className="start" onClick={onStart}>
        Start focusing
      </button>
    </section>
  )
}
