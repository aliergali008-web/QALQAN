"""The classify pipeline shared by F1 (text), F2 (audio transcript) and F3 verdicts.

demo mode:  prepared-cache hit -> cached result; miss -> offline heuristic.
live mode:  Anthropic (validated tool-use, retried once inside the provider)
            -> on ProviderError: offline heuristic (silent, logged)
            -> on missing key: ProviderUnavailable propagates (router turns it
               into a 503 so the developer sees a real error, not a masked one).
"""

import logging

from ..providers.base import ProviderError, ProviderUnavailable
from ..schemas import ClassificationResult
from . import demo_cache, heuristic

logger = logging.getLogger("qalqan.classifier")


def classify(text: str, demo: bool) -> ClassificationResult:
    if demo:
        hit = demo_cache.match_text(text)
        if hit:
            result = ClassificationResult.model_validate(hit["result"])
            result.source = "cache"
            return result
        logger.info("demo cache miss; using heuristic")
        return heuristic.classify(text)

    try:
        from ..providers import anthropic_llm
        return anthropic_llm.classify(text)
    except ProviderUnavailable:
        raise
    except ProviderError as exc:
        logger.warning("live classification failed (%s); heuristic fallback", exc)
        return heuristic.classify(text)
