import { useT } from '../lib/i18n'
import type { StrKey } from '../lib/i18n'
import { MicIcon, PhoneIcon, ShieldIcon, UsersIcon } from './Icons'

export type TabKey = 'check' | 'audio' | 'call' | 'family'

interface TabDef {
  key: TabKey
  icon: typeof ShieldIcon
  labelKey: StrKey
}

const TABS: TabDef[] = [
  { key: 'check', icon: ShieldIcon, labelKey: 'tab_check' },
  { key: 'audio', icon: MicIcon, labelKey: 'tab_audio' },
  { key: 'call', icon: PhoneIcon, labelKey: 'tab_call' },
  { key: 'family', icon: UsersIcon, labelKey: 'tab_family' },
]

interface TabBarProps {
  tab: TabKey
  onChange: (tab: TabKey) => void
  badge?: number
}

export default function TabBar({ tab, onChange, badge }: TabBarProps) {
  const t = useT()

  return (
    <nav className="glass-dock sticky bottom-3 z-20 mx-5 mb-2 flex h-[76px] shrink-0 items-center justify-around gap-1 rounded-[2.25rem] px-3">
      {TABS.map((def) => {
        const active = def.key === tab
        const Icon = def.icon
        return (
          <button
            key={def.key}
            type="button"
            onClick={() => onChange(def.key)}
            className={[
              'relative flex min-h-[58px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-bold transition-all active:scale-[0.96]',
              active
                ? 'bg-white/20 text-white shadow-[inset_4px_4px_10px_rgba(0,0,0,0.12),inset_-4px_-4px_10px_rgba(255,255,255,0.1)]'
                : 'text-white/52',
            ].join(' ')}
          >
            <Icon className="h-5 w-5" />
            <span>{t(def.labelKey)}</span>
            {def.key === 'family' && badge !== undefined && badge > 0 && (
              // aria-hidden: without it the count glues onto the tab's
              // accessible name ("Отбасы 5"), confusing screen readers and
              // breaking exact-name matching in tests.
              <span
                aria-hidden="true"
                className="absolute top-0 right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--qalqan-red)] px-1 text-xs font-bold text-white shadow-[0_0_16px_rgba(255,81,106,0.55)]"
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
