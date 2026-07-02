const STORAGE_KEY = 'qalqan_demo'

export function isDemoMode(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function setDemoMode(on: boolean): void {
  try {
    if (on) {
      localStorage.setItem(STORAGE_KEY, '1')
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // localStorage unavailable (e.g. private mode) — silently ignore
  }
}

/**
 * Installs a window-level Ctrl+Shift+D hotkey that toggles demo mode.
 * Returns a cleanup function to remove the listener.
 * No visual indicator is rendered anywhere — this is intentionally invisible.
 */
export function installDemoHotkey(cb: (on: boolean) => void): () => void {
  const handler = (e: KeyboardEvent) => {
    if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
      e.preventDefault()
      const next = !isDemoMode()
      setDemoMode(next)
      console.log('qalqan mode:', next ? 'demo' : 'live')
      cb(next)
    }
  }
  window.addEventListener('keydown', handler)
  return () => window.removeEventListener('keydown', handler)
}
