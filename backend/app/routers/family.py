from fastapi import APIRouter

from .. import db
from ..schemas import EventsResponse, FamilyMember, StatsResponse
from ..services import events

router = APIRouter()


@router.get("/api/family/members", response_model=list[FamilyMember])
def members():
    with db.get_conn() as conn:
        rows = conn.execute(
            "SELECT id, name_kk, name_ru, role, avatar_emoji FROM family_members ORDER BY id"
        ).fetchall()
    return [FamilyMember(**dict(r)) for r in rows]


@router.get("/api/events", response_model=EventsResponse)
def list_events(after_id: int = 0):
    items, latest = events.list_events(after_id=after_id)
    return EventsResponse(events=items, latest_id=latest)


@router.get("/api/stats", response_model=StatsResponse)
def stats():
    return events.stats()
