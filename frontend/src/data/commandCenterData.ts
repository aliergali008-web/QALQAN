import type { ScamType } from '../lib/types'

export type ProtectionStatus = 'Protected' | 'Watching' | 'Paused'
export type ModerationStatus = 'Pending' | 'Verified' | 'Rejected' | 'Needs Review'

export interface CommandFamilyMember {
  id: number
  name: string
  initials: string
  relationship: string
  language: string
  emergencyPhone: string
  aiProtection: boolean
  protectionStatus: ProtectionStatus
  riskLevel: number
  lastAnalysis: string
  blockedScams: number
}

export interface ScamPattern {
  id: string
  label: string
  description: string
  severity: 'High' | 'Medium' | 'Low'
}

export interface TimelineStep {
  label: string
  detail: string
  status: 'done' | 'active' | 'queued'
}

export interface CityRisk {
  city: string
  region: string
  risk: number
  cases: number
  trend: string
  x: number
  y: number
  blocked: number
  lossKzt: number
  topScam: string
  velocity: string
  severity: 'Critical' | 'High' | 'Elevated' | 'Guarded'
}

export interface NationalCategoryTrend {
  id: string
  type: ScamType | string
  label: string
  value: number
  delta: string
  activeCities: number
  description: string
  color: string
}

export interface NationalTimelineItem {
  id: string
  time: string
  city: string
  title: string
  description: string
  category: string
  severity: 'Critical' | 'High' | 'Medium'
  source: string
}

export interface CommunityReport {
  id: number
  category: string
  value: string
  description: string
  location: string
  status: ModerationStatus
  reporter: string
  submittedAt: string
  lastActivity: string
  riskScore: number
  trendScore: number
  evidenceCount: number
  disputes: number
  confirmations: number
  likes: number
  bookmarked: boolean
  tags: string[]
}

export interface LibraryArticle {
  id: string
  category: string
  overview: string
  examples: string[]
  warningSigns: string[]
  commonPhrases: string[]
  protectionTips: string[]
  faq: string
}

export interface NotificationItem {
  id: number
  type: string
  title: string
  body: string
  time: string
  unread: boolean
}

export type EnterpriseSectorId = 'all' | 'banks' | 'telecom' | 'insurers' | 'government'
export type EnterpriseSeverity = 'Low' | 'Medium' | 'High' | 'Critical'
export type EnterpriseIncidentStatus = 'New' | 'Investigating' | 'Blocked' | 'Mitigated'

export interface EnterpriseSector {
  id: Exclude<EnterpriseSectorId, 'all'>
  label: string
  shortLabel: string
  accent: string
  threats: number
  highSeverity: number
  blocked: number
  mitigationRate: number
  activeIncidents: number
  financialExposureKzt: number
  trend: number
}

export interface EnterpriseDailyThreat {
  date: string
  sector: Exclude<EnterpriseSectorId, 'all'>
  total: number
  high: number
  blocked: number
}

export interface EnterpriseAttackMethod {
  id: string
  label: string
  color: string
  counts: Record<Exclude<EnterpriseSectorId, 'all'>, number>
}

export interface EnterpriseRegion {
  city: string
  threats: Record<Exclude<EnterpriseSectorId, 'all'>, number>
  highSeverity: number
  trend: number
  x: number
  y: number
}

export interface EnterpriseIncident {
  id: string
  time: string
  severity: EnterpriseSeverity
  incident: string
  sector: Exclude<EnterpriseSectorId, 'all'>
  status: EnterpriseIncidentStatus
  region: string
  method: string
  exposureKzt: number
}

export const initialFamilyMembers: CommandFamilyMember[] = [
  {
    id: 1,
    name: 'Aigul Apa',
    initials: 'AA',
    relationship: 'Grandmother',
    language: 'Kazakh',
    emergencyPhone: '+7 701 555 0142',
    aiProtection: true,
    protectionStatus: 'Protected',
    riskLevel: 82,
    lastAnalysis: '2 min ago',
    blockedScams: 7,
  },
  {
    id: 2,
    name: 'Serik Ata',
    initials: 'SA',
    relationship: 'Grandfather',
    language: 'Russian',
    emergencyPhone: '+7 702 444 0198',
    aiProtection: true,
    protectionStatus: 'Watching',
    riskLevel: 48,
    lastAnalysis: '18 min ago',
    blockedScams: 3,
  },
  {
    id: 3,
    name: 'Dana',
    initials: 'DA',
    relationship: 'Mother',
    language: 'Kazakh',
    emergencyPhone: '+7 777 222 0177',
    aiProtection: true,
    protectionStatus: 'Protected',
    riskLevel: 18,
    lastAnalysis: 'Today',
    blockedScams: 11,
  },
]

export const scamPatterns: ScamPattern[] = [
  {
    id: 'otp',
    label: 'Requested OTP',
    description: 'Caller asks for one-time codes, SMS numbers, or confirmation digits.',
    severity: 'High',
  },
  {
    id: 'urgency',
    label: 'Urgency',
    description: 'Threatens immediate account loss, blocked SIM, arrest, or transfer deadline.',
    severity: 'High',
  },
  {
    id: 'police',
    label: 'Fake Police',
    description: 'Pretends to represent police, security service, or financial monitoring.',
    severity: 'High',
  },
  {
    id: 'kaspi',
    label: 'Kaspi Impersonation',
    description: 'Uses bank vocabulary to request credentials, codes, or safe-account transfers.',
    severity: 'Medium',
  },
  {
    id: 'sim',
    label: 'SIM Renewal',
    description: 'Claims the phone number will expire without voice confirmation.',
    severity: 'Medium',
  },
  {
    id: 'government',
    label: 'Government Threat',
    description: 'Uses official-sounding pressure to force a fast decision.',
    severity: 'Medium',
  },
]

export const timelineSteps: TimelineStep[] = [
  { label: 'Incoming Call', detail: 'Unknown caller reaches protected family member.', status: 'done' },
  { label: 'Voice Recorded', detail: 'Local call audio is captured with consent controls.', status: 'done' },
  { label: 'Speech Transcribed', detail: 'Conversation is transformed into searchable text.', status: 'done' },
  { label: 'AI Analysis', detail: 'Language, intent, scam type, and pressure patterns are scored.', status: 'active' },
  { label: 'Threat Detected', detail: 'Risk threshold crossed by OTP and bank impersonation signals.', status: 'queued' },
  { label: 'User Warned', detail: 'Qalqan interrupts with a clear warning and next action.', status: 'queued' },
  { label: 'Family Alerted', detail: 'Guardians receive call, warning, and details buttons.', status: 'queued' },
  { label: 'Report Generated', detail: 'Case package is ready for community or enterprise review.', status: 'queued' },
]

export const cityRisks: CityRisk[] = [
  {
    city: 'Almaty',
    region: 'South-east financial hub',
    risk: 86,
    cases: 1240,
    trend: '+18%',
    x: 30,
    y: 67,
    blocked: 842,
    lossKzt: 184000000,
    topScam: 'Bank security calls',
    velocity: 'Rising fast',
    severity: 'Critical',
  },
  {
    city: 'Astana',
    region: 'Capital corridor',
    risk: 79,
    cases: 980,
    trend: '+11%',
    x: 58,
    y: 35,
    blocked: 611,
    lossKzt: 131000000,
    topScam: 'Fake authority scripts',
    velocity: 'Elevated',
    severity: 'High',
  },
  {
    city: 'Shymkent',
    region: 'Southern metro',
    risk: 68,
    cases: 640,
    trend: '+7%',
    x: 46,
    y: 75,
    blocked: 384,
    lossKzt: 76000000,
    topScam: 'OTP phishing links',
    velocity: 'Steady climb',
    severity: 'Elevated',
  },
  {
    city: 'Karaganda',
    region: 'Central industrial belt',
    risk: 55,
    cases: 410,
    trend: '-3%',
    x: 47,
    y: 47,
    blocked: 301,
    lossKzt: 39000000,
    topScam: 'Courier escrow',
    velocity: 'Cooling',
    severity: 'Guarded',
  },
  {
    city: 'Aktobe',
    region: 'Western gateway',
    risk: 49,
    cases: 330,
    trend: '+4%',
    x: 22,
    y: 51,
    blocked: 197,
    lossKzt: 24000000,
    topScam: 'SIM renewal SMS',
    velocity: 'Watching',
    severity: 'Guarded',
  },
  {
    city: 'Atyrau',
    region: 'Caspian energy region',
    risk: 62,
    cases: 520,
    trend: '+13%',
    x: 14,
    y: 62,
    blocked: 331,
    lossKzt: 69000000,
    topScam: 'Investment groups',
    velocity: 'Rising',
    severity: 'Elevated',
  },
  {
    city: 'Pavlodar',
    region: 'Northern industrial region',
    risk: 57,
    cases: 388,
    trend: '+6%',
    x: 70,
    y: 30,
    blocked: 244,
    lossKzt: 33000000,
    topScam: 'Marketplace delivery links',
    velocity: 'Monitoring',
    severity: 'Guarded',
  },
  {
    city: 'Oskemen',
    region: 'Eastern border region',
    risk: 64,
    cases: 462,
    trend: '+9%',
    x: 82,
    y: 48,
    blocked: 289,
    lossKzt: 47000000,
    topScam: 'Remote access support',
    velocity: 'Rising',
    severity: 'Elevated',
  },
]

export const topCategories: Array<{ type: ScamType | string; label: string; value: number }> = [
  { type: 'fake_bank_security', label: 'Bank security', value: 36 },
  { type: 'sim_reissue', label: 'SIM renewal', value: 24 },
  { type: 'otp_phishing', label: 'OTP phishing', value: 18 },
  { type: 'fake_authority', label: 'Fake police', value: 14 },
  { type: 'investment_pyramid', label: 'Investments', value: 8 },
]

export const nationalCategoryTrends: NationalCategoryTrend[] = [
  {
    id: 'bank-security',
    type: 'fake_bank_security',
    label: 'Bank security calls',
    value: 36,
    delta: '+18%',
    activeCities: 7,
    description: 'Impersonates fraud departments and pushes safe-account transfers.',
    color: '#7c5cff',
  },
  {
    id: 'sim-renewal',
    type: 'sim_reissue',
    label: 'SIM renewal',
    value: 24,
    delta: '+12%',
    activeCities: 5,
    description: 'Claims a phone number expires unless a code is shared immediately.',
    color: '#2f7dff',
  },
  {
    id: 'otp-phishing',
    type: 'otp_phishing',
    label: 'OTP phishing',
    value: 18,
    delta: '+9%',
    activeCities: 6,
    description: 'Harvests SMS or app confirmation codes through links and voice calls.',
    color: '#4edea3',
  },
  {
    id: 'fake-authority',
    type: 'fake_authority',
    label: 'Fake police',
    value: 14,
    delta: '+7%',
    activeCities: 4,
    description: 'Uses criminal case pressure, secrecy, and official-sounding language.',
    color: '#ff516a',
  },
  {
    id: 'investment',
    type: 'investment_pyramid',
    label: 'Investment groups',
    value: 8,
    delta: '+5%',
    activeCities: 3,
    description: 'Promises guaranteed yield and blocks withdrawals until another payment.',
    color: '#f8c471',
  },
]

export const nationalScamTimeline: NationalTimelineItem[] = [
  {
    id: 'nat-001',
    time: '09:12',
    city: 'Almaty',
    title: 'Bank impersonation spike',
    description: '42 matching reports used the same safe-account script within 30 minutes.',
    category: 'Bank security calls',
    severity: 'Critical',
    source: 'Community + AI voice match',
  },
  {
    id: 'nat-002',
    time: '10:28',
    city: 'Astana',
    title: 'Fake prosecutor script detected',
    description: 'New Russian-language pressure phrase appeared in live call transcripts.',
    category: 'Fake authority',
    severity: 'High',
    source: 'Live call screening',
  },
  {
    id: 'nat-003',
    time: '11:04',
    city: 'Atyrau',
    title: 'Investment group escalation',
    description: 'Telegram reports increased after a fake withdrawal fee campaign.',
    category: 'Investment groups',
    severity: 'High',
    source: 'Community reports',
  },
  {
    id: 'nat-004',
    time: '12:31',
    city: 'Aktobe',
    title: 'SIM renewal SMS cluster',
    description: 'Five domains share the same SMS template and code capture flow.',
    category: 'SIM renewal',
    severity: 'Medium',
    source: 'Link scanner',
  },
  {
    id: 'nat-005',
    time: '13:46',
    city: 'Oskemen',
    title: 'Remote access support attempt',
    description: 'Scammers are asking victims to install screen-sharing apps during calls.',
    category: 'Remote access',
    severity: 'High',
    source: 'Family alerts',
  },
]

export const initialCommunityReports: CommunityReport[] = [
  {
    id: 101,
    category: 'Phone number',
    value: '+7 705 009 4411',
    description: 'Caller claimed my Kaspi account was under criminal investigation.',
    location: 'Almaty',
    status: 'Verified',
    reporter: 'Aigerim K.',
    submittedAt: '12 min ago',
    lastActivity: '2 min ago',
    riskScore: 94,
    trendScore: 98,
    evidenceCount: 6,
    disputes: 0,
    confirmations: 42,
    likes: 91,
    bookmarked: true,
    tags: ['Bank impersonation', 'OTP request', 'Kazakh/Russian'],
  },
  {
    id: 102,
    category: 'SMS',
    value: 'sim-renewal.kz/secure',
    description: 'SMS says number will expire today unless I enter a code.',
    location: 'Astana',
    status: 'Pending',
    reporter: 'Serik M.',
    submittedAt: '24 min ago',
    lastActivity: '7 min ago',
    riskScore: 72,
    trendScore: 84,
    evidenceCount: 2,
    disputes: 1,
    confirmations: 9,
    likes: 21,
    bookmarked: false,
    tags: ['SIM renewal', 'SMS link', 'Code harvesting'],
  },
  {
    id: 103,
    category: 'Website',
    value: 'kaspi-support-check.com',
    description: 'Fake portal asks users to verify card details and upload identity photos.',
    location: 'Shymkent',
    status: 'Needs Review',
    reporter: 'Moderator Bot',
    submittedAt: '41 min ago',
    lastActivity: '18 min ago',
    riskScore: 89,
    trendScore: 77,
    evidenceCount: 4,
    disputes: 3,
    confirmations: 17,
    likes: 38,
    bookmarked: false,
    tags: ['Fake bank portal', 'Identity theft', 'Needs merge check'],
  },
  {
    id: 104,
    category: 'Voice recording',
    value: 'Police courier refund call',
    description: 'Caller used a police investigation story and asked the victim to keep family members away.',
    location: 'Karaganda',
    status: 'Verified',
    reporter: 'Dana R.',
    submittedAt: '1h ago',
    lastActivity: '31 min ago',
    riskScore: 91,
    trendScore: 72,
    evidenceCount: 5,
    disputes: 0,
    confirmations: 28,
    likes: 44,
    bookmarked: false,
    tags: ['Fake police', 'Secrecy pressure', 'Voice sample'],
  },
  {
    id: 105,
    category: 'Marketplace',
    value: 'Courier escrow buyer',
    description: 'Buyer sends a link to receive money outside the marketplace chat.',
    location: 'Aktobe',
    status: 'Rejected',
    reporter: 'Nurlan S.',
    submittedAt: '2h ago',
    lastActivity: '1h ago',
    riskScore: 36,
    trendScore: 24,
    evidenceCount: 1,
    disputes: 7,
    confirmations: 3,
    likes: 8,
    bookmarked: false,
    tags: ['Duplicate', 'Marketplace', 'Escrow link'],
  },
  {
    id: 106,
    category: 'Investment',
    value: 'AI trading bonus group',
    description: 'Telegram group promises guaranteed returns and demands a top-up before withdrawal.',
    location: 'Atyrau',
    status: 'Pending',
    reporter: 'Community Watch',
    submittedAt: '3h ago',
    lastActivity: '47 min ago',
    riskScore: 78,
    trendScore: 63,
    evidenceCount: 3,
    disputes: 0,
    confirmations: 12,
    likes: 33,
    bookmarked: true,
    tags: ['Investment', 'Telegram', 'Withdrawal fee'],
  },
]

export const libraryArticles: LibraryArticle[] = [
  {
    id: 'bank',
    category: 'Bank scams',
    overview: 'Fraudsters impersonate bank security teams and push victims to move money or reveal codes.',
    examples: ['Suspicious transfer detected', 'Move funds to a safe account', 'Read the SMS code'],
    warningSigns: ['Urgent financial threat', 'Request for OTP', 'No official app confirmation'],
    commonPhrases: ['This call is recorded by security', 'Your card is compromised', 'Do not tell anyone'],
    protectionTips: ['Hang up and call the bank app number', 'Never share SMS codes', 'Ask a family guardian first'],
    faq: 'Real bank staff never ask for OTP codes or demand urgent safe-account transfers.',
  },
  {
    id: 'sim',
    category: 'SIM scams',
    overview: 'Attackers claim a SIM card is expiring or being reissued to capture identity and SMS codes.',
    examples: ['Your number expires today', 'Confirm identity by SMS', 'Operator support callback'],
    warningSigns: ['Same-day deadline', 'Code request', 'Unofficial website'],
    commonPhrases: ['Extension is free', 'Say the code aloud', 'Your number will be blocked'],
    protectionTips: ['Use official operator app', 'Do not dictate codes', 'Warn older relatives'],
    faq: 'Mobile operators do not need your banking SMS code to keep a number active.',
  },
  {
    id: 'police',
    category: 'Police scams',
    overview: 'Scammers create fear by pretending to be police, prosecutors, or national security officers.',
    examples: ['Criminal case opened', 'Secret operation', 'Funds must be protected'],
    warningSigns: ['Secrecy demand', 'Threat of arrest', 'Pressure not to call family'],
    commonPhrases: ['This is confidential', 'You are a witness', 'Do not disconnect'],
    protectionTips: ['End the call', 'Call official numbers', 'Save evidence for reporting'],
    faq: 'Real law enforcement does not ask citizens to transfer money during a phone call.',
  },
  {
    id: 'courier',
    category: 'Courier scams',
    overview: 'Courier scams use fake delivery links, customs fees, and identity checks to steal payment data.',
    examples: ['Package held', 'Pay 490 KZT fee', 'Confirm delivery address'],
    warningSigns: ['Shortened link', 'Small fee urgency', 'Card data request'],
    commonPhrases: ['Last delivery attempt', 'Customs hold', 'Confirm now'],
    protectionTips: ['Open courier app manually', 'Do not use SMS links', 'Check tracking number'],
    faq: 'Small delivery fees can be a gateway to card theft.',
  },
  {
    id: 'marketplace',
    category: 'Marketplace scams',
    overview: 'Fraudsters target buyers and sellers through fake payment links and courier escrow claims.',
    examples: ['Buyer already paid', 'Receive money through link', 'Courier escrow'],
    warningSigns: ['Payment link outside app', 'Overpayment', 'Remote support'],
    commonPhrases: ['Click to receive funds', 'Safe transaction', 'Courier will pick up'],
    protectionTips: ['Stay inside marketplace chat', 'Never enter card to receive money', 'Meet safely'],
    faq: 'Receiving money should not require entering full card credentials.',
  },
  {
    id: 'investment',
    category: 'Investment scams',
    overview: 'Scammers promise guaranteed returns, celebrity endorsements, or state-backed programs.',
    examples: ['AI trading platform', 'Guaranteed 30% monthly', 'Limited government quota'],
    warningSigns: ['Guaranteed profit', 'Crypto deposit', 'Withdrawal fee'],
    commonPhrases: ['Only today', 'Your manager is waiting', 'Top up to withdraw'],
    protectionTips: ['Check regulator lists', 'Avoid pressure deposits', 'Discuss with family'],
    faq: 'A real investment cannot guarantee high returns without risk.',
  },
]

export const notifications: NotificationItem[] = [
  {
    id: 1,
    type: 'Family Alert',
    title: 'Grandma may be talking to a scammer',
    body: 'High-risk bank security call detected. Guardian actions are ready.',
    time: 'Now',
    unread: true,
  },
  {
    id: 2,
    type: 'Weekly Report',
    title: '12 scans protected your family this week',
    body: 'Estimated 1.2M KZT protected across text, call, and audio checks.',
    time: '1h ago',
    unread: true,
  },
  {
    id: 3,
    type: 'Community Verification',
    title: 'Your report was verified',
    body: '+7 705 009 4411 is now marked as a verified scam source.',
    time: 'Yesterday',
    unread: false,
  },
]

export const enterpriseSectors: EnterpriseSector[] = [
  {
    id: 'banks',
    label: 'Banks',
    shortLabel: 'Banking',
    accent: '#4d8eff',
    threats: 12842,
    highSeverity: 1352,
    blocked: 10231,
    mitigationRate: 79.7,
    activeIncidents: 213,
    financialExposureKzt: 842000000,
    trend: 18.6,
  },
  {
    id: 'telecom',
    label: 'Telecom',
    shortLabel: 'Operators',
    accent: '#35d2df',
    threats: 9753,
    highSeverity: 928,
    blocked: 8148,
    mitigationRate: 83.5,
    activeIncidents: 146,
    financialExposureKzt: 420000000,
    trend: 14.2,
  },
  {
    id: 'insurers',
    label: 'Insurers',
    shortLabel: 'Insurance',
    accent: '#9b65ff',
    threats: 6421,
    highSeverity: 614,
    blocked: 4936,
    mitigationRate: 76.9,
    activeIncidents: 88,
    financialExposureKzt: 216000000,
    trend: 11.3,
  },
  {
    id: 'government',
    label: 'Government',
    shortLabel: 'Agencies',
    accent: '#f7a536',
    threats: 4287,
    highSeverity: 302,
    blocked: 3761,
    mitigationRate: 87.7,
    activeIncidents: 51,
    financialExposureKzt: 128000000,
    trend: -3.6,
  },
]

export const enterpriseDailyThreats: EnterpriseDailyThreat[] = [
  { date: 'May 12', sector: 'banks', total: 1020, high: 92, blocked: 838 },
  { date: 'May 13', sector: 'banks', total: 1680, high: 244, blocked: 1392 },
  { date: 'May 14', sector: 'banks', total: 1560, high: 178, blocked: 1287 },
  { date: 'May 15', sector: 'banks', total: 2048, high: 252, blocked: 1654 },
  { date: 'May 16', sector: 'banks', total: 1266, high: 153, blocked: 1048 },
  { date: 'May 17', sector: 'banks', total: 1514, high: 218, blocked: 1229 },
  { date: 'May 18', sector: 'banks', total: 2240, high: 276, blocked: 1831 },
  { date: 'May 12', sector: 'telecom', total: 760, high: 72, blocked: 638 },
  { date: 'May 13', sector: 'telecom', total: 1144, high: 110, blocked: 981 },
  { date: 'May 14', sector: 'telecom', total: 1320, high: 142, blocked: 1098 },
  { date: 'May 15', sector: 'telecom', total: 1198, high: 98, blocked: 1012 },
  { date: 'May 16', sector: 'telecom', total: 1544, high: 168, blocked: 1290 },
  { date: 'May 17', sector: 'telecom', total: 1430, high: 137, blocked: 1204 },
  { date: 'May 18', sector: 'telecom', total: 1710, high: 201, blocked: 1411 },
  { date: 'May 12', sector: 'insurers', total: 488, high: 41, blocked: 358 },
  { date: 'May 13', sector: 'insurers', total: 766, high: 75, blocked: 573 },
  { date: 'May 14', sector: 'insurers', total: 642, high: 58, blocked: 489 },
  { date: 'May 15', sector: 'insurers', total: 934, high: 96, blocked: 718 },
  { date: 'May 16', sector: 'insurers', total: 814, high: 79, blocked: 612 },
  { date: 'May 17', sector: 'insurers', total: 1024, high: 112, blocked: 786 },
  { date: 'May 18', sector: 'insurers', total: 1186, high: 143, blocked: 904 },
  { date: 'May 12', sector: 'government', total: 346, high: 28, blocked: 308 },
  { date: 'May 13', sector: 'government', total: 422, high: 36, blocked: 376 },
  { date: 'May 14', sector: 'government', total: 598, high: 47, blocked: 538 },
  { date: 'May 15', sector: 'government', total: 511, high: 31, blocked: 461 },
  { date: 'May 16', sector: 'government', total: 652, high: 58, blocked: 574 },
  { date: 'May 17', sector: 'government', total: 566, high: 42, blocked: 496 },
  { date: 'May 18', sector: 'government', total: 706, high: 60, blocked: 628 },
]

export const enterpriseAttackMethods: EnterpriseAttackMethod[] = [
  {
    id: 'phishing',
    label: 'Phishing',
    color: '#ff516a',
    counts: { banks: 4714, telecom: 2105, insurers: 1742, government: 918 },
  },
  {
    id: 'malware',
    label: 'Malware',
    color: '#f8a63a',
    counts: { banks: 3095, telecom: 1488, insurers: 952, government: 726 },
  },
  {
    id: 'credential',
    label: 'Credential stuffing',
    color: '#8f6dff',
    counts: { banks: 2286, telecom: 1246, insurers: 1066, government: 642 },
  },
  {
    id: 'ddos',
    label: 'DDoS',
    color: '#4d8eff',
    counts: { banks: 1476, telecom: 3564, insurers: 496, government: 1322 },
  },
  {
    id: 'social',
    label: 'Social engineering',
    color: '#35d2df',
    counts: { banks: 786, telecom: 845, insurers: 1540, government: 509 },
  },
  {
    id: 'insider',
    label: 'Insider misuse',
    color: '#7f8fa6',
    counts: { banks: 485, telecom: 505, insurers: 625, government: 170 },
  },
]

export const enterpriseRegions: EnterpriseRegion[] = [
  {
    city: 'Almaty',
    threats: { banks: 3257, telecom: 2254, insurers: 1512, government: 702 },
    highSeverity: 624,
    trend: 22.4,
    x: 30,
    y: 70,
  },
  {
    city: 'Astana',
    threats: { banks: 2381, telecom: 2048, insurers: 1288, government: 951 },
    highSeverity: 492,
    trend: 16.7,
    x: 58,
    y: 38,
  },
  {
    city: 'Shymkent',
    threats: { banks: 1642, telecom: 1190, insurers: 846, government: 406 },
    highSeverity: 287,
    trend: 20.1,
    x: 42,
    y: 78,
  },
  {
    city: 'Karaganda',
    threats: { banks: 1226, telecom: 960, insurers: 548, government: 512 },
    highSeverity: 206,
    trend: 13.2,
    x: 52,
    y: 52,
  },
  {
    city: 'Aktobe',
    threats: { banks: 987, telecom: 801, insurers: 394, government: 308 },
    highSeverity: 132,
    trend: 14.8,
    x: 22,
    y: 52,
  },
  {
    city: 'Atyrau',
    threats: { banks: 845, telecom: 640, insurers: 282, government: 202 },
    highSeverity: 92,
    trend: -2.3,
    x: 15,
    y: 63,
  },
  {
    city: 'Other regions',
    threats: { banks: 2504, telecom: 1860, insurers: 1551, government: 1206 },
    highSeverity: 363,
    trend: 10.5,
    x: 72,
    y: 58,
  },
]

export const enterpriseIncidents: EnterpriseIncident[] = [
  {
    id: 'inc-1024',
    time: '10:24',
    severity: 'Critical',
    incident: 'Fake bank portal detected',
    sector: 'banks',
    status: 'Blocked',
    region: 'Almaty',
    method: 'Phishing',
    exposureKzt: 118000000,
  },
  {
    id: 'inc-1023',
    time: '10:23',
    severity: 'High',
    incident: 'Trojan activity on endpoint',
    sector: 'telecom',
    status: 'Investigating',
    region: 'Astana',
    method: 'Malware',
    exposureKzt: 62000000,
  },
  {
    id: 'inc-1022',
    time: '10:22',
    severity: 'High',
    incident: 'Brute force login attempt',
    sector: 'banks',
    status: 'Blocked',
    region: 'Karaganda',
    method: 'Credential stuffing',
    exposureKzt: 94000000,
  },
  {
    id: 'inc-1021',
    time: '10:21',
    severity: 'Medium',
    incident: 'Claims portal scraping burst',
    sector: 'insurers',
    status: 'Investigating',
    region: 'Shymkent',
    method: 'Social engineering',
    exposureKzt: 26000000,
  },
  {
    id: 'inc-1020',
    time: '10:20',
    severity: 'Medium',
    incident: 'Suspicious public-service login',
    sector: 'government',
    status: 'New',
    region: 'Astana',
    method: 'Credential stuffing',
    exposureKzt: 19000000,
  },
  {
    id: 'inc-1019',
    time: '10:18',
    severity: 'Low',
    incident: 'DDoS attempt blocked at edge',
    sector: 'government',
    status: 'Mitigated',
    region: 'Atyrau',
    method: 'DDoS',
    exposureKzt: 9000000,
  },
  {
    id: 'inc-1018',
    time: '10:17',
    severity: 'High',
    incident: 'SIM swap social-engineering cluster',
    sector: 'telecom',
    status: 'Blocked',
    region: 'Almaty',
    method: 'Social engineering',
    exposureKzt: 57000000,
  },
  {
    id: 'inc-1017',
    time: '10:14',
    severity: 'Medium',
    incident: 'Policy phishing campaign',
    sector: 'insurers',
    status: 'Blocked',
    region: 'Aktobe',
    method: 'Phishing',
    exposureKzt: 32000000,
  },
]
