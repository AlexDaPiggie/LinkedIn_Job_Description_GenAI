"""Headline and About writer: free, guarded like the other free AI calls."""

import logging
from collections.abc import Iterator

from fastapi import APIRouter, Depends, Header, HTTPException, Request

from src.agent.profile_writer import Profile, ProfileRequest, stream_profile, write_profile
from src.api.dependencies import get_optional_user_id_from_auth
from src.api.services import sse_response, to_sse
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


@router.post("/draft/stream")
def draft_stream(
    payload: ProfileRequest,
    request: Request,
    user_id: str | None = Depends(get_optional_user_id_from_auth),
    x_turnstile_token: str | None = Header(default=None),
):
    """Streams profile headlines and About text as Server-Sent Events."""
    guard_free_llm_call(request, user_id, x_turnstile_token)

    def event_stream() -> Iterator[str]:
        try:
            for event in stream_profile(payload):
                yield to_sse(event)
        except Exception:
            logger.exception("Profile streaming failed")
            yield to_sse({"event": "error", "detail": "Could not write your profile text. Please try again."})

    return sse_response(event_stream())
