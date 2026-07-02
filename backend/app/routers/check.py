from fastapi import APIRouter, Header
from fastapi.responses import JSONResponse

from ..providers.base import ProviderUnavailable
from ..schemas import ClassificationResult, TextCheckRequest
from ..services import classifier, events

router = APIRouter()

NO_KEY_RESPONSE = {
    "error_code": "no_api_key",
    "message_kk": "Тірі режим қолжетімсіз: API кілті орнатылмаған. .env файлын тексеріңіз.",
    "message_ru": "Живой режим недоступен: не задан API-ключ. Проверьте файл .env.",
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
