export function enterFullscreen() {
  try {
    void document.documentElement.requestFullscreen?.().catch(() => {})
  } catch {
    /* not allowed here */
  }
}

export function exitFullscreen() {
  try {
    if (document.fullscreenElement) void document.exitFullscreen()
  } catch {
    /* ignore */
  }
}
