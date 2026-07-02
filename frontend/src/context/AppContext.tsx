import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Lang } from '../lib/i18n'
import { isDemoMode, installDemoHotkey, setDemoMode as persistDemoMode } from '../lib/demoMode'

const LANG_STORAGE_KEY = 'qalqan_lang'

function readStoredLang(): Lang {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY)
    if (raw === 'kk' || raw === 'ru') return raw
  } catch {
    // ignore
  }
  return 'kk'
}

export interface AppContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  demoMode: boolean
  setDemoMode: (on: boolean) => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => readStoredLang())
  const [demoMode, setDemoModeState] = useState<boolean>(() => isDemoMode())

  const setLang = (next: Lang) => {
    setLangState(next)
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next)
    } catch {
      // ignore
    }
  }

  const setDemoModeValue = (on: boolean) => {
    persistDemoMode(on)
    setDemoModeState(on)
  }

  useEffect(() => {
    const uninstall = installDemoHotkey((on) => {
      setDemoModeState(on)
    })
    return uninstall
  }, [])

  const value = useMemo<AppContextValue>(
    () => ({ lang, setLang, demoMode, setDemoMode: setDemoModeValue }),
    [lang, demoMode],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within an AppProvider')
  return ctx
}
