"""
Per-request LLM model selection and provider error mapping.

Uses contextlib.ExitStack with Agent.override(model=...) so concurrent
requests remain isolated and global agent objects/settings are never mutated.
"""

from contextlib import ExitStack, contextmanager
from typing import Iterator

from fastapi import HTTPException, status
from pydantic_ai.exceptions import ModelAPIError, ModelHTTPError

from app.core.model_registry import get_model_entry
from app.services.citation_verifier import citation_verifier_agent
from app.services.drafting import section_drafter_agent
from app.services.query_analyzer import query_analyzer_agent
from app.services.reasoning_agent import reasoning_agent

ALL_AGENTS = (
    query_analyzer_agent,
    reasoning_agent,
    citation_verifier_agent,
    section_drafter_agent,
)

RATE_LIMIT_DETAIL = "Model rate limit reached. Wait a minute or pick another model."
_RATE_LIMIT_KEYWORDS = (
    "429",
    "rate limit",
    "rate_limit",
    "too many requests",
    "quota",
    "resource_exhausted",
)


class UnknownModelError(ValueError):
    """Raised when a requested model id is not in the model registry."""


def validate_model_id(model_id: str | None) -> None:
    """Validate model_id against the registry; None means server default."""
    if model_id is None:
        return
    if get_model_entry(model_id) is None:
        raise UnknownModelError(f"Unknown model id: {model_id}")


def ensure_valid_model(model_id: str | None) -> None:
    """Validate model_id for API endpoints, raising HTTP 422 if unknown."""
    try:
        validate_model_id(model_id)
    except UnknownModelError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc),
        ) from exc


@contextmanager
def use_model(model_id: str | None) -> Iterator[None]:
    """
    Temporarily override all pipeline/drafting agents to use model_id.

    Does nothing when model_id is None (preserves server default behavior).
    """
    if model_id is None:
        yield
        return

    validate_model_id(model_id)
    with ExitStack() as stack:
        for agent in ALL_AGENTS:
            stack.enter_context(agent.override(model=model_id))
        yield


def _extract_error_message(exc: Exception) -> str:
    if isinstance(exc, ModelHTTPError) and exc.body is not None:
        body = exc.body
        if isinstance(body, dict):
            err = body.get("error")
            if isinstance(err, dict) and err.get("message"):
                return f"Provider error ({exc.status_code}) for {exc.model_name}: {err['message']}"
            if body.get("message"):
                return f"Provider error ({exc.status_code}) for {exc.model_name}: {body['message']}"
        return f"Provider error ({exc.status_code}) for {exc.model_name}: {body}"
    if isinstance(exc, ModelAPIError):
        return f"Provider error for {exc.model_name}: {exc}"
    return str(exc)


def _is_rate_limit_or_quota(exc: Exception) -> bool:
    if isinstance(exc, ModelHTTPError) and exc.status_code == 429:
        return True
    parts = [str(exc).lower()]
    if isinstance(exc, ModelHTTPError) and exc.body is not None:
        parts.append(str(exc.body).lower())
    haystack = " ".join(parts)
    return any(keyword in haystack for keyword in _RATE_LIMIT_KEYWORDS)


def provider_http_exception(exc: Exception, *, prefix: str) -> HTTPException:
    """Translate provider/pipeline exceptions into user-readable HTTPExceptions."""
    if _is_rate_limit_or_quota(exc):
        return HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=RATE_LIMIT_DETAIL,
        )
    return HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail=f"{prefix}: {_extract_error_message(exc)}",
    )
