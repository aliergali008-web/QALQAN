import { useMemo, useState } from 'react'
import type { CSSProperties, FormEvent, ReactNode } from 'react'
import {
  BellIcon,
  BookmarkIcon,
  BookIcon,
  BuildingIcon,
  ChartIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  EditIcon,
  FileIcon,
  HeartIcon,
  MapIcon,
  MicIcon,
  PhoneIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  ShareIcon,
  ShieldIcon,
  SparklesIcon,
  TrashIcon,
  UsersIcon,
  XIcon,
} from './Icons'
import {
  cityRisks,
  enterpriseAttackMethods,
  enterpriseDailyThreats,
  enterpriseIncidents,
  enterpriseRegions,
  enterpriseSectors,
  initialCommunityReports,
  initialFamilyMembers,
  libraryArticles,
  nationalCategoryTrends,
  nationalScamTimeline,
  notifications as seedNotifications,
  scamPatterns,
  timelineSteps,
} from '../data/commandCenterData'
import type {
  CityRisk,
  CommandFamilyMember,
  CommunityReport,
  EnterpriseIncident,
  EnterpriseSectorId,
  EnterpriseSeverity,
  LibraryArticle,
  ModerationStatus,
  NationalCategoryTrend,
  NationalTimelineItem,
} from '../data/commandCenterData'

type ModuleId =
  | 'overview'
  | 'family'
  | 'ai'
  | 'timeline'
  | 'intel'
  | 'community'
  | 'library'
  | 'enterprise'
  | 'admin'
  | 'notifications'
  | 'analytics'

interface CommandCenterProps {
  open: boolean
  onClose: () => void
}

interface FamilyDraft {
  name: string
  relationship: string
  language: string
  emergencyPhone: string
  aiProtection: boolean
}

interface ReportDraft {
  category: string
  value: string
  description: string
  location: string
}

const MODULES: Array<{
  id: ModuleId
  label: string
  icon: typeof ShieldIcon
}> = [
  { id: 'overview', label: 'Overview', icon: SparklesIcon },
  { id: 'family', label: 'Family', icon: UsersIcon },
  { id: 'ai', label: 'AI Result', icon: ShieldIcon },
  { id: 'timeline', label: 'Timeline', icon: ClockIcon },
  { id: 'intel', label: 'Kazakhstan Intel', icon: MapIcon },
  { id: 'community', label: 'Community', icon: HeartIcon },
  { id: 'library', label: 'Library', icon: BookIcon },
  { id: 'enterprise', label: 'Enterprise', icon: BuildingIcon },
  { id: 'admin', label: 'Admin', icon: SettingsIcon },
  { id: 'notifications', label: 'Notifications', icon: BellIcon },
  { id: 'analytics', label: 'Analytics', icon: ChartIcon },
]

const emptyFamilyDraft: FamilyDraft = {
  name: '',
  relationship: 'Grandmother',
  language: 'Kazakh',
  emergencyPhone: '',
  aiProtection: true,
}

const emptyReportDraft: ReportDraft = {
  category: 'Phone number',
  value: '',
  description: '',
  location: 'Almaty',
}

function initialsFromName(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'FM'
}

function SectionHeader({
  title,
  eyebrow,
  children,
}: {
  title: string
  eyebrow: string
  children?: ReactNode
}) {
  return (
    <div className="command-section-header">
      <div>
        <p className="command-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  )
}

function MetricCard({
  label,
  value,
  detail,
  tone = 'blue',
}: {
  label: string
  value: string
  detail: string
  tone?: 'blue' | 'purple' | 'green' | 'red'
}) {
  return (
    <div className={`command-metric command-metric-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  )
}

function CommandButton({
  children,
  onClick,
  variant = 'primary',
  type = 'button',
}: {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost' | 'danger'
  type?: 'button' | 'submit'
}) {
  return (
    <button type={type} onClick={onClick} className={`command-button command-button-${variant}`}>
      {children}
    </button>
  )
}

function RiskGauge({ value, label }: { value: number; label: string }) {
  const degrees = Math.max(0, Math.min(100, value)) * 3.6
  return (
    <div
      className="command-gauge"
      style={{
        background: `conic-gradient(from 180deg, #ff516a 0deg, #8f6dff ${degrees}deg, rgba(255,255,255,0.1) ${degrees}deg)`,
      }}
    >
      <div>
        <strong>{value}%</strong>
        <span>{label}</span>
      </div>
    </div>
  )
}

function MiniBars({ values }: { values: number[] }) {
  return (
    <div className="command-mini-bars" aria-hidden="true">
      {values.map((value, index) => (
        <span key={`${value}-${index}`} style={{ height: `${value}%` }} />
      ))}
    </div>
  )
}

function OverviewModule({ setActive }: { setActive: (module: ModuleId) => void }) {
  return (
    <div className="command-module-grid">
      <section className="command-hero command-card">
        <div className="command-hero-copy">
          <h1>Protect Your Family Before It's Too Late.</h1>
          <p>
            Qalqan combines live call screening, family alerts, community intelligence,
            and enterprise-grade analytics in one premium protection layer.
          </p>
          <div className="command-hero-actions">
            <CommandButton onClick={() => setActive('family')}>Open family protection</CommandButton>
            <CommandButton variant="ghost" onClick={() => setActive('ai')}>View AI explanation</CommandButton>
          </div>
        </div>
        <div className="command-demo-orbit" aria-hidden="true">
          <span className="orbit-ring orbit-ring-one" />
          <span className="orbit-ring orbit-ring-two" />
          <span className="orbit-core">
            <ShieldIcon className="h-10 w-10" />
          </span>
          <span className="orbit-chip orbit-chip-one">AI Call Guard</span>
          <span className="orbit-chip orbit-chip-two">Family Alert</span>
          <span className="orbit-chip orbit-chip-three">Report Ready</span>
        </div>
      </section>

      <div className="command-metrics-grid">
        <MetricCard label="Threats blocked" value="2,418" detail="+24% this month" tone="green" />
        <MetricCard label="Money protected" value="147M KZT" detail="family + community" tone="purple" />
        <MetricCard label="Detection confidence" value="96.4%" detail="demo model score" tone="blue" />
        <MetricCard label="Response time" value="0.8s" detail="median alert latency" tone="red" />
      </div>

      <section className="command-card command-span-2">
        <SectionHeader title="How Qalqan Works" eyebrow="Live protection flow" />
        <div className="command-how-grid">
          {['Listen', 'Analyze', 'Warn', 'Alert family', 'Report'].map((step, index) => (
            <div key={step} className="command-step-card">
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{step}</strong>
              <p>Premium, explainable protection that keeps the user in control.</p>
            </div>
          ))}
        </div>
      </section>

      <section className="command-card">
        <SectionHeader title="Trusted By" eyebrow="Partners" />
        <div className="command-partners">
          {['Banks', 'Telecoms', 'Agencies', 'Insurers'].map((partner) => (
            <span key={partner}>{partner}</span>
          ))}
        </div>
      </section>

      <section className="command-card">
        <SectionHeader title="FAQ" eyebrow="Series A polish" />
        <div className="command-faq">
          <details open>
            <summary>Does this replace the current app?</summary>
            <p>No. It extends the current Qalqan flows with product surfaces for scale.</p>
          </details>
          <details>
            <summary>Can this use real data later?</summary>
            <p>Yes. The UI is typed around module data contracts and placeholder records.</p>
          </details>
        </div>
      </section>

      <section className="command-card command-span-2">
        <SectionHeader title="Customer Signal" eyebrow="Testimonials" />
        <div className="command-testimonials">
          <blockquote>
            "The family alert got us on the phone before the scammer could ask for the code."
          </blockquote>
          <blockquote>
            "The explanation view makes risk obvious without making seniors feel blamed."
          </blockquote>
        </div>
      </section>
    </div>
  )
}

function FamilyModule() {
  const [members, setMembers] = useState<CommandFamilyMember[]>(initialFamilyMembers)
  const [selectedId, setSelectedId] = useState(initialFamilyMembers[0]?.id ?? 0)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [draft, setDraft] = useState<FamilyDraft>(emptyFamilyDraft)
  const [alertAction, setAlertAction] = useState('Ready to respond')

  const selected = members.find((member) => member.id === selectedId) ?? members[0]

  const startEdit = (member: CommandFamilyMember) => {
    setEditingId(member.id)
    setDraft({
      name: member.name,
      relationship: member.relationship,
      language: member.language,
      emergencyPhone: member.emergencyPhone,
      aiProtection: member.aiProtection,
    })
  }

  const submitFamily = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.name.trim()) return
    if (editingId === null) {
      const next: CommandFamilyMember = {
        id: Date.now(),
        name: draft.name.trim(),
        initials: initialsFromName(draft.name),
        relationship: draft.relationship,
        language: draft.language,
        emergencyPhone: draft.emergencyPhone || '+7 700 000 0000',
        aiProtection: draft.aiProtection,
        protectionStatus: draft.aiProtection ? 'Protected' : 'Paused',
        riskLevel: draft.aiProtection ? 34 : 0,
        lastAnalysis: 'Just now',
        blockedScams: 0,
      }
      setMembers((current) => [next, ...current])
      setSelectedId(next.id)
    } else {
      setMembers((current) =>
        current.map((member) =>
          member.id === editingId
            ? {
                ...member,
                name: draft.name.trim(),
                initials: initialsFromName(draft.name),
                relationship: draft.relationship,
                language: draft.language,
                emergencyPhone: draft.emergencyPhone,
                aiProtection: draft.aiProtection,
                protectionStatus: draft.aiProtection ? 'Protected' : 'Paused',
              }
            : member,
        ),
      )
    }
    setDraft(emptyFamilyDraft)
    setEditingId(null)
  }

  const removeMember = (id: number) => {
    setMembers((current) => {
      const next = current.filter((member) => member.id !== id)
      setSelectedId(next[0]?.id ?? 0)
      return next
    })
  }

  return (
    <div className="command-module-grid">
      <section className="command-card command-span-2">
        <SectionHeader title="Family Protection" eyebrow="Complete guardian dashboard">
          <CommandButton
            variant="ghost"
            onClick={() => {
              setEditingId(null)
              setDraft(emptyFamilyDraft)
            }}
          >
            <PlusIcon className="h-4 w-4" />
            Add family member
          </CommandButton>
        </SectionHeader>

        <div className="command-family-grid">
          {members.map((member) => (
            <button
              key={member.id}
              type="button"
              onClick={() => setSelectedId(member.id)}
              className={[
                'command-family-card',
                member.id === selectedId ? 'command-family-card-active' : '',
              ].join(' ')}
            >
              <span className="command-avatar">{member.initials}</span>
              <span className="command-family-main">
                <strong>{member.name}</strong>
                <small>{member.relationship} - {member.language}</small>
              </span>
              <span className={`command-status-pill status-${member.protectionStatus.toLowerCase()}`}>
                {member.protectionStatus}
              </span>
              <span className="command-risk-line">
                <span style={{ width: `${member.riskLevel}%` }} />
              </span>
            </button>
          ))}
        </div>
      </section>

      {selected && (
        <section className="command-card">
          <SectionHeader title={selected.name} eyebrow="Member profile" />
          <div className="command-profile">
            <span className="command-profile-avatar">{selected.initials}</span>
            <RiskGauge value={selected.riskLevel} label="Risk" />
          </div>
          <div className="command-detail-list">
            <span><strong>Relationship</strong>{selected.relationship}</span>
            <span><strong>Protection Status</strong>{selected.protectionStatus}</span>
            <span><strong>Last Analysis</strong>{selected.lastAnalysis}</span>
            <span><strong>Blocked Scams</strong>{selected.blockedScams}</span>
            <span><strong>Emergency Contact</strong>{selected.emergencyPhone}</span>
          </div>
          <div className="command-action-row">
            <CommandButton variant="ghost" onClick={() => startEdit(selected)}>
              <EditIcon className="h-4 w-4" />
              Edit
            </CommandButton>
            <CommandButton variant="danger" onClick={() => removeMember(selected.id)}>
              <TrashIcon className="h-4 w-4" />
              Remove
            </CommandButton>
          </div>
        </section>
      )}

      <section className="command-card command-alert-card">
        <SectionHeader title="Grandma may be talking to a scammer" eyebrow="Real-time family alert" />
        <p>
          Qalqan detected a fake bank security call with OTP pressure and a request to move funds.
        </p>
        <div className="command-action-row">
          <CommandButton onClick={() => setAlertAction('Calling guardian now')}>
            <PhoneIcon className="h-4 w-4" />
            Call
          </CommandButton>
          <CommandButton variant="ghost" onClick={() => setAlertAction('Warning sent')}>
            Send Warning
          </CommandButton>
          <CommandButton variant="ghost" onClick={() => setAlertAction('Opening details')}>
            View Details
          </CommandButton>
        </div>
        <span className="command-live-note">{alertAction}</span>
      </section>

      <section className="command-card">
        <SectionHeader title={editingId === null ? 'Add member' : 'Edit member'} eyebrow="Guardian controls" />
        <form className="command-form" onSubmit={submitFamily}>
          <input
            value={draft.name}
            onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
            placeholder="Name"
          />
          <select
            value={draft.relationship}
            onChange={(event) => setDraft((current) => ({ ...current, relationship: event.target.value }))}
          >
            {['Grandmother', 'Grandfather', 'Mother', 'Father', 'Child', 'Guardian'].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <select
            value={draft.language}
            onChange={(event) => setDraft((current) => ({ ...current, language: event.target.value }))}
          >
            {['Kazakh', 'Russian', 'English'].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <input
            value={draft.emergencyPhone}
            onChange={(event) => setDraft((current) => ({ ...current, emergencyPhone: event.target.value }))}
            placeholder="Emergency phone"
          />
          <button
            type="button"
            className="command-toggle-row"
            onClick={() => setDraft((current) => ({ ...current, aiProtection: !current.aiProtection }))}
            aria-pressed={draft.aiProtection}
          >
            <span>Enable AI protection</span>
            <span className={['voice-toggle', draft.aiProtection ? 'voice-toggle-on' : ''].join(' ')}>
              <span />
            </span>
          </button>
          <CommandButton type="submit">
            {editingId === null ? 'Add protected member' : 'Save member'}
          </CommandButton>
        </form>
      </section>
    </div>
  )
}

function AiExplanationModule() {
  const [openPattern, setOpenPattern] = useState(scamPatterns[0]?.id ?? '')

  return (
    <div className="command-module-grid">
      <section className="command-card">
        <SectionHeader title="AI Explanation" eyebrow="Improved result model" />
        <RiskGauge value={94} label="Overall Risk" />
        <div className="command-detail-list">
          <span><strong>Confidence</strong>94%</span>
          <span><strong>Detected Scam Type</strong>Fake bank security</span>
          <span><strong>AI Summary</strong>Caller creates urgency, requests OTP, and impersonates Kaspi support.</span>
        </div>
      </section>
      <section className="command-card command-span-2">
        <SectionHeader title="Detected Patterns" eyebrow="Expandable explanations" />
        <div className="command-pattern-grid">
          {scamPatterns.map((pattern) => {
            const open = pattern.id === openPattern
            return (
              <button
                key={pattern.id}
                type="button"
                onClick={() => setOpenPattern(open ? '' : pattern.id)}
                className={['command-pattern-card', open ? 'command-pattern-card-open' : ''].join(' ')}
              >
                <span>
                  <strong>{pattern.label}</strong>
                  <small>{pattern.severity}</small>
                </span>
                <ChevronDownIcon className="h-4 w-4" />
                {open && <p>{pattern.description}</p>}
              </button>
            )
          })}
        </div>
      </section>
      <section className="command-card command-span-2">
        <SectionHeader title="Examples" eyebrow="Human-readable proof" />
        <div className="command-example-grid">
          {['Read me the SMS code', 'Your SIM expires today', 'This is a police investigation', 'Move money to a safe account'].map((example) => (
            <span key={example}>{example}</span>
          ))}
        </div>
      </section>
    </div>
  )
}

function TimelineModule() {
  return (
    <section className="command-card command-full-height">
      <SectionHeader title="Scam Timeline" eyebrow="End-to-end incident chain" />
      <div className="command-timeline">
        {timelineSteps.map((step, index) => (
          <div key={step.label} className={`command-timeline-step timeline-${step.status}`}>
            <span className="command-timeline-dot">{index + 1}</span>
            <div>
              <strong>{step.label}</strong>
              <p>{step.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function NationalHeatmap({
  cities,
  selectedCity,
  onSelect,
}: {
  cities: CityRisk[]
  selectedCity: string
  onSelect: (city: string) => void
}) {
  return (
    <div className="command-kz-map intel-national-map" aria-label="Interactive Kazakhstan scam heatmap">
      <div className="intel-map-grid" aria-hidden="true" />
      {cities.map((city) => {
        const active = selectedCity === city.city
        return (
          <button
            key={city.city}
            type="button"
            className={`intel-city-dot ${active ? 'active' : ''} severity-${city.severity.toLowerCase()}`}
            style={
              {
                left: `${city.x}%`,
                top: `${city.y}%`,
                '--risk': city.risk,
              } as CSSProperties
            }
            onClick={() => onSelect(city.city)}
            aria-pressed={active}
          >
            <span>{city.city}</span>
            <strong>{city.risk}</strong>
          </button>
        )
      })}
    </div>
  )
}

function NationalCategoryTrends({
  categories,
  selectedId,
  onSelect,
}: {
  categories: NationalCategoryTrend[]
  selectedId: string
  onSelect: (id: string) => void
}) {
  return (
    <div className="intel-category-list">
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className={selectedId === category.id ? 'active' : ''}
          onClick={() => onSelect(category.id)}
        >
          <span>
            <strong>{category.label}</strong>
            <small>{category.description}</small>
          </span>
          <i style={{ '--category-color': category.color, width: `${category.value * 2}%` } as CSSProperties} />
          <em>{category.value}% {category.delta}</em>
        </button>
      ))}
    </div>
  )
}

function NationalActivityTimeline({ items }: { items: NationalTimelineItem[] }) {
  return (
    <div className="intel-activity-timeline">
      {items.map((item) => (
        <article key={item.id} className={`intel-activity-item severity-${item.severity.toLowerCase()}`}>
          <span className="intel-activity-time">{item.time}</span>
          <div>
            <strong>{item.title}</strong>
            <small>{item.city} - {item.category} - {item.source}</small>
            <p>{item.description}</p>
          </div>
        </article>
      ))}
    </div>
  )
}

function IntelligenceModule() {
  const [selectedCityName, setSelectedCityName] = useState(cityRisks[0]?.city ?? '')
  const [selectedCategoryId, setSelectedCategoryId] = useState(nationalCategoryTrends[0]?.id ?? '')
  const selectedCity = cityRisks.find((city) => city.city === selectedCityName) ?? cityRisks[0]
  const selectedCategory =
    nationalCategoryTrends.find((category) => category.id === selectedCategoryId) ?? nationalCategoryTrends[0]
  const totalCases = cityRisks.reduce((sum, city) => sum + city.cases, 0)
  const totalBlocked = cityRisks.reduce((sum, city) => sum + city.blocked, 0)
  const exposure = cityRisks.reduce((sum, city) => sum + city.lossKzt, 0)

  return (
    <div className="intel-dashboard">
      <section className="command-card intel-hero-panel">
        <SectionHeader title="National Scam Intelligence Center" eyebrow="Kazakhstan live intelligence">
          <span className="intel-live-pill">Simulated live alerts</span>
        </SectionHeader>
        <div className="command-metrics-grid intel-metrics">
          <MetricCard label="National cases" value={formatEnterpriseNumber(totalCases)} detail="placeholder data" tone="red" />
          <MetricCard label="Blocked attempts" value={formatEnterpriseNumber(totalBlocked)} detail="AI + community" tone="green" />
          <MetricCard label="Cities tracked" value={`${cityRisks.length}`} detail="city-level stats" tone="blue" />
          <MetricCard label="Exposure watched" value={formatEnterpriseMoney(exposure)} detail="estimated" tone="purple" />
        </div>
      </section>

      <section className="command-card intel-map-panel">
        <SectionHeader title="Kazakhstan Heatmap" eyebrow="Tap a city for risk detail" />
        <div className="intel-map-layout">
          <NationalHeatmap cities={cityRisks} selectedCity={selectedCity.city} onSelect={setSelectedCityName} />
          <aside className="intel-city-panel">
            <span className={`command-status-pill severity-${selectedCity.severity.toLowerCase()}`}>
              {selectedCity.severity}
            </span>
            <h3>{selectedCity.city}</h3>
            <p>{selectedCity.region}</p>
            <div className="command-detail-list">
              <span><strong>Risk score</strong>{selectedCity.risk}%</span>
              <span><strong>Cases</strong>{formatEnterpriseNumber(selectedCity.cases)} {selectedCity.trend}</span>
              <span><strong>Blocked</strong>{formatEnterpriseNumber(selectedCity.blocked)}</span>
              <span><strong>Primary scam</strong>{selectedCity.topScam}</span>
              <span><strong>Velocity</strong>{selectedCity.velocity}</span>
              <span><strong>Exposure</strong>{formatEnterpriseMoney(selectedCity.lossKzt)}</span>
            </div>
          </aside>
        </div>
      </section>

      <section className="command-card intel-category-panel">
        <SectionHeader title="Trending Scam Categories" eyebrow="National category pressure" />
        <NationalCategoryTrends
          categories={nationalCategoryTrends}
          selectedId={selectedCategory.id}
          onSelect={setSelectedCategoryId}
        />
      </section>

      <section className="command-card intel-selected-category">
        <SectionHeader title="Selected Category" eyebrow="Analyst summary" />
        <div className="intel-category-summary">
          <span style={{ background: selectedCategory.color }} />
          <strong>{selectedCategory.label}</strong>
          <p>{selectedCategory.description}</p>
          <div>
            <small>Share of reports</small>
            <b>{selectedCategory.value}%</b>
          </div>
          <div>
            <small>Active cities</small>
            <b>{selectedCategory.activeCities}</b>
          </div>
        </div>
      </section>

      <section className="command-card intel-city-stats">
        <SectionHeader title="City-Level Statistics" eyebrow="Risk comparison" />
        <div className="intel-city-stat-list">
          {cityRisks.map((city) => (
            <button
              key={city.city}
              type="button"
              className={selectedCity.city === city.city ? 'active' : ''}
              onClick={() => setSelectedCityName(city.city)}
            >
              <span>
                <strong>{city.city}</strong>
                <small>{city.topScam}</small>
              </span>
              <i>
                <b style={{ width: `${city.risk}%` }} />
              </i>
              <em>{city.risk}%</em>
            </button>
          ))}
        </div>
      </section>

      <section className="command-card intel-timeline-panel">
        <SectionHeader title="Recent Scam Activity" eyebrow="Simulated real-time timeline" />
        <NationalActivityTimeline items={nationalScamTimeline} />
      </section>
    </div>
  )
}

type CommunityFilter = 'Trending' | 'Saved' | ModerationStatus

const COMMUNITY_CATEGORIES = ['Phone number', 'Voice recording', 'Website', 'SMS', 'Screenshot', 'Marketplace', 'Investment']
const COMMUNITY_LOCATIONS = ['Almaty', 'Astana', 'Shymkent', 'Karaganda', 'Aktobe', 'Atyrau']
const COMMUNITY_FILTERS: CommunityFilter[] = ['Trending', 'Pending', 'Verified', 'Needs Review', 'Rejected', 'Saved']

function moderationStatusClass(status: ModerationStatus): string {
  return `status-${status.toLowerCase().replace(/\s+/g, '-')}`
}

function communityFeedScore(report: CommunityReport): number {
  return report.trendScore + report.confirmations * 1.4 + report.likes * 0.35 - report.disputes * 5
}

function inferCommunityRisk(category: string, description: string): number {
  const lower = `${category} ${description}`.toLowerCase()
  const baseByCategory: Record<string, number> = {
    'Phone number': 78,
    'Voice recording': 82,
    Website: 76,
    SMS: 70,
    Screenshot: 64,
    Marketplace: 66,
    Investment: 74,
  }
  const signalWords = ['otp', 'code', 'kaspi', 'bank', 'police', 'identity', 'withdraw', 'guaranteed', 'sim']
  const boost = signalWords.filter((word) => lower.includes(word)).length * 5
  return Math.min(96, (baseByCategory[category] ?? 68) + boost)
}

function tagsFromDraft(category: string, description: string): string[] {
  const lower = description.toLowerCase()
  const tags = new Set<string>([category])
  if (lower.includes('code') || lower.includes('otp')) tags.add('Code request')
  if (lower.includes('bank') || lower.includes('kaspi')) tags.add('Bank impersonation')
  if (lower.includes('police')) tags.add('Fake authority')
  if (lower.includes('sim')) tags.add('SIM renewal')
  if (lower.includes('link') || lower.includes('url')) tags.add('Suspicious link')
  if (lower.includes('guaranteed') || lower.includes('withdraw')) tags.add('Investment pressure')
  return Array.from(tags).slice(0, 4)
}

function categoryIcon(category: string): typeof ShieldIcon {
  if (category === 'Phone number') return PhoneIcon
  if (category === 'Voice recording') return MicIcon
  if (category === 'SMS') return BellIcon
  if (category === 'Website' || category === 'Screenshot') return FileIcon
  return ShieldIcon
}

function CommunityStatusPill({ status }: { status: ModerationStatus }) {
  return <span className={`command-status-pill ${moderationStatusClass(status)}`}>{status}</span>
}

function CommunityStatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string
  value: string
  detail: string
  icon: typeof ShieldIcon
  tone: 'blue' | 'green' | 'red' | 'purple'
}) {
  return (
    <div className={`community-stat community-stat-${tone}`}>
      <span className="community-stat-icon">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        <em>{detail}</em>
      </div>
    </div>
  )
}

function CommunityFilterRail({
  active,
  counts,
  onSelect,
}: {
  active: CommunityFilter
  counts: Record<CommunityFilter, number>
  onSelect: (filter: CommunityFilter) => void
}) {
  return (
    <div className="community-filter-rail" role="tablist" aria-label="Community report filters">
      {COMMUNITY_FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          role="tab"
          aria-selected={active === filter}
          onClick={() => onSelect(filter)}
          className={active === filter ? 'active' : ''}
        >
          <span>{filter}</span>
          <strong>{counts[filter]}</strong>
        </button>
      ))}
    </div>
  )
}

function CommunityTrustMeter({ score, label = 'Trust score' }: { score: number; label?: string }) {
  return (
    <div className="community-trust-meter" style={{ '--trust': `${Math.max(0, Math.min(100, score))}%` } as CSSProperties}>
      <span>
        <strong>{score}</strong>
        <small>{label}</small>
      </span>
      <i aria-hidden="true" />
    </div>
  )
}

function CommunityReportCard({
  report,
  selected,
  onSelect,
  onVerify,
  onBookmark,
  onLike,
  onReview,
  onReject,
  onShare,
}: {
  report: CommunityReport
  selected: boolean
  onSelect: (id: number) => void
  onVerify: (id: number) => void
  onBookmark: (id: number) => void
  onLike: (id: number) => void
  onReview: (id: number) => void
  onReject: (id: number) => void
  onShare: (id: number) => void
}) {
  const Icon = categoryIcon(report.category)
  return (
    <article className={['community-report-card', selected ? 'active' : ''].join(' ')}>
      <button type="button" onClick={() => onSelect(report.id)} className="community-report-main">
        <span className="community-report-icon">
          <Icon className="h-4 w-4" />
        </span>
        <span className="community-report-copy">
          <span className="community-report-title">
            <strong>{report.value}</strong>
            <CommunityStatusPill status={report.status} />
          </span>
          <small>{report.category} - {report.location} - {report.submittedAt}</small>
          <p>{report.description}</p>
        </span>
        <span className="community-trend-score">
          <strong>{Math.round(communityFeedScore(report))}</strong>
          <small>trend</small>
        </span>
      </button>

      <div className="community-tag-row">
        {report.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>

      <div className="community-card-meta">
        <span>{report.confirmations} verified</span>
        <span>{report.evidenceCount} evidence</span>
        <span>{report.disputes} disputes</span>
      </div>

      <div className="command-action-row community-card-actions">
        <CommandButton variant="ghost" onClick={() => onVerify(report.id)}>
          <CheckIcon className="h-4 w-4" />
          Verify
        </CommandButton>
        <CommandButton variant="ghost" onClick={() => onBookmark(report.id)}>
          <BookmarkIcon className="h-4 w-4" />
          {report.bookmarked ? 'Saved' : 'Save'}
        </CommandButton>
        <CommandButton variant="ghost" onClick={() => onLike(report.id)}>
          <HeartIcon className="h-4 w-4" />
          {report.likes}
        </CommandButton>
        <CommandButton variant="ghost" onClick={() => onShare(report.id)}>
          <ShareIcon className="h-4 w-4" />
          Share
        </CommandButton>
        <CommandButton variant="danger" onClick={() => (report.status === 'Rejected' ? onReview(report.id) : onReject(report.id))}>
          {report.status === 'Rejected' ? 'Reopen' : 'Reject'}
        </CommandButton>
      </div>
    </article>
  )
}

function CommunityModerationQueue({
  reports,
  onApprove,
  onReview,
  onReject,
}: {
  reports: CommunityReport[]
  onApprove: (id: number) => void
  onReview: (id: number) => void
  onReject: (id: number) => void
}) {
  const queue = reports
    .filter((report) => report.status === 'Pending' || report.status === 'Needs Review')
    .slice()
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 5)

  return (
    <div className="community-queue-list">
      {queue.map((report) => (
        <div key={report.id} className="community-queue-row">
          <div>
            <strong>{report.value}</strong>
            <small>{report.location} - risk {report.riskScore} - {report.lastActivity}</small>
          </div>
          <CommunityStatusPill status={report.status} />
          <span className="community-queue-actions">
            <button type="button" onClick={() => onApprove(report.id)}>Approve</button>
            <button type="button" onClick={() => onReview(report.id)}>Review</button>
            <button type="button" onClick={() => onReject(report.id)}>Reject</button>
          </span>
        </div>
      ))}
      {queue.length === 0 && <p className="community-empty">Moderation queue is clear.</p>}
    </div>
  )
}

function CommunityModule() {
  const [reports, setReports] = useState<CommunityReport[]>(initialCommunityReports)
  const [draft, setDraft] = useState<ReportDraft>(emptyReportDraft)
  const [filter, setFilter] = useState<CommunityFilter>('Trending')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(initialCommunityReports[0]?.id ?? 0)
  const [activity, setActivity] = useState('Ready for community reports')

  const updateReport = (id: number, updater: (report: CommunityReport) => CommunityReport) => {
    setReports((current) => current.map((report) => (report.id === id ? updater(report) : report)))
  }

  const submitReport = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.value.trim()) return

    const description = draft.description.trim() || 'Community submitted suspicious activity.'
    const riskScore = inferCommunityRisk(draft.category, description)
    const nextReport: CommunityReport = {
      id: Date.now(),
      category: draft.category,
      value: draft.value.trim(),
      description,
      location: draft.location,
      status: 'Pending',
      reporter: 'You',
      submittedAt: 'Just now',
      lastActivity: 'Just now',
      riskScore,
      trendScore: Math.min(92, riskScore + 8),
      evidenceCount: 1,
      disputes: 0,
      confirmations: 1,
      likes: 0,
      bookmarked: false,
      tags: tagsFromDraft(draft.category, description),
    }

    setReports((current) => [nextReport, ...current])
    setSelectedId(nextReport.id)
    setFilter('Pending')
    setActivity('Report submitted to moderation')
    setDraft(emptyReportDraft)
  }

  const verifyReport = (id: number) => {
    updateReport(id, (report) => {
      const confirmations = report.confirmations + 1
      const status: ModerationStatus =
        confirmations >= 10 && report.status !== 'Rejected'
          ? 'Verified'
          : report.status === 'Rejected'
            ? 'Needs Review'
            : report.status
      return {
        ...report,
        confirmations,
        status,
        riskScore: Math.min(99, report.riskScore + 2),
        trendScore: Math.min(100, report.trendScore + 5),
        lastActivity: 'Just now',
      }
    })
    setActivity('Community verification recorded')
  }

  const approveReport = (id: number) => {
    updateReport(id, (report) => ({
      ...report,
      status: 'Verified',
      confirmations: Math.max(report.confirmations, 10),
      disputes: Math.max(0, report.disputes - 1),
      trendScore: Math.min(100, report.trendScore + 8),
      lastActivity: 'Just now',
    }))
    setActivity('Report approved and promoted')
  }

  const reviewReport = (id: number) => {
    updateReport(id, (report) => ({
      ...report,
      status: 'Needs Review',
      disputes: report.disputes + 1,
      lastActivity: 'Just now',
    }))
    setActivity('Report moved to manual review')
  }

  const rejectReport = (id: number) => {
    updateReport(id, (report) => ({
      ...report,
      status: 'Rejected',
      disputes: report.disputes + 1,
      trendScore: Math.max(0, report.trendScore - 12),
      lastActivity: 'Just now',
    }))
    setActivity('Report rejected as duplicate or low confidence')
  }

  const toggleBookmark = (id: number) => {
    updateReport(id, (report) => ({ ...report, bookmarked: !report.bookmarked, lastActivity: 'Just now' }))
    setActivity('Saved reports updated')
  }

  const likeReport = (id: number) => {
    updateReport(id, (report) => ({
      ...report,
      likes: report.likes + 1,
      trendScore: Math.min(100, report.trendScore + 1),
      lastActivity: 'Just now',
    }))
    setActivity('Trending signal boosted')
  }

  const shareReport = (id: number) => {
    const report = reports.find((item) => item.id === id)
    setActivity(report ? `Share package prepared for ${report.value}` : 'Share package prepared')
  }

  const filterCounts = useMemo<Record<CommunityFilter, number>>(
    () => ({
      Trending: reports.filter((report) => report.status !== 'Rejected').length,
      Pending: reports.filter((report) => report.status === 'Pending').length,
      Verified: reports.filter((report) => report.status === 'Verified').length,
      'Needs Review': reports.filter((report) => report.status === 'Needs Review').length,
      Rejected: reports.filter((report) => report.status === 'Rejected').length,
      Saved: reports.filter((report) => report.bookmarked).length,
    }),
    [reports],
  )

  const filteredReports = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const filtered = reports.filter((report) => {
      const filterMatch =
        filter === 'Trending'
          ? report.status !== 'Rejected'
          : filter === 'Saved'
            ? report.bookmarked
            : report.status === filter
      if (!filterMatch) return false
      if (!normalizedQuery) return true
      return [report.value, report.category, report.location, report.description, report.reporter, ...report.tags]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery)
    })
    return filtered.slice().sort((a, b) => communityFeedScore(b) - communityFeedScore(a))
  }, [filter, query, reports])

  const selectedReport = reports.find((report) => report.id === selectedId) ?? filteredReports[0] ?? reports[0]
  const reviewCount = filterCounts.Pending + filterCounts['Needs Review']
  const verifiedCount = filterCounts.Verified
  const avgTrust =
    reports.length === 0 ? 0 : Math.round(reports.reduce((sum, report) => sum + report.riskScore, 0) / reports.length)
  const totalSignals = reports.reduce((sum, report) => sum + report.confirmations + report.likes + report.evidenceCount, 0)

  return (
    <div className="community-dashboard">
      <section className="command-card community-hero-panel">
        <SectionHeader title="Community Scam Reports" eyebrow="Community-driven scam intelligence">
          <span className="community-live-chip">{activity}</span>
        </SectionHeader>
        <div className="community-stat-grid">
          <CommunityStatCard label="Reports tracked" value={String(reports.length)} detail={`${reviewCount} need action`} icon={FileIcon} tone="blue" />
          <CommunityStatCard label="Verified scams" value={String(verifiedCount)} detail="trusted by community" icon={CheckCircleIcon} tone="green" />
          <CommunityStatCard label="Hot signals" value={String(totalSignals)} detail="likes, evidence, verifies" icon={HeartIcon} tone="purple" />
          <CommunityStatCard label="Average risk" value={`${avgTrust}%`} detail="weighted mock score" icon={ShieldIcon} tone="red" />
        </div>
      </section>

      <section className="command-card community-submit-panel">
        <SectionHeader title="Report a Scam" eyebrow="Submit evidence" />
        <form className="command-form community-form" onSubmit={submitReport}>
          <select
            value={draft.category}
            onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))}
            aria-label="Report category"
          >
            {COMMUNITY_CATEGORIES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <input
            value={draft.value}
            onChange={(event) => setDraft((current) => ({ ...current, value: event.target.value }))}
            placeholder="Number, URL, group, or report title"
          />
          <textarea
            value={draft.description}
            onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
            placeholder="What happened? Mention codes, urgency, links, or impersonation."
          />
          <select
            value={draft.location}
            onChange={(event) => setDraft((current) => ({ ...current, location: event.target.value }))}
            aria-label="Report location"
          >
            {COMMUNITY_LOCATIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <CommandButton type="submit">
            <PlusIcon className="h-4 w-4" />
            Submit report
          </CommandButton>
        </form>
      </section>

      <section className="command-card community-feed-panel">
        <SectionHeader title="Trending Scams" eyebrow={`${filteredReports.length} reports in feed`}>
          <label className="command-search community-search">
            <SearchIcon className="h-4 w-4" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reports" />
          </label>
        </SectionHeader>
        <CommunityFilterRail active={filter} counts={filterCounts} onSelect={setFilter} />
        <div className="community-report-list">
          {filteredReports.map((report) => (
            <CommunityReportCard
              key={report.id}
              report={report}
              selected={selectedReport?.id === report.id}
              onSelect={setSelectedId}
              onVerify={verifyReport}
              onBookmark={toggleBookmark}
              onLike={likeReport}
              onReview={reviewReport}
              onReject={rejectReport}
              onShare={shareReport}
            />
          ))}
          {filteredReports.length === 0 && <p className="community-empty">No reports match this view.</p>}
        </div>
      </section>

      {selectedReport && (
        <section className="command-card community-detail-panel">
          <SectionHeader title="Report Detail" eyebrow="Verification package">
            <CommunityStatusPill status={selectedReport.status} />
          </SectionHeader>
          <CommunityTrustMeter score={selectedReport.riskScore} />
          <div className="command-detail-list">
            <span><strong>Source</strong>{selectedReport.value}</span>
            <span><strong>Category</strong>{selectedReport.category}</span>
            <span><strong>Location</strong>{selectedReport.location}</span>
            <span><strong>Reporter</strong>{selectedReport.reporter}</span>
            <span><strong>Evidence</strong>{selectedReport.evidenceCount} files or signals</span>
            <span><strong>Last Activity</strong>{selectedReport.lastActivity}</span>
          </div>
          <div className="community-tag-row community-detail-tags">
            {selectedReport.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <div className="command-action-row">
            <CommandButton onClick={() => verifyReport(selectedReport.id)}>
              <CheckIcon className="h-4 w-4" />
              Verify report
            </CommandButton>
            <CommandButton variant="ghost" onClick={() => reviewReport(selectedReport.id)}>
              Needs Review
            </CommandButton>
            <CommandButton variant="danger" onClick={() => rejectReport(selectedReport.id)}>
              Reject
            </CommandButton>
          </div>
        </section>
      )}

      <section className="command-card community-moderation-panel">
        <SectionHeader title="Moderation Queue" eyebrow="Pending and disputed reports" />
        <CommunityModerationQueue
          reports={reports}
          onApprove={approveReport}
          onReview={reviewReport}
          onReject={rejectReport}
        />
      </section>
    </div>
  )
}

function LibraryModule() {
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(libraryArticles[0]?.id ?? '')
  const filtered = useMemo(
    () =>
      libraryArticles.filter((article) =>
        [article.category, article.overview, ...article.commonPhrases]
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [query],
  )
  const selected = libraryArticles.find((article) => article.id === selectedId) ?? filtered[0] ?? libraryArticles[0]

  return (
    <div className="command-module-grid">
      <section className="command-card">
        <SectionHeader title="Scam Library" eyebrow="Search knowledge base" />
        <label className="command-search">
          <SearchIcon className="h-4 w-4" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search scams" />
        </label>
        <div className="command-library-list">
          {filtered.map((article) => (
            <button
              key={article.id}
              type="button"
              onClick={() => setSelectedId(article.id)}
              className={article.id === selected?.id ? 'active' : ''}
            >
              {article.category}
            </button>
          ))}
        </div>
      </section>
      {selected && <LibraryArticleView article={selected} />}
    </div>
  )
}

function LibraryArticleView({ article }: { article: LibraryArticle }) {
  return (
    <section className="command-card command-span-2">
      <SectionHeader title={article.category} eyebrow="Education page" />
      <p className="command-lede">{article.overview}</p>
      <div className="command-article-grid">
        <ArticleList title="Examples" items={article.examples} />
        <ArticleList title="Warning signs" items={article.warningSigns} />
        <ArticleList title="Common phrases" items={article.commonPhrases} />
        <ArticleList title="Protection tips" items={article.protectionTips} />
      </div>
      <details className="command-faq-detail" open>
        <summary>FAQ</summary>
        <p>{article.faq}</p>
      </details>
    </section>
  )
}

function ArticleList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="command-article-list">
      <strong>{title}</strong>
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  )
}

type EnterpriseSeverityFilter = EnterpriseSeverity | 'All'

const ENTERPRISE_SECTOR_FILTERS: Array<{ id: EnterpriseSectorId; label: string }> = [
  { id: 'all', label: 'All Sectors' },
  ...enterpriseSectors.map((sector) => ({ id: sector.id, label: sector.label })),
]

const ENTERPRISE_SEVERITY_FILTERS: EnterpriseSeverityFilter[] = ['All', 'Critical', 'High', 'Medium', 'Low']

function formatEnterpriseNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

function formatEnterpriseMoney(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B KZT`
  if (value >= 1_000_000) return `${Math.round(value / 1_000_000)}M KZT`
  return `${formatEnterpriseNumber(value)} KZT`
}

function sectorColor(sectorId: EnterpriseSectorId): string {
  if (sectorId === 'all') return '#4d8eff'
  return enterpriseSectors.find((sector) => sector.id === sectorId)?.accent ?? '#4d8eff'
}

function getSectorLabel(sectorId: EnterpriseSectorId): string {
  if (sectorId === 'all') return 'All Sectors'
  return enterpriseSectors.find((sector) => sector.id === sectorId)?.label ?? sectorId
}

function trendForSector(sectorId: EnterpriseSectorId) {
  const dates = Array.from(new Set(enterpriseDailyThreats.map((point) => point.date)))
  return dates.map((date) => {
    const points = enterpriseDailyThreats.filter(
      (point) => point.date === date && (sectorId === 'all' || point.sector === sectorId),
    )
    return {
      date,
      total: points.reduce((sum, point) => sum + point.total, 0),
      high: points.reduce((sum, point) => sum + point.high, 0),
      blocked: points.reduce((sum, point) => sum + point.blocked, 0),
    }
  })
}

function methodTotalsForSector(sectorId: EnterpriseSectorId) {
  return enterpriseAttackMethods.map((method) => {
    const count =
      sectorId === 'all'
        ? Object.values(method.counts).reduce((sum, value) => sum + value, 0)
        : method.counts[sectorId]
    return { ...method, count }
  })
}

function regionTotalsForSector(sectorId: EnterpriseSectorId) {
  return enterpriseRegions.map((region) => ({
    ...region,
    count:
      sectorId === 'all'
        ? Object.values(region.threats).reduce((sum, value) => sum + value, 0)
        : region.threats[sectorId],
  }))
}

function buildEnterpriseExportRows(
  sector: EnterpriseSectorId,
  severity: EnterpriseSeverityFilter,
  selectedDate: string,
  selectedMethod: string,
) {
  return enterpriseIncidents
    .filter((incident) => sector === 'all' || incident.sector === sector)
    .filter((incident) => severity === 'All' || incident.severity === severity)
    .map((incident) => ({
      exported_scope: getSectorLabel(sector),
      selected_date: selectedDate,
      selected_attack_method: selectedMethod,
      id: incident.id,
      time: incident.time,
      severity: incident.severity,
      incident: incident.incident,
      sector: getSectorLabel(incident.sector),
      status: incident.status,
      region: incident.region,
      method: incident.method,
      exposure_kzt: incident.exposureKzt,
    }))
}

function downloadTextFile(filename: string, mimeType: string, content: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function EnterpriseTrendChart({
  points,
  selectedDate,
  onSelectDate,
}: {
  points: Array<{ date: string; total: number; high: number; blocked: number }>
  selectedDate: string
  onSelectDate: (date: string) => void
}) {
  const width = 640
  const height = 248
  const pad = { top: 18, right: 24, bottom: 42, left: 48 }
  const plotWidth = width - pad.left - pad.right
  const plotHeight = height - pad.top - pad.bottom
  const maxValue = Math.max(...points.flatMap((point) => [point.total, point.high, point.blocked]), 1)
  const xFor = (index: number) => pad.left + (plotWidth * index) / Math.max(points.length - 1, 1)
  const yFor = (value: number) => pad.top + plotHeight - (value / maxValue) * plotHeight
  const line = (key: 'total' | 'high' | 'blocked') =>
    points.map((point, index) => `${xFor(index)},${yFor(point[key])}`).join(' ')
  const area = `${pad.left},${pad.top + plotHeight} ${line('total')} ${pad.left + plotWidth},${pad.top + plotHeight}`
  const selectedPoint = points.find((point) => point.date === selectedDate) ?? points[points.length - 1]

  return (
    <div className="enterprise-trend-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Threat trend chart">
        {[0, 0.25, 0.5, 0.75, 1].map((step) => {
          const y = pad.top + plotHeight - step * plotHeight
          return (
            <g key={step}>
              <line x1={pad.left} x2={pad.left + plotWidth} y1={y} y2={y} className="enterprise-grid-line" />
              <text x={pad.left - 10} y={y + 4} textAnchor="end" className="enterprise-axis-label">
                {Math.round(maxValue * step).toLocaleString('en-US')}
              </text>
            </g>
          )
        })}
        <polygon points={area} className="enterprise-area" />
        <polyline points={line('total')} className="enterprise-line enterprise-line-total" />
        <polyline points={line('high')} className="enterprise-line enterprise-line-high" />
        <polyline points={line('blocked')} className="enterprise-line enterprise-line-blocked" />
        {points.map((point, index) => {
          const selected = point.date === selectedDate
          return (
            <g
              key={point.date}
              tabIndex={0}
              role="button"
              aria-label={`Select ${point.date}`}
              onClick={() => onSelectDate(point.date)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') onSelectDate(point.date)
              }}
              className="enterprise-chart-point"
            >
              <circle cx={xFor(index)} cy={yFor(point.total)} r={selected ? 7 : 5} />
              <text x={xFor(index)} y={pad.top + plotHeight + 25} textAnchor="middle" className="enterprise-axis-label">
                {point.date.replace('May ', '')}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="enterprise-date-selector" aria-label="Select trend date">
        {points.map((point) => (
          <button
            key={point.date}
            type="button"
            onClick={() => onSelectDate(point.date)}
            className={point.date === selectedDate ? 'active' : ''}
          >
            {point.date}
          </button>
        ))}
      </div>
      <div className="enterprise-chart-summary">
        <span>
          <strong>{selectedPoint.date}</strong>
          selected window
        </span>
        <span>
          <strong>{formatEnterpriseNumber(selectedPoint.total)}</strong>
          total threats
        </span>
        <span>
          <strong>{formatEnterpriseNumber(selectedPoint.high)}</strong>
          high severity
        </span>
        <span>
          <strong>{formatEnterpriseNumber(selectedPoint.blocked)}</strong>
          blocked
        </span>
      </div>
    </div>
  )
}

function EnterpriseAttackDonut({
  methods,
  selectedMethod,
  onSelectMethod,
}: {
  methods: ReturnType<typeof methodTotalsForSector>
  selectedMethod: string
  onSelectMethod: (method: string) => void
}) {
  const total = methods.reduce((sum, method) => sum + method.count, 0)
  let start = 0
  const gradient = methods
    .map((method) => {
      const share = total === 0 ? 0 : (method.count / total) * 100
      const segment = `${method.color} ${start}% ${start + share}%`
      start += share
      return segment
    })
    .join(', ')
  const selected = methods.find((method) => method.label === selectedMethod) ?? methods[0]

  return (
    <div className="enterprise-donut-layout">
      <button
        type="button"
        className="enterprise-donut"
        style={{ background: `conic-gradient(${gradient})` }}
        onClick={() => onSelectMethod(selected?.label ?? methods[0]?.label ?? '')}
      >
        <span>
          <strong>{formatEnterpriseNumber(total)}</strong>
          <small>Total</small>
        </span>
      </button>
      <div className="enterprise-method-list">
        {methods.map((method) => {
          const active = method.label === selectedMethod
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelectMethod(method.label)}
              className={active ? 'active' : ''}
            >
              <i style={{ background: method.color }} />
              <span>{method.label}</span>
              <strong>{total === 0 ? 0 : Math.round((method.count / total) * 100)}%</strong>
              <small>{formatEnterpriseNumber(method.count)}</small>
            </button>
          )
        })}
      </div>
      {selected && (
        <p className="enterprise-selection-note">
          Selected method: <strong>{selected.label}</strong> across the filtered sector.
        </p>
      )}
    </div>
  )
}

function EnterpriseGeoPanel({
  regions,
  selectedRegion,
  onSelectRegion,
}: {
  regions: ReturnType<typeof regionTotalsForSector>
  selectedRegion: string
  onSelectRegion: (region: string) => void
}) {
  const maxCount = Math.max(...regions.map((region) => region.count), 1)
  const total = regions.reduce((sum, region) => sum + region.count, 0)

  return (
    <div className="enterprise-geo-layout">
      <div className="enterprise-map" aria-label="Kazakhstan geographic threat distribution">
        <span className="enterprise-map-shape" />
        {regions.map((region) => {
          const active = region.city === selectedRegion
          return (
            <button
              key={region.city}
              type="button"
              className={active ? 'active' : ''}
              style={
                {
                  '--x': `${region.x}%`,
                  '--y': `${region.y}%`,
                  '--size': `${12 + (region.count / maxCount) * 18}px`,
                } as CSSProperties
              }
              onClick={() => onSelectRegion(region.city)}
            >
              <span>{region.city}</span>
            </button>
          )
        })}
      </div>
      <div className="enterprise-region-table">
        {regions.map((region) => (
          <button
            key={region.city}
            type="button"
            onClick={() => onSelectRegion(region.city)}
            className={region.city === selectedRegion ? 'active' : ''}
          >
            <span>{region.city}</span>
            <strong>{formatEnterpriseNumber(region.count)}</strong>
            <small>{total === 0 ? 0 : Math.round((region.count / total) * 100)}%</small>
            <em className={region.trend < 0 ? 'down' : 'up'}>{region.trend > 0 ? '+' : ''}{region.trend}%</em>
          </button>
        ))}
      </div>
    </div>
  )
}

function EnterpriseSectorComparison({ selectedSector }: { selectedSector: EnterpriseSectorId }) {
  const maxThreats = Math.max(...enterpriseSectors.map((sector) => sector.threats), 1)
  return (
    <div className="enterprise-sector-list">
      {enterpriseSectors.map((sector) => (
        <div key={sector.id} className={selectedSector === sector.id ? 'active' : ''}>
          <span>
            <i style={{ background: sector.accent }} />
            {sector.label}
          </span>
          <b>
            <i style={{ width: `${(sector.threats / maxThreats) * 100}%`, background: sector.accent }} />
          </b>
          <strong>{formatEnterpriseNumber(sector.threats)}</strong>
          <small className={sector.trend < 0 ? 'down' : 'up'}>{sector.trend > 0 ? '+' : ''}{sector.trend}%</small>
        </div>
      ))}
    </div>
  )
}

function EnterpriseIncidentQueue({
  incidents,
  selectedId,
  onSelect,
}: {
  incidents: EnterpriseIncident[]
  selectedId: string
  onSelect: (id: string) => void
}) {
  return (
    <div className="enterprise-incident-table">
      <span className="enterprise-table-head">Time</span>
      <span className="enterprise-table-head">Severity</span>
      <span className="enterprise-table-head">Incident</span>
      <span className="enterprise-table-head">Sector</span>
      <span className="enterprise-table-head">Status</span>
      {incidents.map((incident) => (
        <button
          key={incident.id}
          type="button"
          onClick={() => onSelect(incident.id)}
          className={incident.id === selectedId ? 'active' : ''}
        >
          <span>{incident.time}</span>
          <span className={`enterprise-pill severity-${incident.severity.toLowerCase()}`}>{incident.severity}</span>
          <strong>{incident.incident}</strong>
          <span>{getSectorLabel(incident.sector)}</span>
          <span className={`enterprise-pill status-${incident.status.toLowerCase()}`}>{incident.status}</span>
        </button>
      ))}
    </div>
  )
}

function EnterpriseModule() {
  const [sector, setSector] = useState<EnterpriseSectorId>('all')
  const [severity, setSeverity] = useState<EnterpriseSeverityFilter>('All')
  const [selectedDate, setSelectedDate] = useState('May 18')
  const [selectedMethod, setSelectedMethod] = useState('Phishing')
  const [selectedRegion, setSelectedRegion] = useState('Almaty')
  const [selectedIncidentId, setSelectedIncidentId] = useState(enterpriseIncidents[0]?.id ?? '')
  const [exportStatus, setExportStatus] = useState('Ready')

  const sectorMetrics = useMemo(() => {
    const rows = sector === 'all' ? enterpriseSectors : enterpriseSectors.filter((item) => item.id === sector)
    const threats = rows.reduce((sum, item) => sum + item.threats, 0)
    const highSeverity = rows.reduce((sum, item) => sum + item.highSeverity, 0)
    const blocked = rows.reduce((sum, item) => sum + item.blocked, 0)
    const activeIncidents = rows.reduce((sum, item) => sum + item.activeIncidents, 0)
    const exposure = rows.reduce((sum, item) => sum + item.financialExposureKzt, 0)
    const trend = rows.length === 0 ? 0 : rows.reduce((sum, item) => sum + item.trend, 0) / rows.length
    const mitigationRate = threats === 0 ? 0 : (blocked / threats) * 100
    return { threats, highSeverity, blocked, activeIncidents, exposure, trend, mitigationRate }
  }, [sector])

  const trendPoints = useMemo(() => trendForSector(sector), [sector])
  const methodTotals = useMemo(() => methodTotalsForSector(sector), [sector])
  const regionTotals = useMemo(() => regionTotalsForSector(sector), [sector])
  const filteredIncidents = useMemo(
    () =>
      enterpriseIncidents
        .filter((incident) => sector === 'all' || incident.sector === sector)
        .filter((incident) => severity === 'All' || incident.severity === severity),
    [sector, severity],
  )
  const selectedIncident =
    filteredIncidents.find((incident) => incident.id === selectedIncidentId) ?? filteredIncidents[0] ?? enterpriseIncidents[0]

  const exportRows = () => buildEnterpriseExportRows(sector, severity, selectedDate, selectedMethod)

  const exportCsv = () => {
    const rows = exportRows()
    const headers = Object.keys(rows[0] ?? { empty: '' })
    const csv = [
      headers.join(','),
      ...rows.map((row) =>
        headers
          .map((header) => {
            const value = String(row[header as keyof typeof row] ?? '')
            return `"${value.replace(/"/g, '""')}"`
          })
          .join(','),
      ),
    ].join('\n')
    downloadTextFile('qalqan-enterprise-analytics.csv', 'text/csv;charset=utf-8', csv)
    setExportStatus(`CSV exported: ${rows.length} incidents`)
  }

  const exportJson = () => {
    const payload = {
      scope: getSectorLabel(sector),
      severity,
      selectedDate,
      selectedMethod,
      selectedRegion,
      metrics: sectorMetrics,
      incidents: exportRows(),
    }
    downloadTextFile('qalqan-enterprise-analytics.json', 'application/json;charset=utf-8', JSON.stringify(payload, null, 2))
    setExportStatus(`JSON exported: ${payload.incidents.length} incidents`)
  }

  return (
    <div className="enterprise-dashboard">
      <section className="command-card enterprise-hero-panel">
        <SectionHeader title="Enterprise Analytics" eyebrow="Banks, telecom operators, insurers, and agencies">
          <div className="enterprise-export-actions">
            <CommandButton variant="ghost" onClick={exportCsv}>
              <FileIcon className="h-4 w-4" />
              Export CSV
            </CommandButton>
            <CommandButton variant="ghost" onClick={exportJson}>
              <FileIcon className="h-4 w-4" />
              Export JSON
            </CommandButton>
          </div>
        </SectionHeader>
        <div className="enterprise-filter-row">
          <div className="enterprise-sector-tabs" role="tablist" aria-label="Enterprise sector">
            {ENTERPRISE_SECTOR_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSector(item.id)}
                className={sector === item.id ? 'active' : ''}
                style={{ '--sector-color': sectorColor(item.id) } as CSSProperties}
              >
                <BuildingIcon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </div>
          <label className="enterprise-select">
            <span>Severity</span>
            <select
              value={severity}
              onChange={(event) => setSeverity(event.target.value as EnterpriseSeverityFilter)}
            >
              {ENTERPRISE_SEVERITY_FILTERS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="enterprise-select">
            <span>Window</span>
            <select defaultValue="7d">
              <option value="7d">May 12 - May 18</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </label>
        </div>
        <span className="enterprise-export-status">{exportStatus}</span>
      </section>

      <div className="enterprise-kpi-grid">
        <MetricCard
          label="Total threats"
          value={formatEnterpriseNumber(sectorMetrics.threats)}
          detail={`${sectorMetrics.trend > 0 ? '+' : ''}${sectorMetrics.trend.toFixed(1)}% vs last week`}
          tone="red"
        />
        <MetricCard
          label="High severity"
          value={formatEnterpriseNumber(sectorMetrics.highSeverity)}
          detail={`${severity} filter active`}
          tone="purple"
        />
        <MetricCard
          label="Blocked threats"
          value={formatEnterpriseNumber(sectorMetrics.blocked)}
          detail={`${sectorMetrics.mitigationRate.toFixed(1)}% mitigation`}
          tone="green"
        />
        <MetricCard
          label="Active incidents"
          value={formatEnterpriseNumber(sectorMetrics.activeIncidents)}
          detail={`${formatEnterpriseMoney(sectorMetrics.exposure)} exposure`}
          tone="blue"
        />
      </div>

      <section className="command-card enterprise-trend-panel">
        <SectionHeader title="Threat Analytics" eyebrow="Interactive trend line">
          <span className="enterprise-live-chip">Selected: {selectedDate}</span>
        </SectionHeader>
        <EnterpriseTrendChart points={trendPoints} selectedDate={selectedDate} onSelectDate={setSelectedDate} />
      </section>

      <section className="command-card enterprise-method-panel">
        <SectionHeader title="Attack Method Breakdown" eyebrow="Threat composition" />
        <EnterpriseAttackDonut
          methods={methodTotals}
          selectedMethod={selectedMethod}
          onSelectMethod={setSelectedMethod}
        />
      </section>

      <section className="command-card enterprise-geo-panel">
        <SectionHeader title="Geographic Distribution" eyebrow="Kazakhstan regions">
          <span className="enterprise-live-chip">{selectedRegion}</span>
        </SectionHeader>
        <EnterpriseGeoPanel regions={regionTotals} selectedRegion={selectedRegion} onSelectRegion={setSelectedRegion} />
      </section>

      <section className="command-card enterprise-sector-panel">
        <SectionHeader title="Sector Comparison" eyebrow="Cross-industry signal" />
        <EnterpriseSectorComparison selectedSector={sector} />
      </section>

      <section className="command-card enterprise-incident-panel">
        <SectionHeader title="Incident Queue" eyebrow={`${filteredIncidents.length} filtered incidents`}>
          <span className="enterprise-live-chip">{selectedIncident?.id ?? 'No incident'}</span>
        </SectionHeader>
        <EnterpriseIncidentQueue
          incidents={filteredIncidents}
          selectedId={selectedIncident?.id ?? ''}
          onSelect={setSelectedIncidentId}
        />
      </section>

      {selectedIncident && (
        <section className="command-card enterprise-detail-panel">
          <SectionHeader title="Selected Incident" eyebrow="Triage detail" />
          <div className="command-detail-list">
            <span><strong>Incident</strong>{selectedIncident.incident}</span>
            <span><strong>Sector</strong>{getSectorLabel(selectedIncident.sector)}</span>
            <span><strong>Method</strong>{selectedIncident.method}</span>
            <span><strong>Region</strong>{selectedIncident.region}</span>
            <span><strong>Exposure</strong>{formatEnterpriseMoney(selectedIncident.exposureKzt)}</span>
            <span><strong>Status</strong>{selectedIncident.status}</span>
          </div>
        </section>
      )}
    </div>
  )
}

type AdminView = 'Users' | 'Reports' | 'Analytics' | 'Audit Logs' | 'Notifications'

interface AdminUser {
  id: string
  name: string
  email: string
  role: 'Owner' | 'Moderator' | 'Analyst' | 'Guardian'
  status: 'Active' | 'Suspended' | 'Invited'
  reports: number
  lastSeen: string
  riskActions: number
}

interface AdminAuditLog {
  id: string
  time: string
  actor: string
  action: string
  target: string
  severity: 'Info' | 'Warning' | 'Critical'
}

interface AdminNotificationTemplate {
  id: string
  title: string
  audience: string
  channel: 'Push' | 'SMS' | 'Email'
  status: 'Ready' | 'Sent' | 'Paused'
  reach: number
}

const ADMIN_VIEWS: AdminView[] = ['Users', 'Reports', 'Analytics', 'Audit Logs', 'Notifications']

const adminUsersSeed: AdminUser[] = [
  {
    id: 'usr-001',
    name: 'Aigerim K.',
    email: 'aigerim@qalqan.kz',
    role: 'Owner',
    status: 'Active',
    reports: 42,
    lastSeen: '2 min ago',
    riskActions: 18,
  },
  {
    id: 'usr-002',
    name: 'Serik M.',
    email: 'serik@qalqan.kz',
    role: 'Moderator',
    status: 'Active',
    reports: 31,
    lastSeen: '14 min ago',
    riskActions: 22,
  },
  {
    id: 'usr-003',
    name: 'Dana R.',
    email: 'dana@qalqan.kz',
    role: 'Analyst',
    status: 'Invited',
    reports: 9,
    lastSeen: 'Yesterday',
    riskActions: 6,
  },
  {
    id: 'usr-004',
    name: 'Nurlan S.',
    email: 'nurlan@qalqan.kz',
    role: 'Guardian',
    status: 'Suspended',
    reports: 3,
    lastSeen: '4 days ago',
    riskActions: 1,
  },
]

const adminAuditLogsSeed: AdminAuditLog[] = [
  {
    id: 'log-001',
    time: '09:41',
    actor: 'Aigerim K.',
    action: 'Approved verified report',
    target: '+7 705 009 4411',
    severity: 'Info',
  },
  {
    id: 'log-002',
    time: '10:08',
    actor: 'Serik M.',
    action: 'Escalated disputed domain',
    target: 'kaspi-support-check.com',
    severity: 'Warning',
  },
  {
    id: 'log-003',
    time: '10:36',
    actor: 'System',
    action: 'Sent regional alert',
    target: 'Almaty cohort',
    severity: 'Critical',
  },
  {
    id: 'log-004',
    time: '11:19',
    actor: 'Dana R.',
    action: 'Merged duplicate reports',
    target: 'SIM renewal SMS cluster',
    severity: 'Info',
  },
]

const adminNotificationSeed: AdminNotificationTemplate[] = [
  {
    id: 'note-001',
    title: 'Bank security call warning',
    audience: 'Almaty and Astana guardians',
    channel: 'Push',
    status: 'Ready',
    reach: 18400,
  },
  {
    id: 'note-002',
    title: 'SIM renewal SMS alert',
    audience: 'Telecom-risk cohort',
    channel: 'SMS',
    status: 'Paused',
    reach: 9200,
  },
  {
    id: 'note-003',
    title: 'Weekly moderation digest',
    audience: 'Analysts and moderators',
    channel: 'Email',
    status: 'Sent',
    reach: 128,
  },
]

function csvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`
}

function AdminMetricTile({
  label,
  value,
  detail,
  tone,
}: {
  label: string
  value: string
  detail: string
  tone: 'blue' | 'green' | 'red' | 'purple'
}) {
  return (
    <div className={`admin-metric admin-metric-${tone}`}>
      <small>{label}</small>
      <strong>{value}</strong>
      <span>{detail}</span>
    </div>
  )
}

function AdminModule() {
  const [activeView, setActiveView] = useState<AdminView>('Users')
  const [status, setStatus] = useState<ModerationStatus | 'All'>('All')
  const [search, setSearch] = useState('')
  const [users, setUsers] = useState<AdminUser[]>(adminUsersSeed)
  const [reports, setReports] = useState<CommunityReport[]>(initialCommunityReports)
  const [notifications, setNotifications] = useState<AdminNotificationTemplate[]>(adminNotificationSeed)

  const normalizedSearch = search.trim().toLowerCase()
  const filteredUsers = users.filter((user) =>
    [user.name, user.email, user.role, user.status].some((value) => value.toLowerCase().includes(normalizedSearch)),
  )
  const filteredReports = reports.filter((report) => {
    const matchesStatus = status === 'All' || report.status === status
    const matchesSearch = [report.value, report.category, report.location, report.status, report.description].some((value) =>
      value.toLowerCase().includes(normalizedSearch),
    )
    return matchesStatus && matchesSearch
  })
  const pendingCount = reports.filter((report) => report.status === 'Pending' || report.status === 'Needs Review').length
  const activeUsers = users.filter((user) => user.status === 'Active').length
  const sentNotifications = notifications.filter((notification) => notification.status === 'Sent').length

  const updateReportStatus = (id: number, nextStatus: ModerationStatus) => {
    setReports((current) =>
      current.map((report) =>
        report.id === id
          ? {
              ...report,
              status: nextStatus,
              lastActivity: 'just now',
              confirmations: nextStatus === 'Verified' ? report.confirmations + 1 : report.confirmations,
            }
          : report,
      ),
    )
  }

  const toggleUserStatus = (id: string) => {
    setUsers((current) =>
      current.map((user) =>
        user.id === id
          ? { ...user, status: user.status === 'Suspended' ? 'Active' : 'Suspended', lastSeen: 'just now' }
          : user,
      ),
    )
  }

  const updateNotificationStatus = (id: string, nextStatus: AdminNotificationTemplate['status']) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, status: nextStatus } : notification,
      ),
    )
  }

  const exportCsv = () => {
    const rows = [
      ['kind', 'id', 'name_or_value', 'status', 'owner_or_location', 'activity'],
      ...users.map((user) => ['user', user.id, user.name, user.status, user.role, user.lastSeen]),
      ...reports.map((report) => ['report', report.id, report.value, report.status, report.location, report.lastActivity]),
      ...notifications.map((notification) => [
        'notification',
        notification.id,
        notification.title,
        notification.status,
        notification.audience,
        notification.reach,
      ]),
    ]
    downloadTextFile('qalqan-admin-export.csv', 'text/csv;charset=utf-8', rows.map((row) => row.map(csvCell).join(',')).join('\n'))
  }

  return (
    <div className="admin-dashboard">
      <section className="command-card admin-hero-panel">
        <SectionHeader title="Admin Panel" eyebrow="Professional operations">
          <CommandButton variant="ghost" onClick={exportCsv}>
            <FileIcon className="h-4 w-4" />
            Export CSV
          </CommandButton>
        </SectionHeader>
        <div className="admin-tabs" role="tablist" aria-label="Admin panel sections">
          {ADMIN_VIEWS.map((view) => (
            <button
              key={view}
              type="button"
              className={activeView === view ? 'active' : ''}
              onClick={() => setActiveView(view)}
            >
              {view}
            </button>
          ))}
        </div>
        <div className="admin-metric-grid">
          <AdminMetricTile label="Active users" value={`${activeUsers}/${users.length}`} detail="team access" tone="blue" />
          <AdminMetricTile label="Open moderation" value={`${pendingCount}`} detail="pending review" tone="red" />
          <AdminMetricTile label="Verified reports" value={`${reports.filter((report) => report.status === 'Verified').length}`} detail="trusted feed" tone="green" />
          <AdminMetricTile label="Notifications sent" value={`${sentNotifications}`} detail="mock campaigns" tone="purple" />
        </div>
      </section>

      <section className="command-card admin-workspace">
        <SectionHeader title={activeView} eyebrow="Manage Qalqan operations" />
        <div className="command-filter-row">
          <label className="command-search">
            <SearchIcon className="h-4 w-4" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search users, reports, phone numbers"
            />
          </label>
          {activeView === 'Reports' && (
            <select value={status} onChange={(event) => setStatus(event.target.value as ModerationStatus | 'All')}>
              {['All', 'Pending', 'Verified', 'Needs Review', 'Rejected'].map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          )}
        </div>

        {activeView === 'Users' && (
          <div className="admin-table admin-user-table">
            <span className="table-head">User</span>
            <span className="table-head">Role</span>
            <span className="table-head">Status</span>
            <span className="table-head">Actions</span>
            {filteredUsers.map((user) => (
              <div key={user.id} className="admin-table-row">
                <span>
                  <strong>{user.name}</strong>
                  <small>{user.email} - {user.reports} reports</small>
                </span>
                <span>{user.role}</span>
                <span className={`admin-user-status status-${user.status.toLowerCase()}`}>{user.status}</span>
                <span className="command-table-actions">
                  <button type="button" onClick={() => toggleUserStatus(user.id)}>
                    {user.status === 'Suspended' ? 'Activate' : 'Suspend'}
                  </button>
                  <button type="button">Audit</button>
                </span>
              </div>
            ))}
          </div>
        )}

        {activeView === 'Reports' && (
          <div className="admin-table admin-report-table">
            <span className="table-head">Report</span>
            <span className="table-head">Risk</span>
            <span className="table-head">Status</span>
            <span className="table-head">Actions</span>
            {filteredReports.map((report) => (
              <div key={report.id} className="admin-table-row">
                <span>
                  <strong>{report.value}</strong>
                  <small>{report.category} - {report.location} - {report.evidenceCount} files</small>
                </span>
                <span>{report.riskScore}%</span>
                <span className={`command-status-pill ${moderationStatusClass(report.status)}`}>{report.status}</span>
                <span className="command-table-actions">
                  <button type="button" onClick={() => updateReportStatus(report.id, 'Verified')}>Approve</button>
                  <button type="button" onClick={() => updateReportStatus(report.id, 'Needs Review')}>Review</button>
                  <button type="button" onClick={() => updateReportStatus(report.id, 'Rejected')}>Reject</button>
                </span>
              </div>
            ))}
          </div>
        )}

        {activeView === 'Analytics' && (
          <div className="admin-analytics-grid">
            <div>
              <strong>Moderation throughput</strong>
              <MiniBars values={[42, 58, 64, 71, 82, 76, 91]} />
            </div>
            <div className="command-detail-list">
              <span><strong>Median review time</strong>8m 14s</span>
              <span><strong>False positive rate</strong>3.8%</span>
              <span><strong>Trusted reporters</strong>{formatEnterpriseNumber(1284)}</span>
              <span><strong>CSV exports</strong>24 this month</span>
            </div>
          </div>
        )}

        {activeView === 'Audit Logs' && (
          <div className="admin-log-list">
            {adminAuditLogsSeed.map((log) => (
              <article key={log.id} className={`severity-${log.severity.toLowerCase()}`}>
                <span>{log.time}</span>
                <div>
                  <strong>{log.action}</strong>
                  <small>{log.actor} - {log.target}</small>
                </div>
              </article>
            ))}
          </div>
        )}

        {activeView === 'Notifications' && (
          <div className="admin-notification-list">
            {notifications.map((notification) => (
              <article key={notification.id}>
                <span className={`admin-notification-channel channel-${notification.channel.toLowerCase()}`}>
                  {notification.channel}
                </span>
                <div>
                  <strong>{notification.title}</strong>
                  <small>{notification.audience} - reach {formatEnterpriseNumber(notification.reach)}</small>
                </div>
                <em className={`admin-user-status status-${notification.status.toLowerCase()}`}>{notification.status}</em>
                <span className="command-table-actions">
                  <button type="button" onClick={() => updateNotificationStatus(notification.id, 'Sent')}>Send</button>
                  <button type="button" onClick={() => updateNotificationStatus(notification.id, 'Paused')}>Pause</button>
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="command-card admin-side-panel">
        <SectionHeader title="Operations Health" eyebrow="Live admin signals" />
        <div className="command-feed-list">
          <span>Moderation SLA is healthy across verified reports.</span>
          <span>Bank security scripts are the highest-priority review queue.</span>
          <span>Notification campaign guardrails are enabled for SMS alerts.</span>
          <span>Audit logs are retained with actor, target, and severity metadata.</span>
        </div>
      </section>
    </div>
  )
}

function NotificationsModule() {
  const [items, setItems] = useState(seedNotifications)
  const unread = items.filter((item) => item.unread).length

  return (
    <section className="command-card command-full-height">
      <SectionHeader title="Notification Center" eyebrow={`${unread} unread`}>
        <CommandButton
          variant="ghost"
          onClick={() => setItems((current) => current.map((item) => ({ ...item, unread: false })))}
        >
          Mark all read
        </CommandButton>
      </SectionHeader>
      <div className="command-notification-list">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setItems((current) => current.map((n) => (n.id === item.id ? { ...n, unread: false } : n)))}
            className={item.unread ? 'unread' : ''}
          >
            <span className="command-notification-dot" />
            <span>
              <strong>{item.title}</strong>
              <small>{item.type} - {item.time}</small>
              <p>{item.body}</p>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

function AnalyticsModule() {
  return (
    <div className="command-module-grid">
      <section className="command-card command-span-2">
        <SectionHeader title="User Analytics" eyebrow="Personal protection ROI" />
        <div className="command-metrics-grid">
          <MetricCard label="Scams blocked" value="38" detail="all time" tone="green" />
          <MetricCard label="Money protected" value="4.8M KZT" detail="estimated" tone="purple" />
          <MetricCard label="Weekly scans" value="29" detail="+12" tone="blue" />
          <MetricCard label="Monthly scans" value="144" detail="text, audio, calls" tone="red" />
        </div>
      </section>
      <section className="command-card">
        <SectionHeader title="Top Scam Category" eyebrow="This month" />
        <RiskGauge value={76} label="Bank scams" />
      </section>
      <section className="command-card">
        <SectionHeader title="Detection Accuracy" eyebrow="Model quality" />
        <MiniBars values={[88, 92, 91, 94, 96, 95, 97]} />
      </section>
    </div>
  )
}

function renderModule(active: ModuleId, setActive: (module: ModuleId) => void) {
  switch (active) {
    case 'overview':
      return <OverviewModule setActive={setActive} />
    case 'family':
      return <FamilyModule />
    case 'ai':
      return <AiExplanationModule />
    case 'timeline':
      return <TimelineModule />
    case 'intel':
      return <IntelligenceModule />
    case 'community':
      return <CommunityModule />
    case 'library':
      return <LibraryModule />
    case 'enterprise':
      return <EnterpriseModule />
    case 'admin':
      return <AdminModule />
    case 'notifications':
      return <NotificationsModule />
    case 'analytics':
      return <AnalyticsModule />
  }
}

export default function CommandCenter({ open, onClose }: CommandCenterProps) {
  const [active, setActive] = useState<ModuleId>('overview')

  if (!open) return null

  const ActiveIcon = MODULES.find((module) => module.id === active)?.icon ?? SparklesIcon

  return (
    <div className="command-backdrop" role="presentation">
      <section className="command-shell" role="dialog" aria-modal="true" aria-label="Qalqan Command Center">
        <aside className="command-sidebar">
          <div className="command-brand">
            <span>
              <ShieldIcon className="h-6 w-6" />
            </span>
            <div>
              <strong>Qalqan</strong>
              <small>Command Center</small>
            </div>
          </div>
          <nav className="command-nav" aria-label="Command Center modules">
            {MODULES.map((module) => {
              const Icon = module.icon
              const selected = active === module.id
              return (
                <button
                  key={module.id}
                  type="button"
                  onClick={() => setActive(module.id)}
                  className={selected ? 'active' : ''}
                >
                  <Icon className="h-4 w-4" />
                  <span>{module.label}</span>
                </button>
              )
            })}
          </nav>
        </aside>

        <div className="command-main">
          <header className="command-topbar">
            <div>
              <span className="command-current-icon">
                <ActiveIcon className="h-5 w-5" />
              </span>
              <div>
                <p>Series A product layer</p>
                <h1>{MODULES.find((module) => module.id === active)?.label}</h1>
              </div>
            </div>
            <div className="command-topbar-actions">
              <span className="command-live-pill">Live demo data</span>
              <button type="button" onClick={onClose} className="command-close" aria-label="Close Command Center">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
          </header>

          <nav className="command-mobile-nav" aria-label="Command Center mobile modules">
            {MODULES.map((module) => (
              <button
                key={module.id}
                type="button"
                onClick={() => setActive(module.id)}
                className={active === module.id ? 'active' : ''}
              >
                {module.label}
              </button>
            ))}
          </nav>

          <main className="command-content">{renderModule(active, setActive)}</main>
        </div>
      </section>
    </div>
  )
}
