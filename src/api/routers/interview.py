"""Interview kit: free, guarded like the other free AI calls."""

import logging

from fastapi import APIRouter, Depends, Header, HTTPException, Request

from src.agent.interview_kit import Kit, KitRequest, write_kit
from src.api.dependencies import get_optional_user_id_from_auth
from src.security.guards import guard_free_llm_call

router = APIRouter(prefix="/interview")
logger = logging.getLogger(__name__)


@router.post("/kit", response_model=Kit)
def kit(
    payload: KitRequest,
    request: Request,
    user_id: str | None = Depends(get_optional_user_id_from_auth),
    x_turnstile_token: str | None = Header(default=None),
):
    """Builds interview questions and answer signals from a job description.

    Raises:
        HTTPException: 400/429/503 for abuse checks, 502 if building fails.
    """
    guard_free_llm_call(request, user_id, x_turnstile_token)
    try:
        return write_kit(payload)
    except Exception:
        logger.exception("Interview kit failed")
        raise HTTPException(status_code=502, detail="Could not build the kit. Please try again.")
