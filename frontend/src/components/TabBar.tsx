import { useT } from '../lib/i18n'
import type { StrKey } from '../lib/i18n'

export type TabKey = 'check' | 'audio' | 'call' | 'family'

interface TabDef {
  key: TabKey
  icon: string
  labelKey: StrKey
}

const TABS: TabDef[] = [
  { key: 'check', icon: '🛡️', labelKey: 'tab_check' },
  { key: 'audio', icon: '🎙️', labelKey: 'tab_audio' },
  { key: 'call', icon: '📞', labelKey: 'tab_call' },
  { key: 'family', icon: '👨‍👩‍👧', labelKey: 'tab_family' },
]

interface TabBarProps {
  tab: TabKey
  onChange: (tab: TabKey) => void
  badge?: number
}

export default function TabBar({ tab, onChange, badge }: TabBarProps) {
  const t = useT()

  return (
    <nav className="sticky bottom-0 z-10 flex shrink-0 items-stretch gap-1 border-t border-black/10 bg-white px-2 py-2">
      {TABS.map((def) => {
        const active = def.key === tab
        return (
          <button
            key={def.key}
            type="button"
            onClick={() => onChange(def.key)}
            className={[
              'relative flex min-h-[64px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-sm font-medium transition-colors active:scale-[0.98]',
              active ? 'bg-[#0F2A5F] text-white' : 'text-[#0F2A5F]/70',
            ].join(' ')}
          >
            <span className="text-2xl leading-none" aria-hidden="true">
              {def.icon}
            </span>
            <span>{t(def.labelKey)}</span>
            {def.key === 'family' && badge !== undefined && badge > 0 && (
              // aria-hidden: without it the count glues onto the tab's
              // accessible name ("Отбасы 5"), confusing screen readers and
              // breaking exact-name matching in tests.
              <span
                aria-hidden="true"
                className="absolute top-1 right-4 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D7263D] px-1 text-xs font-bold text-white"
              >
                {badge}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
