"""Headline and About writer: free, guarded like the other free AI calls."""

import logging

from fastapi import APIRouter, Depends, Header, HTTPException, Request

from src.agent.profile_writer import Profile, ProfileRequest, write_profile
from src.api.dependencies import get_optional_user_id_from_auth
from src.security.guards import guard_free_llm_call

router = APIRouter(prefix="/profile")
logger = logging.getLogger(__name__)


@router.post("/draft", response_model=Profile)
def draft(
    payload: ProfileRequest,
    request: Request,
    user_id: str | None = Depends(get_optional_user_id_from_auth),
    x_turnstile_token: str | None = Header(default=None),
):
    """Writes headline options and an About text.

    Raises:
        HTTPException: 400/429/503 for abuse checks, 502 if writing fails.
    """
    guard_free_llm_call(request, user_id, x_turnstile_token)
    try:
        return write_profile(payload)
    except Exception:
        logger.exception("Profile writing failed")
        raise HTTPException(status_code=502, detail="Could not write your profile text. Please try again.")
