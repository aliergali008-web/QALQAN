import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { useApp } from '../context/AppContext'
import { useT } from '../lib/i18n'
import type { StrKey } from '../lib/i18n'
import { apiGet } from '../lib/api'
import { useEvents } from '../lib/useEvents'
import type { FamilyMember, QalqanEvent } from '../lib/types'
import BigButton from '../components/BigButton'
import Spinner from '../components/Spinner'
import {
  BellIcon,
  CheckCircleIcon,
  EditIcon,
  PhoneIcon,
  PlusIcon,
  ShieldIcon,
  TrashIcon,
  UserIcon,
  UsersIcon,
} from '../components/Icons'

const CALL_TOAST_DURATION_MS = 2200
const SIMULATED_ALERT_INTERVAL_MS = 14000
const MAX_ALERTS = 7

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

type RiskLevel = 'low' | 'medium' | 'high'
type PanelState = { kind: 'member' | 'contact'; mode: 'add' | 'edit'; id?: number } | null
type FamilyAccent = 'blue' | 'purple' | 'green' | 'orange'

interface ProtectedFamilyMember {
  id: number
  name_kk: string
  name_ru: string
  relationship: string
  phone: string
  role: 'protected' | 'guardian'
  riskScore: number
  aiMonitoring: boolean
  protectionProfile: string
  trustedContactId: number | null
  location: string
  lastActivity: string
  accent: FamilyAccent
}

interface EmergencyContact {
  id: number
  name: string
  relationship: string
  phone: string
  priority: 'Primary' | 'Backup' | 'Medical'
  responseTime: string
}

interface ProtectionAlert {
  id: number
  memberId: number | null
  title: string
  detail: string
  source: string
  time: string
  location: string
  severity: RiskLevel
  status: 'new' | 'warned' | 'resolved'
}

interface MemberFormState {
  name: string
  relationship: string
  phone: string
  location: string
  role: 'protected' | 'guardian'
  riskScore: number
  aiMonitoring: boolean
  trustedContactId: string
}

interface ContactFormState {
  name: string
  relationship: string
  phone: string
  priority: EmergencyContact['priority']
  responseTime: string
}

const DEFAULT_CONTACTS: EmergencyContact[] = [
  {
    id: 1,
    name: 'Amina Sadyk',
    relationship: 'Daughter',
    phone: '+7 701 234 55 10',
    priority: 'Primary',
    responseTime: '< 1 min',
  },
  {
    id: 2,
    name: 'Dias Omar',
    relationship: 'Son',
    phone: '+7 707 884 21 44',
    priority: 'Backup',
    responseTime: '3 min',
  },
  {
    id: 3,
    name: '112 Emergency',
    relationship: 'Emergency line',
    phone: '112',
    priority: 'Medical',
    responseTime: '24/7',
  },
]

const DEFAULT_MEMBERS: ProtectedFamilyMember[] = [
  {
    id: 1,
    name_kk: 'Aje',
    name_ru: 'Grandma Saule',
    relationship: 'Grandmother',
    phone: '+7 705 110 23 45',
    role: 'protected',
    riskScore: 72,
    aiMonitoring: true,
    protectionProfile: 'High alert',
    trustedContactId: 1,
    location: 'Almaty',
    lastActivity: '2 min ago',
    accent: 'purple',
  },
  {
    id: 2,
    name_kk: 'Ata',
    name_ru: 'Grandfather Ermek',
    relationship: 'Grandfather',
    phone: '+7 701 660 91 02',
    role: 'protected',
    riskScore: 38,
    aiMonitoring: true,
    protectionProfile: 'Standard',
    trustedContactId: 2,
    location: 'Astana',
    lastActivity: '16 min ago',
    accent: 'blue',
  },
  {
    id: 3,
    name_kk: 'Me',
    name_ru: 'Me',
    relationship: 'Guardian',
    phone: '+7 700 432 20 20',
    role: 'guardian',
    riskScore: 16,
    aiMonitoring: false,
    protectionProfile: 'Guardian only',
    trustedContactId: null,
    location: 'Almaty',
    lastActivity: 'Online now',
    accent: 'green',
  },
]

const API_MEMBER_ENRICHMENT = [
  {
    relationship: 'Grandmother',
    phone: '+7 705 110 23 45',
    riskScore: 72,
    protectionProfile: 'High alert',
    trustedContactId: 1,
    location: 'Almaty',
    lastActivity: '2 min ago',
    accent: 'purple' as FamilyAccent,
  },
  {
    relationship: 'Grandfather',
    phone: '+7 701 660 91 02',
    riskScore: 38,
    protectionProfile: 'Standard',
    trustedContactId: 2,
    location: 'Astana',
    lastActivity: '16 min ago',
    accent: 'blue' as FamilyAccent,
  },
  {
    relationship: 'Guardian',
    phone: '+7 700 432 20 20',
    riskScore: 16,
    protectionProfile: 'Guardian only',
    trustedContactId: null,
    location: 'Almaty',
    lastActivity: 'Online now',
    accent: 'green' as FamilyAccent,
  },
]

const ALERT_TEMPLATES = [
  {
    title: 'Bank security pressure detected',
    detail: 'Caller used urgent language and asked for a verification code.',
    source: 'Call screening',
    location: 'Almaty',
    severity: 'high' as RiskLevel,
  },
  {
    title: 'Suspicious SIM reissue message',
    detail: 'Text mentioned number transfer and included a short suspicious link.',
    source: 'SMS scan',
    location: 'Astana',
    severity: 'medium' as RiskLevel,
  },
  {
    title: 'New device sign-in reviewed',
    detail: 'Qalqan checked the wording and found no request for money or codes.',
    source: 'App monitor',
    location: 'Shymkent',
    severity: 'low' as RiskLevel,
  },
]

function formatMoney(amountKzt: number): string {
  const grouped = Math.round(amountKzt)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return `${grouped} KZT`
}

function formatTime(createdAtUtc: string): string {
  return createdAtUtc.slice(11, 16)
}

function getRiskLevel(score: number): RiskLevel {
  if (score >= 66) return 'high'
  if (score >= 34) return 'medium'
  return 'low'
}

function getRiskLabel(score: number): string {
  const level = getRiskLevel(score)
  if (level === 'high') return 'High'
  if (level === 'medium') return 'Medium'
  return 'Low'
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function createMemberForm(contactId: number | null = 1): MemberFormState {
  return {
    name: '',
    relationship: 'Parent',
    phone: '',
    location: 'Almaty',
    role: 'protected',
    riskScore: 24,
    aiMonitoring: true,
    trustedContactId: contactId === null ? '' : String(contactId),
  }
}

function createContactForm(): ContactFormState {
  return {
    name: '',
    relationship: 'Daughter',
    phone: '',
    priority: 'Backup',
    responseTime: '3 min',
  }
}

function enrichApiMember(member: FamilyMember, index: number): ProtectedFamilyMember {
  const enrichment = API_MEMBER_ENRICHMENT[index] ?? API_MEMBER_ENRICHMENT[API_MEMBER_ENRICHMENT.length - 1]
  return {
    ...enrichment,
    id: member.id,
    name_kk: member.name_kk,
    name_ru: member.name_ru,
    role: member.role,
    aiMonitoring: member.role === 'protected',
  }
}

function createAlert(member: ProtectedFamilyMember | null, id: number, index: number): ProtectionAlert {
  const template = ALERT_TEMPLATES[index % ALERT_TEMPLATES.length]
  return {
    id,
    memberId: member?.id ?? null,
    title: template.title,
    detail: template.detail,
    source: template.source,
    time: 'now',
    location: member?.location ?? template.location,
    severity: template.severity,
    status: 'new',
  }
}

function eventRiskLevel(event: QalqanEvent): RiskLevel {
  if (event.verdict === 'scam') return 'high'
  if (event.verdict === 'suspicious') return 'medium'
  return 'low'
}

function MemberAvatar({ member, name }: { member: ProtectedFamilyMember; name: string }) {
  return (
    <span className={`family-avatar family-avatar-${member.accent}`}>
      {getInitials(name) || <UserIcon className="h-5 w-5" />}
    </span>
  )
}

function StatusChip({ score }: { score: number }) {
  const level = getRiskLevel(score)
  return <span className={`family-chip family-chip-${level}`}>Risk {score}</span>
}

function FamilyMetricCard({
  label,
  value,
  detail,
  tone,
}: {
  label: string
  value: string
  detail: string
  tone: RiskLevel | 'blue'
}) {
  return (
    <article className={`family-metric family-metric-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  )
}

function FamilyRiskSummary({
  score,
  protectedCount,
  highRiskCount,
  monitoringCount,
}: {
  score: number
  protectedCount: number
  highRiskCount: number
  monitoringCount: number
}) {
  const level = getRiskLevel(score)
  const gaugeStyle = {
    background: `conic-gradient(var(--family-${level}) ${score * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
  } as CSSProperties

  return (
    <section className="family-risk-summary glass-panel">
      <div className="family-gauge" style={gaugeStyle}>
        <div>
          <strong>{score}</strong>
          <span>/100</span>
        </div>
      </div>
      <div className="family-risk-copy">
        <p>Family Risk Score</p>
        <h2>Risk Level <span className={`family-chip family-chip-${level}`}>{getRiskLabel(score)}</span></h2>
        <span>
          {monitoringCount} monitored profiles, {protectedCount} protected members, {highRiskCount} elevated-risk profile
          {highRiskCount === 1 ? '' : 's'}.
        </span>
      </div>
      <div className="family-sparkline" aria-hidden="true">
        <span style={{ height: '36%' }} />
        <span style={{ height: '58%' }} />
        <span style={{ height: '42%' }} />
        <span style={{ height: '74%' }} />
        <span style={{ height: '52%' }} />
        <span style={{ height: '68%' }} />
      </div>
    </section>
  )
}

function MemberCard({
  member,
  name,
  active,
  onSelect,
  onEdit,
  onDelete,
}: {
  member: ProtectedFamilyMember
  name: string
  active: boolean
  onSelect: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const level = getRiskLevel(member.riskScore)

  return (
    <article className={['family-member-card', active ? 'family-member-card-active' : ''].join(' ')}>
      <button type="button" className="family-member-select" onClick={onSelect}>
        <MemberAvatar member={member} name={name} />
        <span>
          <strong>{name}</strong>
          <small>{member.relationship}</small>
        </span>
        <StatusChip score={member.riskScore} />
        <i className={`family-risk-bar family-risk-bar-${level}`}>
          <b style={{ width: `${member.riskScore}%` }} />
        </i>
      </button>
      <div className="family-card-tools">
        <button type="button" onClick={onEdit} aria-label={`Edit ${name}`}>
          <EditIcon className="h-4 w-4" />
        </button>
        <button type="button" onClick={onDelete} aria-label={`Delete ${name}`}>
          <TrashIcon className="h-4 w-4" />
        </button>
      </div>
    </article>
  )
}

function EmergencyContactRow({
  contact,
  onCall,
  onWarn,
  onEdit,
  onDelete,
}: {
  contact: EmergencyContact
  onCall: () => void
  onWarn: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <article className="family-contact-row">
      <span className="family-contact-icon">
        <PhoneIcon className="h-5 w-5" />
      </span>
      <div>
        <strong>{contact.name}</strong>
        <small>
          {contact.phone} · {contact.relationship}
        </small>
      </div>
      <span className="family-chip family-chip-low">{contact.priority}</span>
      <div className="family-row-actions">
        <button type="button" onClick={onCall}>Call</button>
        <button type="button" onClick={onWarn}>Warn</button>
        <button type="button" onClick={onEdit} aria-label={`Edit ${contact.name}`}>
          <EditIcon className="h-4 w-4" />
        </button>
        <button type="button" onClick={onDelete} aria-label={`Delete ${contact.name}`}>
          <TrashIcon className="h-4 w-4" />
        </button>
      </div>
    </article>
  )
}

function MemberForm({
  mode,
  form,
  contacts,
  onChange,
  onCancel,
  onSubmit,
}: {
  mode: 'add' | 'edit'
  form: MemberFormState
  contacts: EmergencyContact[]
  onChange: (form: MemberFormState) => void
  onCancel: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <form className="family-editor-panel glass-panel" onSubmit={onSubmit}>
      <div className="family-section-header">
        <div>
          <p>{mode === 'add' ? 'New protected profile' : 'Update protected profile'}</p>
          <h2>{mode === 'add' ? 'Add Member' : 'Edit Member'}</h2>
        </div>
        <button type="button" className="family-close-button" onClick={onCancel}>Close</button>
      </div>

      <label>
        Full name
        <input
          required
          value={form.name}
          placeholder="Grandma Saule"
          onChange={(event) => onChange({ ...form, name: event.target.value })}
        />
      </label>
      <div className="family-form-grid">
        <label>
          Relationship
          <select
            value={form.relationship}
            onChange={(event) => onChange({ ...form, relationship: event.target.value })}
          >
            {['Grandmother', 'Grandfather', 'Parent', 'Child', 'Guardian', 'Other'].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label>
          Role
          <select
            value={form.role}
            onChange={(event) =>
              onChange({ ...form, role: event.target.value as ProtectedFamilyMember['role'] })
            }
          >
            <option value="protected">Protected</option>
            <option value="guardian">Guardian</option>
          </select>
        </label>
      </div>
      <div className="family-form-grid">
        <label>
          Phone
          <input
            value={form.phone}
            placeholder="+7 700 000 00 00"
            onChange={(event) => onChange({ ...form, phone: event.target.value })}
          />
        </label>
        <label>
          Location
          <input
            value={form.location}
            placeholder="Almaty"
            onChange={(event) => onChange({ ...form, location: event.target.value })}
          />
        </label>
      </div>
      <label>
        Trusted emergency contact
        <select
          value={form.trustedContactId}
          onChange={(event) => onChange({ ...form, trustedContactId: event.target.value })}
        >
          <option value="">No contact</option>
          {contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Risk indicator
        <div className="family-slider-row">
          <input
            type="range"
            min="0"
            max="100"
            value={form.riskScore}
            onChange={(event) => onChange({ ...form, riskScore: Number(event.target.value) })}
          />
          <span className={`family-chip family-chip-${getRiskLevel(form.riskScore)}`}>{form.riskScore}</span>
        </div>
      </label>
      <label className="family-toggle-row">
        <span>
          AI monitoring
          <small>Use Qalqan to watch scam patterns for this member.</small>
        </span>
        <span className={['family-switch', form.aiMonitoring ? 'family-switch-on' : ''].join(' ')}>
          <input
            type="checkbox"
            checked={form.aiMonitoring}
            onChange={(event) => onChange({ ...form, aiMonitoring: event.target.checked })}
          />
          <i />
        </span>
      </label>
      <BigButton className="min-h-[54px] text-base">
        {mode === 'add' ? 'Create Member' : 'Save Member'}
      </BigButton>
    </form>
  )
}

function ContactForm({
  mode,
  form,
  onChange,
  onCancel,
  onSubmit,
}: {
  mode: 'add' | 'edit'
  form: ContactFormState
  onChange: (form: ContactFormState) => void
  onCancel: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <form className="family-editor-panel glass-panel" onSubmit={onSubmit}>
      <div className="family-section-header">
        <div>
          <p>{mode === 'add' ? 'New emergency contact' : 'Update emergency contact'}</p>
          <h2>{mode === 'add' ? 'Add Contact' : 'Edit Contact'}</h2>
        </div>
        <button type="button" className="family-close-button" onClick={onCancel}>Close</button>
      </div>
      <label>
        Full name
        <input
          required
          value={form.name}
          placeholder="Amina Sadyk"
          onChange={(event) => onChange({ ...form, name: event.target.value })}
        />
      </label>
      <div className="family-form-grid">
        <label>
          Relationship
          <input
            value={form.relationship}
            placeholder="Daughter"
            onChange={(event) => onChange({ ...form, relationship: event.target.value })}
          />
        </label>
        <label>
          Priority
          <select
            value={form.priority}
            onChange={(event) =>
              onChange({ ...form, priority: event.target.value as EmergencyContact['priority'] })
            }
          >
            <option>Primary</option>
            <option>Backup</option>
            <option>Medical</option>
          </select>
        </label>
      </div>
      <div className="family-form-grid">
        <label>
          Phone
          <input
            required
            value={form.phone}
            placeholder="+7 700 000 00 00"
            onChange={(event) => onChange({ ...form, phone: event.target.value })}
          />
        </label>
        <label>
          Response time
          <input
            value={form.responseTime}
            placeholder="< 1 min"
            onChange={(event) => onChange({ ...form, responseTime: event.target.value })}
          />
        </label>
      </div>
      <BigButton className="min-h-[54px] text-base">
        {mode === 'add' ? 'Create Contact' : 'Save Contact'}
      </BigButton>
    </form>
  )
}

function ProtectionAlertCard({
  alert,
  memberName,
  onWarn,
  onResolve,
}: {
  alert: ProtectionAlert
  memberName: string
  onWarn: () => void
  onResolve: () => void
}) {
  return (
    <article className={`family-alert-card family-alert-${alert.severity}`}>
      <span className="family-alert-icon">
        <BellIcon className="h-5 w-5" />
      </span>
      <div>
        <strong>{alert.title}</strong>
        <p>{alert.detail}</p>
        <small>
          {memberName} · {alert.source} · {alert.time} · {alert.location}
        </small>
      </div>
      <span className={`family-chip family-chip-${alert.severity}`}>{alert.severity}</span>
      <div className="family-row-actions">
        <button type="button" onClick={onWarn}>{alert.status === 'warned' ? 'Warned' : 'Warn'}</button>
        <button type="button" onClick={onResolve}>Resolve</button>
      </div>
    </article>
  )
}

function EventFeedCard({ event, label }: { event: QalqanEvent; label: string }) {
  const level = eventRiskLevel(event)
  return (
    <article data-testid="feed-event" className={`family-feed-card family-alert-${level}`}>
      <div>
        <strong>{label}</strong>
        <p>{event.snippet}</p>
        <small>
          {formatTime(event.created_at)} · {formatMoney(event.money_at_risk_kzt)}
        </small>
      </div>
      <span className={`family-chip family-chip-${level}`}>{event.verdict}</span>
    </article>
  )
}

export default function FamilyPage() {
  const t = useT()
  const { lang } = useApp()
  const { events, stats, markSeen } = useEvents()
  const [members, setMembers] = useState<ProtectedFamilyMember[]>(DEFAULT_MEMBERS)
  const [contacts, setContacts] = useState<EmergencyContact[]>(DEFAULT_CONTACTS)
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(DEFAULT_MEMBERS[0].id)
  const [alerts, setAlerts] = useState<ProtectionAlert[]>([
    createAlert(DEFAULT_MEMBERS[0], 1, 0),
    createAlert(DEFAULT_MEMBERS[1], 2, 1),
    createAlert(DEFAULT_MEMBERS[2], 3, 2),
  ])
  const [panel, setPanel] = useState<PanelState>(null)
  const [memberForm, setMemberForm] = useState<MemberFormState>(() => createMemberForm(DEFAULT_CONTACTS[0]?.id ?? null))
  const [contactForm, setContactForm] = useState<ContactFormState>(() => createContactForm())
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const nextMemberIdRef = useRef(100)
  const nextContactIdRef = useRef(100)
  const nextAlertIdRef = useRef(1000)

  useEffect(() => {
    let cancelled = false
    apiGet<FamilyMember[]>('/api/family/members')
      .then((res) => {
        if (cancelled || res.length === 0) return
        setMembers(res.map((member, index) => enrichApiMember(member, index)))
      })
      .catch(() => {
        // The richer local dashboard remains usable if the seed API is unavailable.
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    markSeen()
  }, [events, markSeen])

  useEffect(() => {
    if (members.length === 0) {
      setSelectedMemberId(null)
      return
    }
    if (!selectedMemberId || !members.some((member) => member.id === selectedMemberId)) {
      setSelectedMemberId(members[0].id)
    }
  }, [members, selectedMemberId])

  useEffect(() => {
    if (members.length === 0) return
    const intervalId = setInterval(() => {
      setAlerts((current) => {
        const member = members[(current.length + nextAlertIdRef.current) % members.length]
        const next = createAlert(member, nextAlertIdRef.current, current.length)
        nextAlertIdRef.current += 1
        return [next, ...current].slice(0, MAX_ALERTS)
      })
    }, SIMULATED_ALERT_INTERVAL_MS)
    return () => clearInterval(intervalId)
  }, [members])

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current)
    }
  }, [])

  const selectedMember = useMemo(
    () => members.find((member) => member.id === selectedMemberId) ?? members[0] ?? null,
    [members, selectedMemberId],
  )

  const memberNameById = useMemo(() => {
    return new Map(members.map((member) => [member.id, lang === 'kk' ? member.name_kk : member.name_ru]))
  }, [members, lang])

  const dashboard = useMemo(() => {
    const protectedCount = members.filter((member) => member.role === 'protected').length
    const monitoringCount = members.filter((member) => member.aiMonitoring).length
    const averageRisk =
      members.length === 0
        ? 0
        : Math.round(members.reduce((total, member) => total + member.riskScore, 0) / members.length)
    const highRiskCount = members.filter((member) => getRiskLevel(member.riskScore) === 'high').length
    const activeAlertCount = alerts.filter((alert) => alert.status !== 'resolved').length
    return { protectedCount, monitoringCount, averageRisk, highRiskCount, activeAlertCount }
  }, [alerts, members])

  const trustedContact = selectedMember
    ? contacts.find((contact) => contact.id === selectedMember.trustedContactId) ?? null
    : null

  const showToast = (message: string) => {
    setToastMessage(message)
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current)
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null)
    }, CALL_TOAST_DURATION_MS)
  }

  const openAddMember = () => {
    setMemberForm(createMemberForm(contacts[0]?.id ?? null))
    setPanel({ kind: 'member', mode: 'add' })
  }

  const openEditMember = (member: ProtectedFamilyMember) => {
    setMemberForm({
      name: lang === 'kk' ? member.name_kk : member.name_ru,
      relationship: member.relationship,
      phone: member.phone,
      location: member.location,
      role: member.role,
      riskScore: member.riskScore,
      aiMonitoring: member.aiMonitoring,
      trustedContactId: member.trustedContactId === null ? '' : String(member.trustedContactId),
    })
    setPanel({ kind: 'member', mode: 'edit', id: member.id })
  }

  const openAddContact = () => {
    setContactForm(createContactForm())
    setPanel({ kind: 'contact', mode: 'add' })
  }

  const openEditContact = (contact: EmergencyContact) => {
    setContactForm({
      name: contact.name,
      relationship: contact.relationship,
      phone: contact.phone,
      priority: contact.priority,
      responseTime: contact.responseTime,
    })
    setPanel({ kind: 'contact', mode: 'edit', id: contact.id })
  }

  const handleMemberSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trustedContactId = memberForm.trustedContactId === '' ? null : Number(memberForm.trustedContactId)
    const profile = memberForm.riskScore >= 66 ? 'High alert' : memberForm.riskScore >= 34 ? 'Standard' : 'Light watch'

    if (panel?.mode === 'edit' && panel.id !== undefined) {
      setMembers((current) =>
        current.map((member) =>
          member.id === panel.id
            ? {
                ...member,
                name_kk: memberForm.name.trim(),
                name_ru: memberForm.name.trim(),
                relationship: memberForm.relationship,
                phone: memberForm.phone.trim(),
                location: memberForm.location.trim(),
                role: memberForm.role,
                riskScore: memberForm.riskScore,
                aiMonitoring: memberForm.aiMonitoring,
                protectionProfile: profile,
                trustedContactId,
              }
            : member,
        ),
      )
      showToast('Member updated.')
    } else {
      const id = nextMemberIdRef.current
      nextMemberIdRef.current += 1
      const next: ProtectedFamilyMember = {
        id,
        name_kk: memberForm.name.trim(),
        name_ru: memberForm.name.trim(),
        relationship: memberForm.relationship,
        phone: memberForm.phone.trim(),
        location: memberForm.location.trim() || 'Almaty',
        role: memberForm.role,
        riskScore: memberForm.riskScore,
        aiMonitoring: memberForm.aiMonitoring,
        protectionProfile: profile,
        trustedContactId,
        lastActivity: 'Added now',
        accent: ['blue', 'purple', 'green', 'orange'][id % 4] as FamilyAccent,
      }
      setMembers((current) => [next, ...current])
      setSelectedMemberId(id)
      showToast('Member added to Family Protection.')
    }
    setPanel(null)
  }

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (panel?.mode === 'edit' && panel.id !== undefined) {
      setContacts((current) =>
        current.map((contact) =>
          contact.id === panel.id
            ? {
                ...contact,
                name: contactForm.name.trim(),
                relationship: contactForm.relationship.trim(),
                phone: contactForm.phone.trim(),
                priority: contactForm.priority,
                responseTime: contactForm.responseTime.trim(),
              }
            : contact,
        ),
      )
      showToast('Emergency contact updated.')
    } else {
      const id = nextContactIdRef.current
      nextContactIdRef.current += 1
      setContacts((current) => [
        {
          id,
          name: contactForm.name.trim(),
          relationship: contactForm.relationship.trim(),
          phone: contactForm.phone.trim(),
          priority: contactForm.priority,
          responseTime: contactForm.responseTime.trim() || '3 min',
        },
        ...current,
      ])
      showToast('Emergency contact added.')
    }
    setPanel(null)
  }

  const handleDeleteMember = (memberId: number) => {
    const nextSelected = members.find((member) => member.id !== memberId)?.id ?? null
    setMembers((current) => current.filter((member) => member.id !== memberId))
    setAlerts((current) => current.filter((alert) => alert.memberId !== memberId))
    if (selectedMemberId === memberId) setSelectedMemberId(nextSelected)
    showToast('Member removed from local dashboard.')
  }

  const handleDeleteContact = (contactId: number) => {
    setContacts((current) => current.filter((contact) => contact.id !== contactId))
    setMembers((current) =>
      current.map((member) => (member.trustedContactId === contactId ? { ...member, trustedContactId: null } : member)),
    )
    showToast('Emergency contact removed.')
  }

  const handleManualAlert = () => {
    const alert = createAlert(selectedMember, nextAlertIdRef.current, alerts.length)
    nextAlertIdRef.current += 1
    setAlerts((current) => [alert, ...current].slice(0, MAX_ALERTS))
    showToast('Simulated real-time alert created.')
  }

  const handleCallGrandma = () => {
    const name = selectedMember ? memberNameById.get(selectedMember.id) : 'family member'
    showToast(`Calling ${name}...`)
  }

  return (
    <div className="family-protection hide-scrollbar flex flex-1 flex-col gap-4 overflow-y-auto px-5 pt-5 pb-4">
      <div className="family-page-header">
        <div>
          <p>Live family shield</p>
          <h1>Family Protection</h1>
        </div>
        <button type="button" onClick={openAddMember} className="family-add-button">
          <PlusIcon className="h-4 w-4" />
          Add
        </button>
      </div>

      {toastMessage && (
        <div role="status" aria-live="polite" className="family-toast">
          {toastMessage}
        </div>
      )}

      <FamilyRiskSummary
        score={dashboard.averageRisk}
        protectedCount={dashboard.protectedCount}
        highRiskCount={dashboard.highRiskCount}
        monitoringCount={dashboard.monitoringCount}
      />

      <div className="family-metric-grid">
        <FamilyMetricCard label="Protected" value={String(dashboard.protectedCount)} detail={`${members.length} total members`} tone="blue" />
        <FamilyMetricCard label="Live alerts" value={String(dashboard.activeAlertCount)} detail="simulated + API feed" tone="medium" />
        <FamilyMetricCard
          label={t('family_stats_blocked_label')}
          value={stats === null ? '--' : String(stats.attempts_blocked)}
          detail={t('family_stats_estimate')}
          tone="low"
        />
        <FamilyMetricCard
          label="At risk"
          value={stats === null ? '--' : formatMoney(stats.money_at_risk_kzt)}
          detail="family-wide estimate"
          tone="high"
        />
      </div>

      <section className="family-section glass-panel">
        <div className="family-section-header">
          <div>
            <p>{members.length} profiles monitored</p>
            <h2>Family Members</h2>
          </div>
          <button type="button" onClick={openAddMember} className="family-ghost-button">
            <PlusIcon className="h-4 w-4" />
            Add Member
          </button>
        </div>
        {members.length === 0 ? (
          <div className="family-empty-state">
            <UsersIcon className="h-9 w-9" />
            <strong>No family profiles yet</strong>
            <span>Add the first protected member to start monitoring alerts.</span>
          </div>
        ) : (
          <div className="family-member-rail hide-scrollbar">
            {members.map((member) => {
              const name = memberNameById.get(member.id) ?? member.name_ru
              return (
                <MemberCard
                  key={member.id}
                  member={member}
                  name={name}
                  active={selectedMember?.id === member.id}
                  onSelect={() => setSelectedMemberId(member.id)}
                  onEdit={() => openEditMember(member)}
                  onDelete={() => handleDeleteMember(member.id)}
                />
              )
            })}
          </div>
        )}
      </section>

      {panel?.kind === 'member' && (
        <MemberForm
          mode={panel.mode}
          form={memberForm}
          contacts={contacts}
          onChange={setMemberForm}
          onCancel={() => setPanel(null)}
          onSubmit={handleMemberSubmit}
        />
      )}

      {selectedMember && (
        <section className="family-profile-card glass-panel">
          <div className="family-profile-top">
            <div className="flex min-w-0 items-center gap-3">
              <MemberAvatar member={selectedMember} name={memberNameById.get(selectedMember.id) ?? selectedMember.name_ru} />
              <div className="min-w-0">
                <p>Selected profile</p>
                <h2>
                  {memberNameById.get(selectedMember.id) ?? selectedMember.name_ru}
                  <span className="sr-only"> · {selectedMember.relationship}</span>
                </h2>
                <span>{selectedMember.relationship} · {selectedMember.location}</span>
              </div>
            </div>
            <StatusChip score={selectedMember.riskScore} />
          </div>
          <div className="family-profile-grid">
            <span>
              <strong>Protection</strong>
              {selectedMember.protectionProfile}
            </span>
            <span>
              <strong>AI Monitoring</strong>
              {selectedMember.aiMonitoring ? 'Active' : 'Paused'}
            </span>
            <span>
              <strong>Emergency</strong>
              {trustedContact?.name ?? 'Not assigned'}
            </span>
            <span>
              <strong>Last activity</strong>
              {selectedMember.lastActivity}
            </span>
          </div>
          <div className="family-profile-actions">
            <BigButton onClick={handleCallGrandma} className="min-h-[54px] text-base">
              <span className="family-button-icon">
                <PhoneIcon className="h-5 w-5" />
              </span>
              Call
            </BigButton>
            <button
              type="button"
              onClick={() => {
                showToast(`Warning sent to ${memberNameById.get(selectedMember.id) ?? selectedMember.name_ru}.`)
              }}
              className="family-secondary-button"
            >
              Warn
            </button>
            <button type="button" onClick={handleManualAlert} className="family-secondary-button">
              Simulate Alert
            </button>
          </div>
        </section>
      )}

      <section className="family-section glass-panel">
        <div className="family-section-header">
          <div>
            <p>Call chain and escalation</p>
            <h2>Emergency Contacts</h2>
          </div>
          <button type="button" onClick={openAddContact} className="family-ghost-button">
            <PlusIcon className="h-4 w-4" />
            Add Contact
          </button>
        </div>
        <div className="family-contact-list">
          {contacts.map((contact) => (
            <EmergencyContactRow
              key={contact.id}
              contact={contact}
              onCall={() => showToast(`Calling ${contact.name}...`)}
              onWarn={() => showToast(`Warning sent to ${contact.name}.`)}
              onEdit={() => openEditContact(contact)}
              onDelete={() => handleDeleteContact(contact.id)}
            />
          ))}
        </div>
      </section>

      {panel?.kind === 'contact' && (
        <ContactForm
          mode={panel.mode}
          form={contactForm}
          onChange={setContactForm}
          onCancel={() => setPanel(null)}
          onSubmit={handleContactSubmit}
        />
      )}

      <section className="family-section glass-panel">
        <div className="family-section-header">
          <div>
            <p>Simulated real-time monitoring</p>
            <h2>Live Alerts</h2>
          </div>
          <button type="button" onClick={handleManualAlert} className="family-ghost-button">
            <BellIcon className="h-4 w-4" />
            Simulate
          </button>
        </div>
        <div className="family-alert-list">
          {alerts.map((alert) => (
            <ProtectionAlertCard
              key={alert.id}
              alert={alert}
              memberName={alert.memberId === null ? 'Family' : memberNameById.get(alert.memberId) ?? 'Family member'}
              onWarn={() => {
                setAlerts((current) =>
                  current.map((item) => (item.id === alert.id ? { ...item, status: 'warned' } : item)),
                )
                showToast('Family warning sent.')
              }}
              onResolve={() => {
                setAlerts((current) =>
                  current.map((item) => (item.id === alert.id ? { ...item, status: 'resolved' } : item)),
                )
              }}
            />
          ))}
        </div>
      </section>

      <section className="family-section glass-panel">
        <div className="family-section-header">
          <div>
            <p>Backend detection feed</p>
            <h2>Detected Attempts</h2>
          </div>
          {stats === null && <Spinner label={t('loading')} />}
        </div>
        <div className="family-alert-list">
          {events.length === 0 ? (
            <div className="family-empty-state">
              <ShieldIcon className="h-9 w-9" />
              <strong>{t('family_feed_empty_title')}</strong>
              <span>New scam detections will appear here automatically.</span>
            </div>
          ) : (
            events.map((event) => {
              const scamTypeKey = SCAM_TYPE_KEYS[event.scam_type] ?? 'scam_type_other_scam'
              return <EventFeedCard key={event.id} event={event} label={t(scamTypeKey)} />
            })
          )}
        </div>
      </section>

      <section className="family-section glass-panel">
        <div className="family-section-header">
          <div>
            <p>Protection rules</p>
            <h2>Safety Automations</h2>
          </div>
          <span className="family-live-pill">
            <CheckCircleIcon className="h-4 w-4" />
            Active
          </span>
        </div>
        <div className="family-rules-list">
          {[
            'Never reveal SMS or banking codes.',
            'Call the trusted contact when risk is high.',
            'Warn guardians when a caller demands secrecy.',
          ].map((rule) => (
            <span key={rule}>
              <CheckCircleIcon className="h-4 w-4" />
              {rule}
            </span>
          ))}
        </div>
      </section>
    </div>
  )
}
