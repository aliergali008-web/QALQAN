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
import OnboardingScreen, { PhoneStatusBar, ProgressIndicator } from './components/OnboardingScreen'

function AppShell() {
  const [tab, setTab] = useState<TabKey>('check')
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      return localStorage.getItem('qalqan_onboarded') !== '1' && localStorage.getItem('qalqan_demo') !== '1'
    } catch {
      return true
    }
  })
  const [showVoiceSettings, setShowVoiceSettings] = useState(false)
  const [showCommandCenter, setShowCommandCenter] = useState(false)
  const t = useT()
  const { unseenCount, markSeen } = useEvents()

  const handleTabChange = (next: TabKey) => {
    setTab(next)
    if (next === 'family') markSeen()
  }

  const handleOnboardingContinue = () => {
    try {
      localStorage.setItem('qalqan_onboarded', '1')
    } catch {
      // Storage can be unavailable in hardened/private browser contexts.
    }
    setTab('check')
    setShowOnboarding(false)
  }

  return (
    <div className="qalqan-app-stage flex min-h-screen w-full items-center justify-center overflow-hidden p-4">
      <PhoneFrame>
        {showOnboarding ? (
          <OnboardingScreen onContinue={handleOnboardingContinue} />
        ) : (
          <>
            <div className="scan-top-chrome">
              <PhoneStatusBar />
              <ProgressIndicator />
            </div>
            <header className="scan-app-header">
              <div className="scan-brand-lockup">
                <button
                  type="button"
                  onClick={() => setShowVoiceSettings(true)}
                  className="scan-brand-mark"
                  aria-label="Open Voice Settings"
                >
                  <ShieldIcon className="h-5 w-5" />
                </button>
                <div className="scan-brand-copy">
                  <span>
                    {t('app_name')}
                  </span>
                  <small>
                    Protection
                  </small>
                </div>
              </div>
              <div className="scan-header-actions">
                <button
                  type="button"
                  onClick={() => setShowCommandCenter(true)}
                  className="scan-pro-button"
                  aria-label="Open Command Center"
                >
                  <SparklesIcon className="h-4 w-4" />
                  Pro
                </button>
                <LangToggle />
              </div>
            </header>

            <main key={tab} className="relative z-10 flex min-h-0 flex-1 flex-col">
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
