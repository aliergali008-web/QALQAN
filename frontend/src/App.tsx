import { useState } from 'react'
import { AppProvider } from './context/AppContext'
import { useT } from './lib/i18n'
import { useEvents } from './lib/useEvents'
import PhoneFrame from './components/PhoneFrame'
import TabBar from './components/TabBar'
import type { TabKey } from './components/TabBar'
import LangToggle from './components/LangToggle'
import CheckPage from './pages/CheckPage'
import AudioPage from './pages/AudioPage'
import CallPage from './pages/CallPage'
import FamilyPage from './pages/FamilyPage'

function AppShell() {
  const [tab, setTab] = useState<TabKey>('check')
  const t = useT()
  const { unseenCount, markSeen } = useEvents()

  const handleTabChange = (next: TabKey) => {
    setTab(next)
    if (next === 'family') markSeen()
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#0F2A5F] p-4">
      <PhoneFrame>
        <header className="sticky top-0 z-10 flex shrink-0 items-center justify-between bg-[#0F2A5F] px-5 pt-8 pb-3 text-white">
          <div className="flex items-center gap-2">
            <span className="text-2xl" aria-hidden="true">
              🛡️
            </span>
            <span className="text-xl font-extrabold tracking-wide">{t('app_name')}</span>
          </div>
          <LangToggle />
        </header>

        <main className="flex min-h-0 flex-1 flex-col bg-[#F5F7FA]">
          {tab === 'check' && <CheckPage />}
          {tab === 'audio' && <AudioPage />}
          {tab === 'call' && <CallPage />}
          {tab === 'family' && <FamilyPage />}
        </main>

        <TabBar tab={tab} onChange={handleTabChange} badge={unseenCount} />
      </PhoneFrame>
    </div>
  )
}

function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}

export default App
