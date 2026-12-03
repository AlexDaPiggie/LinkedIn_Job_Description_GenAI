"""Abuse protection shared by every free endpoint that calls an LLM."""

from fastapi import Request

from src.security.limits import check_global_cap, check_guest_limit, check_user_limit, client_ip
from src.security.turnstile import verify_turnstile


def guard_free_llm_call(request: Request, user_id: str | None, turnstile_token: str | None) -> None:
    """Applies abuse protection to a free LLM endpoint.

    Signed-in users get a per-user hourly limit. Guests must pass Turnstile
    and are limited per IP per day. Everyone counts against the global cap.

    Raises:
        HTTPException: 400/429/503 when a check fails.
    """
    if user_id:
        check_user_limit(user_id)
    else:
        verify_turnstile(turnstile_token, client_ip(request))
        check_guest_limit(request)
    check_global_cap()
