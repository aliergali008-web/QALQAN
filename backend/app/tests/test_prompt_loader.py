from ..services import prompt_loader


def setup_function():
    prompt_loader.classifier_system_prompt.cache_clear()


def test_prompt_includes_base_and_seed_examples():
    prompt = prompt_loader.classifier_system_prompt()
    assert "report_verdict" in prompt
    assert "<real_examples>" in prompt  # seed scripts shipped in data/scam_scripts
    assert 'verdict="safe"' in prompt  # the legit OTP seed is marked safe


def test_empty_folder_yields_base_only(monkeypatch, tmp_path):
    from .. import config
    monkeypatch.setattr(config, "SCAM_SCRIPTS_DIR", tmp_path)
    prompt = prompt_loader.classifier_system_prompt()
    assert "<real_examples>" not in prompt


def test_oversized_file_is_truncated(monkeypatch, tmp_path):
    from .. import config
    (tmp_path / "big.txt").write_text("x" * 10_000, encoding="utf-8")
    monkeypatch.setattr(config, "SCAM_SCRIPTS_DIR", tmp_path)
    prompt = prompt_loader.classifier_system_prompt()
    assert "x" * prompt_loader.MAX_CHARS_PER_FILE in prompt
    assert "x" * (prompt_loader.MAX_CHARS_PER_FILE + 1) not in prompt
