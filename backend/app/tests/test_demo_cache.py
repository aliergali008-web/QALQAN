from ..services import demo_cache


def test_normalize_strips_paste_artifacts():
    a = demo_cache.normalize("  Привет,​  МИР!…\n")
    b = demo_cache.normalize("привет мир")
    assert a == b


def test_normalize_handles_smart_quotes_and_case():
    assert demo_cache.normalize("«Код»: 4821.") == demo_cache.normalize("код 4821")


def test_all_prepared_examples_match_their_own_text():
    for ex in demo_cache._examples():
        if ex["kind"] != "text":
            continue
        hit = demo_cache.match_text(ex["match_text"])
        assert hit is not None and hit["id"] == ex["id"]


def test_prepared_examples_present():
    assert demo_cache.example_count() == 5


def test_text_match_survives_artifacts():
    ex = next(e for e in demo_cache._examples() if e["kind"] == "text")
    mangled = "  " + ex["match_text"].upper().replace(".", ". ") + " \n"
    hit = demo_cache.match_text(mangled)
    assert hit is not None and hit["id"] == ex["id"]


def test_miss_returns_none():
    assert demo_cache.match_text("совершенно другой текст") is None


def test_audio_match_by_filename():
    hit = demo_cache.match_audio("DEMO_VOICE_MESSAGE.MP3")
    assert hit is not None and hit["id"] == "ex5_audio_sim"
    assert demo_cache.match_audio("random.mp3") is None
