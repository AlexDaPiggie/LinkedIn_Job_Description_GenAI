"""LinkedIn post drafting: free, guarded like the other free AI calls."""

import logging

from fastapi import APIRouter, Depends, Header, HTTPException, Request

from src.agent.post_writer import PostRequest, write_post
from src.api.dependencies import get_optional_user_id_from_auth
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
