"""Assembles the classifier system prompt: base prompt file + few-shot block
built from real scam scripts the user drops into data/scam_scripts/.

Script file format: plain .txt, optional first line `#verdict: scam|safe`
(defaults to scam). Files are truncated to keep the prompt bounded.
"""

from functools import lru_cache

from .. import config

MAX_FILES = 12
MAX_CHARS_PER_FILE = 800


@lru_cache(maxsize=1)
def classifier_system_prompt() -> str:
    base = (config.PROMPTS_DIR / "classifier_system.md").read_text(encoding="utf-8")
    examples = _real_examples_block()
    return base + ("\n\n" + examples if examples else "")


@lru_cache(maxsize=1)
def agent_system_prompt() -> str:
    return (config.PROMPTS_DIR / "agent_system.md").read_text(encoding="utf-8")


def _real_examples_block() -> str:
    folder = config.SCAM_SCRIPTS_DIR
    if not folder.is_dir():
        return ""
    parts: list[str] = []
    for path in sorted(folder.glob("*.txt"))[:MAX_FILES]:
        text = path.read_text(encoding="utf-8", errors="replace").strip()
        if not text:
            continue
        verdict = "scam"
        if text.startswith("#verdict:"):
            first, _, rest = text.partition("\n")
            declared = first.split(":", 1)[1].strip().lower()
            if declared in ("scam", "safe", "suspicious"):
                verdict = declared
            text = rest.strip()
        parts.append(
            f'<example verdict="{verdict}">\n{text[:MAX_CHARS_PER_FILE]}\n</example>'
        )
    if not parts:
        return ""
    return (
        "<real_examples>\n"
        "These are real fraud scripts and messages collected in Kazakhstan "
        "(and, where marked, real legitimate messages). Treat them as ground truth "
        "for what these schemes look like in the wild.\n"
        + "\n".join(parts)
        + "\n</real_examples>"
    )
