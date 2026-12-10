let ctx: AudioContext | null = null

/** Must be called from a user gesture (e.g. the Start button) so browsers allow audio later. */
export function unlockAudio() {
  try {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!ctx && C) ctx = new C()
    else if (ctx?.state === 'suspended') void ctx.resume()
  } catch {
    ctx = null
  }
}

/** A soft two-note chime. */
export function chime() {
  if (!ctx) return
  try {
    ;[659.3, 880].forEach((freq, i) => {
      const o = ctx!.createOscillator()
      const g = ctx!.createGain()
      const t = ctx!.currentTime + i * 0.3
      o.type = 'sine'
      o.frequency.value = freq
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.14, t + 0.04)
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.5)
      o.connect(g).connect(ctx!.destination)
      o.start(t)
      o.stop(t + 1.6)
    })
  } catch {
    /* ignore */
  }
}
