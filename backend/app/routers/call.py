from fastapi import APIRouter, Form, Header, UploadFile
from fastapi.responses import JSONResponse

from ..providers.base import ProviderError, ProviderUnavailable
from ..services import call_agent, transcriber
from .check import NO_KEY_RESPONSE, TRANSCRIBE_FAILED_RESPONSE, is_demo

router = APIRouter()

SESSION_NOT_FOUND = {
    "error_code": "session_not_found",
    "message_kk": "Қоңырау сессиясы табылмады. Қайта бастаңыз.",
    "message_ru": "Сессия звонка не найдена. Начните заново.",
}

EMPTY_SPEECH_RESPONSE = {
    "error_code": "empty_speech",
    "message_kk": "Сөз танылмады. Батырманы басып тұрып, қайта сөйлеңіз.",
    "message_ru": "Речь не распознана. Удерживайте кнопку и повторите.",
}

DEMO_SCRIPT_MISSING_RESPONSE = {
    "error_code": "demo_script_missing",
    "message_kk": "Демо сценарийі табылмады (data/demo_cache/call_script.json). Файлды тексеріп, серверді қайта іске қосыңыз.",
    "message_ru": "Демо-сценарий не найден (data/demo_cache/call_script.json). Проверьте файл и перезапустите сервер.",
}


@router.post("/api/call/start")
def start_call(x_demo_mode: str | None = Header(default=None)):
    return call_agent.start(demo=is_demo(x_demo_mode))


@router.post("/api/call/turn")
async def call_turn(
    session_id: str = Form(...),
    audio: UploadFile | None = None,
    x_demo_mode: str | None = Header(default=None),
):
    session = call_agent.get_session(session_id)
    if session is None:
        return JSONResponse(status_code=404, content=SESSION_NOT_FOUND)

    if session["demo"]:
        # Scripted exchange: any uploaded audio is deliberately ignored.
        try:
            return call_agent.demo_turn(session)
        except RuntimeError:
            # Missing/corrupt call_script.json: honest bilingual error, not a 500.
            return JSONResponse(status_code=503, content=DEMO_SCRIPT_MISSING_RESPONSE)

    if audio is None:
        return JSONResponse(status_code=422, content=EMPTY_SPEECH_RESPONSE)
    audio_bytes = await audio.read()
    try:
        caller_text, _lang, _ = transcriber.transcribe(
            audio_bytes, audio.filename or "speech.webm", demo=False
        )
    except ProviderUnavailable:
        return JSONResponse(status_code=503, content=NO_KEY_RESPONSE)
    except ProviderError:
        return JSONResponse(status_code=502, content=TRANSCRIBE_FAILED_RESPONSE)
    if not caller_text.strip():
        return JSONResponse(status_code=422, content=EMPTY_SPEECH_RESPONSE)

    try:
        return call_agent.live_turn(session, caller_text)
    except ProviderUnavailable:
        return JSONResponse(status_code=503, content=NO_KEY_RESPONSE)
