"""
POST /draft endpoint for generating legal documents from research threads.

Includes approval/rejection endpoints and re-verification after drafting.
"""

from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel

from app.core.auth import get_current_user
from app.core.config import settings
from app.db.supabase_client import get_supabase_client
from app.services.drafting import draft_document, DraftResult
from app.services.credits import ensure_credits_row, check_and_deduct_credits
from app.services.llm_selection import ensure_valid_model, provider_http_exception, use_model
from app.services.reasoning_agent import ReasoningResult
from app.services.retrieval import CaseChunk

router = APIRouter(prefix="/api", tags=["draft"])


class DraftRequest(BaseModel):
    thread_id: str
    template_id: str
    model: str | None = None


class DraftResponse(BaseModel):
    draft_id: str
    draft: DraftResult
    model_used: str | None = None


@router.post("/draft", response_model=DraftResponse)
def create_draft(
    request: DraftRequest,
    user_id: str = Depends(get_current_user),
) -> DraftResponse:
    """
    Generate a legal document from a completed research thread.

    Requires valid JWT and ownership of the thread. Deducts draft_credit_cost
    from the user's balance.

    Returns:
        draft_id (the saved legal_drafts row) and the full draft result
    """
    ensure_valid_model(request.model)
    client = get_supabase_client()

    # Fetch the research thread, verify ownership
    try:
        thread_response = client.table("research_threads").select(
            "id,user_id,result_json,trace_json"
        ).eq("id", request.thread_id).execute()

        if not thread_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Research thread not found",
            )

        thread = thread_response.data[0]
        if thread["user_id"] != user_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Research thread not found",
            )
        result_json = thread.get("result_json", {})
        trace_json = thread.get("trace_json", {}) or {}
    except Exception as e:
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch research thread: {str(e)}",
        )

    # Ensure user has a credits row and check balance
    ensure_credits_row(user_id)
    if not check_and_deduct_credits(user_id, settings.draft_credit_cost):
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Insufficient credits for drafting",
        )

    # Extract verified chunks and IRAC result from the stored trace,
    # reconstructing typed objects -- Supabase returns JSONB as plain
    # dicts, but draft_document() requires real ReasoningResult /
    # CaseChunk instances (it accesses attributes, not dict keys).
    trace_entries = trace_json.get("trace", []) if trace_json else []

    reasoning_data = None
    valid_chunks_data = []
    for entry in trace_entries:
        if entry.get("stage") == "reasoning" and entry.get("data"):
            reasoning_data = entry["data"]
        if entry.get("stage") == "validity_check" and entry.get("data"):
            valid_chunks_data = entry["data"].get("valid_chunks", [])

    if reasoning_data is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Stored research thread is missing reasoning trace data",
        )

    irac_result = ReasoningResult(**reasoning_data)
    verified_chunks = [CaseChunk(**chunk) for chunk in valid_chunks_data]
    
    # Draft the document
    try:
        with use_model(request.model):
            draft_result = draft_document(
                query=thread.get("query", ""),
                irac_result=irac_result,
                verified_chunks=verified_chunks,
                template_id=request.template_id,
            )
    except Exception as e:
        raise provider_http_exception(e, prefix="Drafting failed")

    # Persist the draft
    try:
        draft_response = client.table("legal_drafts").insert(
            {
                "thread_id": request.thread_id,
                "template_id": request.template_id,
                "content_json": draft_result.model_dump(),
                "verification_status": draft_result.verification_status,
                "approval_status": "pending_review",
            }
        ).execute()

        draft_id = draft_response.data[0]["id"]

        return DraftResponse(
            draft_id=draft_id,
            draft=draft_result,
            model_used=request.model,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save draft: {str(e)}",
        )


@router.post("/draft/{draft_id}/approve")
async def approve_draft(
    draft_id: str,
    user_id: str = Depends(get_current_user),
) -> dict:
    """
    Approve a draft for export (set approval_status='approved').

    Requires ownership of the associated thread.
    """
    client = get_supabase_client()

    # Fetch the draft and verify ownership (via the thread)
    try:
        draft_response = client.table("legal_drafts").select(
            "id,thread_id"
        ).eq("id", draft_id).execute()

        if not draft_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Draft not found",
            )

        draft = draft_response.data[0]

        # Verify ownership via the associated thread
        thread_response = client.table("research_threads").select(
            "user_id"
        ).eq("id", draft["thread_id"]).execute()

        if not thread_response.data or thread_response.data[0]["user_id"] != user_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Draft not found",
            )
    except Exception as e:
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch draft: {str(e)}",
        )

    # Update approval status
    try:
        client.table("legal_drafts").update(
            {"approval_status": "approved"}
        ).eq("id", draft_id).execute()

        return {"status": "approved"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to approve draft: {str(e)}",
        )


@router.post("/draft/{draft_id}/reject")
async def reject_draft(
    draft_id: str,
    user_id: str = Depends(get_current_user),
) -> dict:
    """
    Reject a draft (set approval_status='rejected').

    Requires ownership of the associated thread.
    """
    client = get_supabase_client()

    # Fetch the draft and verify ownership (via the thread)
    try:
        draft_response = client.table("legal_drafts").select(
            "id,thread_id"
        ).eq("id", draft_id).execute()

        if not draft_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Draft not found",
            )

        draft = draft_response.data[0]

        # Verify ownership via the associated thread
        thread_response = client.table("research_threads").select(
            "user_id"
        ).eq("id", draft["thread_id"]).execute()

        if not thread_response.data or thread_response.data[0]["user_id"] != user_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Draft not found",
            )
    except Exception as e:
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch draft: {str(e)}",
        )

    # Update approval status
    try:
        client.table("legal_drafts").update(
            {"approval_status": "rejected"}
        ).eq("id", draft_id).execute()

        return {"status": "rejected"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to reject draft: {str(e)}",
        )
