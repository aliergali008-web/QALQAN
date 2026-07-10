from fastapi import APIRouter, Header, UploadFile
from fastapi.responses import JSONResponse

from .. import config
from ..providers.base import ProviderError, ProviderUnavailable
from ..schemas import AudioCheckResponse, ClassificationResult, TextCheckRequest
from ..services import classifier, events, transcriber

router = APIRouter()

NO_KEY_RESPONSE = {
    "error_code": "no_api_key",
    "message_kk": "Тірі режим қолжетімсіз: API кілті орнатылмаған. .env файлын тексеріңіз.",
    "message_ru": "Живой режим недоступен: не задан API-ключ. Проверьте файл .env.",
}

AUDIO_TOO_LARGE_RESPONSE = {
    "error_code": "audio_too_large",
    "message_kk": "Файл тым үлкен (25 МБ-тан аспауы керек).",
    "message_ru": "Файл слишком большой (не больше 25 МБ).",
}

TRANSCRIBE_FAILED_RESPONSE = {
    "error_code": "transcribe_failed",
    "message_kk": "Аудионы тану мүмкін болмады. Басқа жазбаны байқап көріңіз.",
    "message_ru": "Не удалось распознать аудио. Попробуйте другую запись.",
}

DEMO_UNKNOWN_AUDIO_RESPONSE = {
    "error_code": "demo_unknown_audio",
    "message_kk": "Демо режимінде тек дайындалған жазба танылады (demo_voice_message.mp3).",
    "message_ru": "В демо-режиме распознаётся только подготовленная запись (demo_voice_message.mp3).",
}


def is_demo(header_value: str | None) -> bool:
    return header_value == "1"


@router.post("/api/check/text", response_model=ClassificationResult)
def check_text(req: TextCheckRequest, x_demo_mode: str | None = Header(default=None)):
    try:
        result = classifier.classify(req.text, demo=is_demo(x_demo_mode))
    except ProviderUnavailable:
        return JSONResponse(status_code=503, content=NO_KEY_RESPONSE)
    events.write_event("text", result, req.text)
    return result


@router.post("/api/check/audio", response_model=AudioCheckResponse)
async def check_audio(file: UploadFile, x_demo_mode: str | None = Header(default=None)):
    demo = is_demo(x_demo_mode)
    audio_bytes = await file.read()
    if len(audio_bytes) > config.MAX_AUDIO_BYTES:
        return JSONResponse(status_code=413, content=AUDIO_TOO_LARGE_RESPONSE)

    try:
        transcript, language, cached = transcriber.transcribe(
            audio_bytes, file.filename or "", demo=demo
        )
    except ProviderUnavailable:
        return JSONResponse(status_code=503, content=NO_KEY_RESPONSE)
    except ProviderError:
        return JSONResponse(status_code=502, content=TRANSCRIBE_FAILED_RESPONSE)

    if demo and cached is not None:
        result = ClassificationResult.model_validate(cached["result"])
        result.source = "cache"
    elif demo:
        return JSONResponse(status_code=404, content=DEMO_UNKNOWN_AUDIO_RESPONSE)
    else:
        try:
            result = classifier.classify(transcript, demo=False)
        except ProviderUnavailable:
            return JSONResponse(status_code=503, content=NO_KEY_RESPONSE)

    events.write_event("audio", result, transcript)
    return AudioCheckResponse(transcript=transcript, language=language, result=result)
