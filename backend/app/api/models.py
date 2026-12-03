"""
GET /models endpoint — lists selectable LLM models and provider availability.
"""

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.core.auth import get_current_user
from app.core.model_registry import list_selectable_models

router = APIRouter(prefix="/api", tags=["models"])


class ModelInfoResponse(BaseModel):
    id: str | None
    label: str
    provider: str
    tier: str
    note: str
    available: bool


@router.get("/models", response_model=list[ModelInfoResponse])
async def list_models(
    user_id: str = Depends(get_current_user),
) -> list[ModelInfoResponse]:
    """List selectable models with live provider configuration status."""
    return [ModelInfoResponse(**item) for item in list_selectable_models()]
