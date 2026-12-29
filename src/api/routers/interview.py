"""Interview kit: free, guarded like the other free AI calls."""

import logging
from collections.abc import Iterator

from fastapi import APIRouter, Depends, Header, HTTPException, Request

from src.agent.interview_kit import Kit, KitRequest, stream_kit, write_kit
from src.api.dependencies import get_optional_user_id_from_auth
from src.api.services import sse_response, to_sse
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


@router.post("/kit/stream")
def kit_stream(
    payload: KitRequest,
    request: Request,
    user_id: str | None = Depends(get_optional_user_id_from_auth),
    x_turnstile_token: str | None = Header(default=None),
):
    """Streams an interview kit as Server-Sent Events."""
    guard_free_llm_call(request, user_id, x_turnstile_token)

    def event_stream() -> Iterator[str]:
        try:
            for event in stream_kit(payload):
                yield to_sse(event)
        except Exception:
            logger.exception("Interview kit streaming failed")
            yield to_sse({"event": "error", "detail": "Could not build the kit. Please try again."})

    return sse_response(event_stream())
