import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import { useT } from '../lib/i18n'
import type { StrKey } from '../lib/i18n'
import { apiGet } from '../lib/api'
import { useEvents } from '../lib/useEvents'
import type { FamilyMember } from '../lib/types'

const SCAM_TYPE_KEYS: Record<string, StrKey> = {
  fake_bank_security: 'scam_type_fake_bank_security',
  sim_reissue: 'scam_type_sim_reissue',
  otp_phishing: 'scam_type_otp_phishing',
  fake_authority: 'scam_type_fake_authority',
  fake_courier: 'scam_type_fake_courier',
  kaspi_payout: 'scam_type_kaspi_payout',
  relative_trouble: 'scam_type_relative_trouble',
  investment_pyramid: 'scam_type_investment_pyramid',
  other_scam: 'scam_type_other_scam',
  none: 'scam_type_none',
}

function formatMoney(amountKzt: number): string {
  const grouped = Math.round(amountKzt)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return `${grouped} ₸`
}

function formatTime(createdAtUtc: string): string {
  // created_at is "YYYY-MM-DD HH:MM:SS" (UTC) — showing HH:MM as-is is fine for MVP.
  return createdAtUtc.slice(11, 16)
}

export default function FamilyPage() {
  const t = useT()
  const { lang } = useApp()
  const { events, stats } = useEvents()
  const [members, setMembers] = useState<FamilyMember[]>([])

  useEffect(() => {
    let cancelled = false
    apiGet<FamilyMember[]>('/api/family/members')
      .then((res) => {
        if (!cancelled) setMembers(res)
      })
      .catch(() => {
        // silently ignore — family chips are non-critical to the feed
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 py-6">
      <h1 className="text-2xl font-extrabold text-[#0F2A5F]">{t('page_family_title')}</h1>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-[#0F2A5F]/60">
            {t('family_stats_blocked_label')}
          </p>
          <p className="mt-1 text-3xl font-extrabold text-[#0F2A5F]">
            {stats?.attempts_blocked ?? 0}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-[#0F2A5F]/60">
            {t('family_stats_money_label')}
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#0F2A5F]">
            {formatMoney(stats?.money_at_risk_kzt ?? 0)}
          </p>
          <p className="text-xs text-[#0F2A5F]/50">({t('family_stats_estimate')})</p>
        </div>
      </div>

      {members.length > 0 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex min-w-[120px] shrink-0 flex-col items-center gap-1 rounded-2xl bg-white px-4 py-3 text-center shadow-sm"
            >
              <span className="text-3xl" aria-hidden="true">
                {m.avatar_emoji}
              </span>
              <span className="text-base font-bold text-[#0F2A5F]">
                {lang === 'kk' ? m.name_kk : m.name_ru}
              </span>
              {m.role === 'protected' && (
                <span className="rounded-full bg-[#1E8E5A]/10 px-2 py-0.5 text-xs font-bold text-[#1E8E5A]">
                  {t('family_member_protected_label')}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3">
        {events.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 py-10 text-center">
            <span className="text-5xl" aria-hidden="true">
              🛡️
            </span>
            <p className="text-xl font-bold text-[#0F2A5F]/50">{t('family_feed_empty_title')}</p>
          </div>
        ) : (
          events.map((ev) => {
            const isScam = ev.verdict === 'scam'
            const borderColor = isScam ? '#D7263D' : '#E8A13D'
            const scamTypeKey = SCAM_TYPE_KEYS[ev.scam_type] ?? 'scam_type_other_scam'
            return (
              <div
                key={ev.id}
                className="rounded-2xl bg-white p-4 shadow-sm"
                style={{ borderLeft: `4px solid ${borderColor}` }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl" aria-hidden="true">
                      {isScam ? '🚨' : '⚠️'}
                    </span>
                    <span className="text-base font-bold text-[#0F2A5F]">{t(scamTypeKey)}</span>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-[#0F2A5F]/50">
                    {formatTime(ev.created_at)}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-base text-[#0F2A5F]/80">{ev.snippet}</p>
                <p className="mt-2 text-sm font-bold text-[#0F2A5F]/60">
                  {formatMoney(ev.money_at_risk_kzt)}
                </p>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
