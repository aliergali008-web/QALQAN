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

// Mirrors backend/app/schemas.py AudioCheckResponse — response of
// POST /api/check/audio.
export interface AudioCheckResponse {
  transcript: string
  language: string
  result: ClassificationResult
}

// Mirrors backend/app/services/call_agent.py `start()` — response of
// POST /api/call/start.
export interface CallStartResponse {
  session_id: string
  greeting_ru: string
  greeting_kk: string
}

// Mirrors backend/app/services/call_agent.py `demo_turn()`/`live_turn()` —
// response of POST /api/call/turn. `result` is non-null only when
// `end_call` is true (the final turn).
export interface CallTurnResponse {
  caller_text: string
  caller_audio: string | null
  agent_reply: string
  agent_reply_kk: string
  verdict_so_far: Verdict
  end_call: boolean
  turn: number
  result: ClassificationResult | null
}
