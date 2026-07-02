"""Event feed: every non-safe verdict becomes an event on the protected member.

money_at_risk_kzt is a hardcoded per-scheme average (labelled "estimate" in the
UI) — intentionally not an AI feature.
"""

import logging
import sqlite3

from .. import db
from ..schemas import ClassificationResult, Event, StatsResponse

logger = logging.getLogger("qalqan.events")

# Rough average loss per scheme in KZT, for the "money at risk" stat.
MONEY_AT_RISK_KZT = {
    "fake_bank_security": 900_000,
    "sim_reissue": 1_500_000,
    "otp_phishing": 700_000,
    "fake_authority": 1_200_000,
    "fake_courier": 150_000,
    "kaspi_payout": 300_000,
    "relative_trouble": 400_000,
    "investment_pyramid": 2_000_000,
    "other_scam": 500_000,
    "none": 0,
}

# Grandma is the default protected member in the demo narrative.
DEFAULT_PROTECTED_MEMBER_ID = 1


def write_event(source: str, result: ClassificationResult, snippet: str,
                member_id: int = DEFAULT_PROTECTED_MEMBER_ID) -> int | None:
    """Persist an event for scam/suspicious verdicts. Returns event id or None."""
    if result.verdict == "safe":
        return None
    money = MONEY_AT_RISK_KZT.get(result.scam_type, MONEY_AT_RISK_KZT["other_scam"])
    if result.verdict == "suspicious":
        money = money // 2
    try:
        with db.get_conn() as conn:
            cur = conn.execute(
                """INSERT INTO events (source, verdict, confidence, scam_type, snippet,
                                       money_at_risk_kzt, member_id, payload_json)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (source, result.verdict, result.confidence, result.scam_type,
                 snippet[:120], money, member_id, result.model_dump_json()),
            )
            return cur.lastrowid
    except sqlite3.Error as exc:
        # A feed hiccup must never take the verdict down with it on stage.
        logger.error("event write failed (%s); verdict still served", exc)
        return None


def list_events(after_id: int = 0, limit: int = 50) -> tuple[list[Event], int]:
    with db.get_conn() as conn:
        rows = conn.execute(
            """SELECT id, created_at, source, verdict, confidence, scam_type,
                      snippet, money_at_risk_kzt, member_id
               FROM events WHERE id > ? ORDER BY id DESC LIMIT ?""",
            (after_id, limit),
        ).fetchall()
        latest = conn.execute("SELECT COALESCE(MAX(id), 0) FROM events").fetchone()[0]
    return [Event(**dict(r)) for r in rows], latest


def stats() -> StatsResponse:
    with db.get_conn() as conn:
        row = conn.execute(
            """SELECT COUNT(*) AS blocked,
                      COALESCE(SUM(money_at_risk_kzt), 0) AS money,
                      MAX(created_at) AS last_at
               FROM events
               WHERE created_at >= datetime('now', 'start of month')"""
        ).fetchone()
    return StatsResponse(
        attempts_blocked=row["blocked"],
        money_at_risk_kzt=row["money"],
        last_event_at=row["last_at"],
    )
