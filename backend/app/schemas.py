from typing import Literal

from pydantic import BaseModel, Field

Verdict = Literal["scam", "suspicious", "safe"]

SCAM_TYPES = [
    "fake_bank_security",
    "sim_reissue",
    "otp_phishing",
    "fake_authority",
    "fake_courier",
    "kaspi_payout",
    "relative_trouble",
    "investment_pyramid",
    "other_scam",
    "none",
]


class ClassificationResult(BaseModel):
    verdict: Verdict
    confidence: int = Field(ge=0, le=100)
    scam_type: str = "none"
    matched_pattern: str = ""
    dangerous_phrases: list[str] = []
    explanation_kk: str
    explanation_ru: str
    advice_kk: str
    advice_ru: str
    source: Literal["live", "cache", "heuristic"] = "live"


class TextCheckRequest(BaseModel):
    text: str = Field(min_length=1, max_length=8000)


class AudioCheckResponse(BaseModel):
    transcript: str
    language: str
    result: ClassificationResult


class FamilyMember(BaseModel):
    id: int
    name_kk: str
    name_ru: str
    role: Literal["protected", "guardian"]
    avatar_emoji: str


class Event(BaseModel):
    id: int
    created_at: str
    source: Literal["text", "audio", "call"]
    verdict: Verdict
    confidence: int
    scam_type: str
    snippet: str
    money_at_risk_kzt: int
    member_id: int | None = None


class EventsResponse(BaseModel):
    events: list[Event]
    latest_id: int


class StatsResponse(BaseModel):
    attempts_blocked: int
    money_at_risk_kzt: int
    last_event_at: str | None
