import pytest

from ..services import heuristic

SCAM_CASES = [
    ("Вас беспокоит служба безопасности банка, назовите код из СМС", "otp_phishing"),
    ("Переведите деньги на безопасный счёт, никому не говорите", "fake_bank_security"),
    ("Ваша SIM-карта истекает сегодня, продиктуйте код", None),
    ("Это прокуратура, на вас уголовное дело, срочно переведите деньги", "fake_authority"),
    ("Апа, мен ауруханадамын, аварияға түстім, жаңа нөмірім осы, ақша аудар", "relative_trouble"),
    ("Гарантированный доход 40% в месяц, пассивный доход на крипте", "investment_pyramid"),
    ("Сіздің SIM-картаңыздың мерзімі бітеді, кодты айтыңыз", None),
]

SAFE_CASES = [
    "Kaspi.kz: Ваш код подтверждения: 4821. Никому не сообщайте его.",
    "Код растау: 7712. Оны ешкімге айтпаңыз. Aitu",
    "CDEK: Ваш заказ №12345678 доставлен в пункт выдачи. Ожидает получения.",
    "Halyk Bank: покупка 5 400 KZT, MAGNUM. Доступно: 154 300 KZT.",
    "Әже, қалайсыз? Жексенбіде қонаққа барамыз. Не әкелейік?",
    "Привет, ты дома? Я заеду вечером за книгой.",
]


@pytest.mark.parametrize("text,expected_type", SCAM_CASES)
def test_scam_cases_flagged(text, expected_type):
    r = heuristic.classify(text)
    assert r.verdict in ("scam", "suspicious"), text
    if expected_type:
        assert r.scam_type == expected_type
    assert r.dangerous_phrases, "scam verdicts must carry highlightable phrases"
    assert r.explanation_kk and r.explanation_ru and r.advice_kk and r.advice_ru


@pytest.mark.parametrize("text", SAFE_CASES)
def test_legit_cases_stay_safe(text):
    r = heuristic.classify(text)
    assert r.verdict == "safe", f"FALSE POSITIVE on: {text} -> {r.scam_type}"
    assert r.explanation_kk and r.explanation_ru


def test_never_raises_on_garbage():
    for garbage in ["", "   ", "🙂" * 50, "a" * 5000, "<script>alert(1)</script>"]:
        r = heuristic.classify(garbage)
        assert r.verdict in ("scam", "suspicious", "safe")
        assert r.source == "heuristic"
