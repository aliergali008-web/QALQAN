class ProviderUnavailable(Exception):
    """No API key configured — surfaced to the UI as a 503 with a bilingual message."""


class ProviderError(Exception):
    """The provider call failed (network, API error, unusable output) — callers
    fall back to the offline heuristic so the demo never dies."""
