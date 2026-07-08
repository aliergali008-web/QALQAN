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
import { ShieldIcon, SparklesIcon } from './components/Icons'
import VoiceSettingsModal from './components/VoiceSettingsModal'
import CommandCenter from './components/CommandCenter'
import OnboardingScreen from './components/OnboardingScreen'

function AppShell() {
  const [tab, setTab] = useState<TabKey>('check')
  const [showOnboarding, setShowOnboarding] = useState(true)
  const [showVoiceSettings, setShowVoiceSettings] = useState(false)
  const [showCommandCenter, setShowCommandCenter] = useState(false)
  const t = useT()
  const { unseenCount, markSeen } = useEvents()

  const handleTabChange = (next: TabKey) => {
    setTab(next)
    if (next === 'family') markSeen()
  }

  const handleOnboardingContinue = () => {
    setTab('check')
    setShowOnboarding(false)
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center overflow-hidden p-4">
      <PhoneFrame>
        {showOnboarding ? (
          <OnboardingScreen onContinue={handleOnboardingContinue} />
        ) : (
          <>
            <header className="relative z-20 flex shrink-0 items-center justify-between px-5 pt-9 pb-3 text-white">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowVoiceSettings(true)}
                  className="glass-panel flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition hover:scale-105 hover:text-white active:scale-95"
                  aria-label="Open Voice Settings"
                >
                  <ShieldIcon className="h-5 w-5" />
                </button>
                <div className="leading-none">
                  <span className="block text-[19px] font-extrabold tracking-tight text-shadow-soft">
                    {t('app_name')}
                  </span>
                  <span className="mt-0.5 block text-[9px] font-bold tracking-[0.22em] text-white/45 uppercase">
                    Protection
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCommandCenter(true)}
                  className="glass-panel flex h-10 items-center gap-1.5 rounded-full px-3 text-[11px] font-extrabold text-white/86 uppercase transition hover:scale-105 hover:text-white active:scale-95"
                  aria-label="Open Command Center"
                >
                  <SparklesIcon className="h-4 w-4" />
                  Pro
                </button>
                <LangToggle />
              </div>
            </header>

            <main className="relative z-10 flex min-h-0 flex-1 flex-col">
              {tab === 'check' && <CheckPage />}
              {tab === 'audio' && <AudioPage />}
              {tab === 'call' && <CallPage />}
              {tab === 'family' && <FamilyPage />}
            </main>

            <TabBar tab={tab} onChange={handleTabChange} badge={unseenCount} />
            <VoiceSettingsModal open={showVoiceSettings} onClose={() => setShowVoiceSettings(false)} />
          </>
        )}
      </PhoneFrame>
      {!showOnboarding && (
        <CommandCenter open={showCommandCenter} onClose={() => setShowCommandCenter(false)} />
      )}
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
