"""Offline regex/keyword classifier.

Two jobs: (1) demo-mode fallback when pasted text misses the prepared cache,
(2) live-mode last resort when the Anthropic API fails mid-demo. It must NEVER
raise and must always return a fully bilingual ClassificationResult.

Scoring: each matched signal adds weight; scheme with the highest weight wins.
Strong signals (asking for a code, "security service" callback) are near-certain
scam markers in the KZ fraud landscape. Legit-pattern guards (real OTP shape,
plain delivery notification) subtract, protecting against false positives.
"""

import re

from ..schemas import ClassificationResult

# (pattern, weight, scam_type) — patterns are case-insensitive, kk + ru.
_SIGNALS: list[tuple[str, int, str]] = [
    # --- OTP / code extraction (the red line: nobody legit asks you to TELL a code)
    (r"(назовите|продиктуйте|сообщите|скажите|отправьте)\s+(нам\s+)?(код|смс|sms|пароль)", 5, "otp_phishing"),
    (r"(код(ты|ін|ты айт)|кодыңызды)\s*(айтыңыз|жіберіңіз|беріңіз)", 5, "otp_phishing"),
    (r"код\s+из\s+(смс|sms|сообщения)", 4, "otp_phishing"),
    (r"смс[- ]?кел(ді|еді).{0,30}(айт|жібер)", 4, "otp_phishing"),
    # --- fake bank security service
    (r"служб[аы]\s+безопасности", 4, "fake_bank_security"),
    (r"қауіпсіздік\s+қызмет", 4, "fake_bank_security"),
    (r"(подозрительн(ая|ые)|несанкционированн)\s*(операци|транзакци|перевод)", 3, "fake_bank_security"),
    (r"(күдікті|заңсыз)\s+(операция|аударым)", 3, "fake_bank_security"),
    (r"(заблокирован|блокировк|бұғаттал)", 2, "fake_bank_security"),
    (r"(безопасный|резервный|защищённый|специальный)\s+сч(е|ё)т", 5, "fake_bank_security"),
    (r"қауіпсіз\s+шот", 5, "fake_bank_security"),
    # --- SIM reissue / expiry
    (r"sim[- ]?карт[аы].{0,40}(истекает|заканчивается|перевыпу|заблокир|отключ)", 5, "sim_reissue"),
    (r"сим[- ]?карт.{0,40}(истекает|перевыпу|заблокир|отключ)", 5, "sim_reissue"),
    (r"sim[- ]?карт.{0,40}(мерзімі|бітеді|жаңарт)", 5, "sim_reissue"),
    (r"(договор|абонентск).{0,30}(истекает|продлить)", 3, "sim_reissue"),
    # --- fake authority (police / prosecutor / National Bank / KNB)
    (r"(национальн(ый|ого)\s+банк|ұлттық\s+банк)", 3, "fake_authority"),
    (r"(прокуратур|прокурор|следователь|следственн)", 3, "fake_authority"),
    (r"(полици|мвд|кнб|іім|ұқк)", 2, "fake_authority"),
    (r"(уголовн(ое|ая)\s+(дело|ответственность)|қылмыстық\s+(іс|жауапкершілік))", 3, "fake_authority"),
    (r"(финансиру[ею]те?\s+террор|терроризмді\s+қаржыланд)", 4, "fake_authority"),
    # --- fake courier / delivery phishing links
    (r"(посылк|бандерол|сәлемдеме).{0,50}(оплатите|доплат|перейдите|төлеңіз|сілтеме)", 4, "fake_courier"),
    (r"(казпочт|kazpost|сдэк|cdek).{0,60}(http|перейд|ссылк|сілтеме)", 3, "fake_courier"),
    # --- fake Kaspi payouts / compensations / winnings
    (r"(kaspi|каспи).{0,60}(выплат|бонус|компенсаци|розыгрыш|приз|төлем|ұтыс)", 4, "kaspi_payout"),
    (r"(социальн(ая|ые)\s+выплат|әлеуметтік\s+төлем).{0,50}(получит|оформ|алу үшін)", 3, "kaspi_payout"),
    (r"(вы\s+выиграли|сіз\s+ұттыңыз|поздравляем.{0,30}(приз|выигрыш))", 4, "kaspi_payout"),
    # --- relative in trouble
    (r"(мама|папа|әке|ана|апа|аже|әже).{0,40}(попал|авари|беда|срочно\s+деньги|полици)", 4, "relative_trouble"),
    (r"(сын|дочь|внук|балаңыз|немере).{0,50}(авари|попал|задержан|полици|ауруханада)", 4, "relative_trouble"),
    (r"(я\s+в\s+больнице|мен\s+ауруханадамын)", 3, "relative_trouble"),
    (r"(новый\s+номер|жаңа\s+нөмір).{0,40}(перевед|отправь|ақша)", 3, "relative_trouble"),
    # --- investment / pyramid
    (r"(доход|прибыль|табыс)\s*(до\s*)?\d{2,3}\s*%", 4, "investment_pyramid"),
    (r"(пассивный\s+доход|гарантированн(ый|ая)\s+(доход|прибыль)|кепілдендірілген\s+табыс)", 4, "investment_pyramid"),
    (r"(инвестиру|инвестиции|крипто|биткоин|биржа).{0,60}(гарант|удво|быстро|тез)", 3, "investment_pyramid"),
    # --- generic pressure amplifiers (no scheme by themselves)
    (r"(срочно|немедленно|прямо\s+сейчас|дереу|қазір\s+бірден|шұғыл)", 1, "other_scam"),
    (r"(никому\s+не\s+говорите|не\s+сообщайте\s+никому|ешкімге\s+айтпаңыз)", 3, "other_scam"),
    (r"(перевед(ите|и)|аудар(ыңыз)?)\s.{0,30}(деньги|средств|сумм|ақша|қаража)", 3, "other_scam"),
    (r"(оста(вайтесь|ньтесь)\s+на\s+линии|не\s+кладите\s+трубку)", 3, "other_scam"),
]

# Suspicious link shapes: shorteners, look-alike domains, raw IPs.
_URL_SIGNALS: list[tuple[str, int]] = [
    (r"https?://(bit\.ly|tinyurl\.com|goo\.gl|clck\.ru|cutt\.ly|t\.me/[a-z0-9_]+bot)", 3),
    (r"https?://\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}", 3),
    (r"(kaspi|halyk|jusan|forte|bcc|homebank)[a-z0-9-]*\.(?!kz)[a-z]{2,6}", 4),
    (r"https?://[^\s]*(bonus|priz|vyplata|payout|gift|winner)[^\s]*", 2),
]

# Legit-pattern guards: shapes of REAL messages that must stay safe.
_LEGIT_GUARDS: list[tuple[str, int]] = [
    # A real OTP delivers a code and says "don't share it" — it never asks you to reply.
    (r"(код|code)\w*[^\d\n]{0,20}\d{4,8}", 3),
    (r"(код\w*|оны|его)\W{0,3}(ешкімге\s+айтпаңыз|никому\s+не\s+(сообщайте|говорите))", 2),
    (r"(никому\s+не\s+(сообщайте|говорите)|ешкімге\s+айтпаңыз)\W{0,3}(его|оны|код)", 2),
    # Plain delivery status without payment demand or link pressure.
    (r"(заказ|тапсырыс|посылка|сәлемдеме)\s*№?\s*[\w-]+.{0,40}(доставлен|получен|ожидает|жеткізілді|курьер)", 2),
]

_CODE_ASK_RE = re.compile(
    r"(назовите|продиктуйте|сообщите|скажите|перешлите|отправьте)\s+(нам\s+)?(код|смс|sms)|"
    r"код(ыңызды)?\s*(айтыңыз|жіберіңіз)",
    re.IGNORECASE,
)

_EXPLANATIONS = {
    "fake_bank_security": (
        "«Банк қауіпсіздік қызметі» деген сылтаумен ақшаңызды аударуды немесе кодты сұрайды. Нағыз банк ешқашан олай істемейді.",
        "Под видом «службы безопасности банка» просят перевести деньги или назвать код. Настоящий банк так никогда не делает.",
    ),
    "sim_reissue": (
        "«SIM-картаңыздың мерзімі бітеді» деген алаяқтық схема. Оператор ешқашан код сұрамайды.",
        "Схема «ваша SIM-карта истекает». Оператор никогда не просит назвать код.",
    ),
    "otp_phishing": (
        "СМС-кодты сұрау — алаяқтықтың басты белгісі. Кодты ешкімге айтуға болмайды.",
        "Просьба назвать код из СМС — главный признак мошенничества. Код нельзя говорить никому.",
    ),
    "fake_authority": (
        "Полиция, прокуратура немесе Ұлттық банк атынан қорқытып, ақша аударуды талап етеді. Бұл — алаяқтар.",
        "Запугивают от имени полиции, прокуратуры или Нацбанка и требуют перевести деньги. Это мошенники.",
    ),
    "fake_courier": (
        "Жалған курьерлік хабарлама: сілтеме арқылы карта деректерін ұрлайды.",
        "Поддельное уведомление о посылке: через ссылку крадут данные карты.",
    ),
    "kaspi_payout": (
        "Жалған төлем немесе ұтыс уәдесі — деректеріңізді ұрлау үшін.",
        "Обещание фальшивой выплаты или выигрыша — чтобы украсть ваши данные.",
    ),
    "relative_trouble": (
        "«Туысыңыз қиын жағдайда» деген схема. Алдымен туысыңыздың өз нөміріне қоңырау шалыңыз.",
        "Схема «родственник в беде». Сначала позвоните родственнику на его настоящий номер.",
    ),
    "investment_pyramid": (
        "Жоғары табыс кепілдігі — қаржы пирамидасының белгісі.",
        "Гарантия высокого дохода — признак финансовой пирамиды.",
    ),
    "other_scam": (
        "Хабарламада алаяқтыққа тән қысым белгілері бар.",
        "В сообщении есть признаки давления, характерные для мошенников.",
    ),
}

_ADVICE_SCAM = (
    "Ешқандай код айтпаңыз! Трубканы қойыңыз да, отбасыңызға хабарласыңыз. Банкке тек ресми нөмір арқылы қоңырау шалыңыз.",
    "Не называйте никакой код! Положите трубку и позвоните семье. В банк звоните только по официальному номеру.",
)
_ADVICE_SUSPICIOUS = (
    "Абай болыңыз: сілтемені ашпаңыз, жауап бермеңіз. Күмәндансаңыз, отбасыңызбен ақылдасыңыз.",
    "Будьте осторожны: не открывайте ссылку и не отвечайте. Если сомневаетесь — посоветуйтесь с семьёй.",
)
_ADVICE_SAFE = (
    "Қауіп белгілері табылмады. Дегенмен кодтарды ешкімге айтпаңыз.",
    "Признаков угрозы не найдено. Но коды всё равно никому не называйте.",
)

_SAFE_EXPLANATION = (
    "Хабарламада алаяқтыққа тән белгілер жоқ: код сұралмайды, қысым көрсетілмейді, күдікті сілтеме жоқ.",
    "В сообщении нет признаков мошенничества: не просят код, не давят срочностью, нет подозрительных ссылок.",
)

_PATTERN_LABELS = {
    "fake_bank_security": "Жалған банк қауіпсіздік қызметі / Фальшивая служба безопасности банка",
    "sim_reissue": "SIM-карта алаяқтығы / Мошенничество с SIM-картой",
    "otp_phishing": "СМС-код ұрлау / Выманивание СМС-кода",
    "fake_authority": "Жалған полиция немесе банк / Фальшивые органы власти",
    "fake_courier": "Жалған курьер сілтемесі / Поддельная ссылка о посылке",
    "kaspi_payout": "Жалған төлем уәдесі / Фальшивая выплата",
    "relative_trouble": "«Туысыңыз қиналып тұр» схемасы / Схема «родственник в беде»",
    "investment_pyramid": "Қаржы пирамидасы / Финансовая пирамида",
    "other_scam": "Қысым белгілері / Признаки давления",
}


def classify(text: str) -> ClassificationResult:
    lowered = text.lower()

    scores: dict[str, int] = {}
    phrases: list[str] = []
    total = 0

    for pattern, weight, scam_type in _SIGNALS:
        m = re.search(pattern, lowered, re.IGNORECASE)
        if m:
            scores[scam_type] = scores.get(scam_type, 0) + weight
            total += weight
            snippet = text[m.start():m.end()].strip()
            if snippet and snippet not in phrases:
                phrases.append(snippet)

    for pattern, weight in _URL_SIGNALS:
        m = re.search(pattern, lowered, re.IGNORECASE)
        if m:
            scores["fake_courier"] = scores.get("fake_courier", 0) + weight
            total += weight
            snippet = text[m.start():m.end()].strip()
            if snippet and snippet not in phrases:
                phrases.append(snippet)

    guard = 0
    for pattern, weight in _LEGIT_GUARDS:
        if re.search(pattern, lowered, re.IGNORECASE):
            guard += weight
    # An explicit "tell me your code" overrides any legit-looking shape.
    if _CODE_ASK_RE.search(lowered):
        guard = 0

    score = total - guard

    if score >= 5:
        verdict = "scam"
        confidence = min(95, 60 + score * 5)
    elif score >= 3:
        verdict = "suspicious"
        confidence = 50 + score * 5
    else:
        verdict = "safe"
        confidence = 80 if total == 0 else 65

    if verdict == "safe":
        exp_kk, exp_ru = _SAFE_EXPLANATION
        adv_kk, adv_ru = _ADVICE_SAFE
        return ClassificationResult(
            verdict="safe", confidence=confidence, scam_type="none",
            matched_pattern="", dangerous_phrases=[],
            explanation_kk=exp_kk, explanation_ru=exp_ru,
            advice_kk=adv_kk, advice_ru=adv_ru, source="heuristic",
        )

    # Dominant scheme (generic pressure only wins if nothing specific matched).
    specific = {k: v for k, v in scores.items() if k != "other_scam"}
    scam_type = max(specific, key=specific.get) if specific else "other_scam"

    exp_kk, exp_ru = _EXPLANATIONS[scam_type]
    adv_kk, adv_ru = _ADVICE_SCAM if verdict == "scam" else _ADVICE_SUSPICIOUS
    return ClassificationResult(
        verdict=verdict, confidence=confidence, scam_type=scam_type,
        matched_pattern=_PATTERN_LABELS[scam_type],
        dangerous_phrases=phrases[:6],
        explanation_kk=exp_kk, explanation_ru=exp_ru,
        advice_kk=adv_kk, advice_ru=adv_ru, source="heuristic",
    )
