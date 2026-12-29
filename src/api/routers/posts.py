"""LinkedIn post drafting: free, guarded like the other free AI calls."""

import logging
from collections.abc import Iterator

from fastapi import APIRouter, Depends, Header, HTTPException, Request

from src.agent.post_writer import PostRequest, stream_post, write_post
from src.api.dependencies import get_optional_user_id_from_auth
from src.api.services import sse_response, to_sse
from src.security.guards import guard_free_llm_call

router = APIRouter(prefix="/post")
logger = logging.getLogger(__name__)


@router.post("/draft")
def draft(
    payload: PostRequest,
    request: Request,
    user_id: str | None = Depends(get_optional_user_id_from_auth),
    x_turnstile_token: str | None = Header(default=None),
):
    """Drafts a LinkedIn post from the user's notes.

    Raises:
        HTTPException: 400/429/503 for abuse checks, 502 if drafting fails.
    """
    guard_free_llm_call(request, user_id, x_turnstile_token)
    try:
        return {"post": write_post(payload)}
    except Exception:
        logger.exception("Post drafting failed")
        raise HTTPException(status_code=502, detail="Could not write a draft. Please try again.")


@router.post("/draft/stream")
def draft_stream(
    payload: PostRequest,
    request: Request,
    user_id: str | None = Depends(get_optional_user_id_from_auth),
    x_turnstile_token: str | None = Header(default=None),
):
    """Streams a LinkedIn post draft as Server-Sent Events."""
    guard_free_llm_call(request, user_id, x_turnstile_token)

    def event_stream() -> Iterator[str]:
        try:
            for event in stream_post(payload):
                yield to_sse(event)
        except Exception:
            logger.exception("Post streaming failed")
            yield to_sse({"event": "error", "detail": "Could not write a draft. Please try again."})

    return sse_response(event_stream())
