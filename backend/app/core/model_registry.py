"""
Single registry of selectable LLM models for per-request overrides.

Adding a model requires only adding one ModelEntry to MODEL_REGISTRY.
"""

import os
from dataclasses import dataclass
from typing import Literal

from app.core.config import settings

ProviderName = Literal["gemini", "openrouter"]
ModelTier = Literal["free", "paid", "experimental"]


@dataclass(frozen=True)
class ModelEntry:
    id: str | None
    label: str
    provider: ProviderName
    tier: ModelTier
    note: str


MODEL_REGISTRY: tuple[ModelEntry, ...] = (
    # Gemini free-tier models verified against Gemini API generateContent list
    ModelEntry(
        id="google:gemini-3.5-flash-lite",
        label="Gemini 3.5 Flash Lite",
        provider="gemini",
        tier="free",
        note="Free-tier Gemini 3.5 Flash-Lite",
    ),
    ModelEntry(
        id="google:gemini-3.1-flash-lite",
        label="Gemini 3.1 Flash Lite",
        provider="gemini",
        tier="free",
        note="Free-tier Gemini 3.1 Flash-Lite",
    ),
    ModelEntry(
        id="google:gemma-4-26b-a4b-it",
        label="Gemma 4 26B",
        provider="gemini",
        tier="free",
        note="Free-tier Gemma 4 26B via Gemini API",
    ),
    ModelEntry(
        id="google:gemma-4-31b-it",
        label="Gemma 4 31B",
        provider="gemini",
        tier="free",
        note="Free-tier Gemma 4 31B via Gemini API",
    ),
    # Free OpenRouter models with zero pricing and tool-calling support
    ModelEntry(
        id="openrouter:google/gemma-4-31b-it:free",
        label="Gemma 4 31B (OpenRouter)",
        provider="openrouter",
        tier="experimental",
        note="Free OpenRouter model (rate-limited)",
    ),
    ModelEntry(
        id="openrouter:nvidia/nemotron-3.5-lightning:free",
        label="Nemotron 3.5 Lightning (OpenRouter)",
        provider="openrouter",
        tier="experimental",
        note="Free OpenRouter model (rate-limited)",
    ),
    ModelEntry(
        id="openrouter:openrouter/free",
        label="OpenRouter Free Router",
        provider="openrouter",
        tier="experimental",
        note="Auto-routes across free OpenRouter models",
    ),
    # Server default (no per-request override)
    ModelEntry(
        id=None,
        label="Server default",
        provider="openrouter",
        tier="paid",
        note="Uses server-configured OpenRouter models",
    ),
)

_MODELS_BY_ID: dict[str, ModelEntry] = {
    entry.id: entry for entry in MODEL_REGISTRY if entry.id is not None
}


def get_model_entry(model_id: str) -> ModelEntry | None:
    """Return the registry entry for a non-None model_id, or None if unknown."""
    return _MODELS_BY_ID.get(model_id)


def is_provider_configured(provider: ProviderName) -> bool:
    """Return True when the API key for the given provider is configured."""
    if provider == "gemini":
        return bool(
            settings.gemini_api_key
            or os.environ.get("GEMINI_API_KEY")
            or os.environ.get("GOOGLE_API_KEY")
        )
    if provider == "openrouter":
        return bool(
            settings.llm_provider_api_key
            or os.environ.get("OPENROUTER_API_KEY")
        )
    return False


def list_selectable_models() -> list[dict]:
    """Return serializable metadata for all registry models with live availability."""
    items = []
    for entry in MODEL_REGISTRY:
        available = is_provider_configured(entry.provider)
        note = entry.note if available else f"{entry.note} (API key not configured)"
        items.append(
            {
                "id": entry.id,
                "label": entry.label,
                "provider": entry.provider,
                "tier": entry.tier,
                "note": note,
                "available": available,
            }
        )
    return items
