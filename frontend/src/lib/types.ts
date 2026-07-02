// Mirrors backend/app/schemas.py — keep in sync with the API contract.

export type Verdict = 'scam' | 'suspicious' | 'safe'

export type ScamType =
  | 'fake_bank_security'
  | 'sim_reissue'
  | 'otp_phishing'
  | 'fake_authority'
  | 'fake_courier'
  | 'kaspi_payout'
  | 'relative_trouble'
  | 'investment_pyramid'
  | 'other_scam'
  | 'none'

export interface ClassificationResult {
  verdict: Verdict
  confidence: number
  scam_type: ScamType | string
  matched_pattern: string
  dangerous_phrases: string[]
  explanation_kk: string
  explanation_ru: string
  advice_kk: string
  advice_ru: string
  source: 'live' | 'cache' | 'heuristic'
}

export interface QalqanEvent {
  id: number
  created_at: string
  source: 'text' | 'audio' | 'call'
  verdict: Verdict
  confidence: number
  scam_type: ScamType | string
  snippet: string
  money_at_risk_kzt: number
  member_id: number | null
}

export interface StatsResponse {
  attempts_blocked: number
  money_at_risk_kzt: number
  last_event_at: string | null
}

export interface FamilyMember {
  id: number
  name_kk: string
  name_ru: string
  role: 'protected' | 'guardian'
  avatar_emoji: string
}

export interface EventsResponse {
  events: QalqanEvent[]
  latest_id: number
}
