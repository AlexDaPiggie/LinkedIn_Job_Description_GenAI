"""Pay transparency check. Free, no account, no AI call, nothing stored."""

from collections.abc import Iterator

from fastapi import APIRouter, Request
from pydantic import BaseModel, Field, field_validator

from src.api.services import sse_response, to_sse
from src.quality.jurisdictions import JURISDICTIONS
from src.quality.pay_check import PayReport, check_ad
from src.security.limits import check_tool_limit

router = APIRouter(prefix="/pay-check")

_PLACES = {item.code for item in JURISDICTIONS if item.rule != "none"}


class PayCheckRequest(BaseModel):
    """Request body for a pay check.

    Attributes:
        ad_text: The job ad.
        locations: Codes of the places to check against.
        employees: Employer headcount, if the user gave it.
    """

    ad_text: str = Field(min_length=40, max_length=30_000)
    locations: list[str] = Field(min_length=1, max_length=len(_PLACES))
    employees: int | None = Field(default=None, ge=1)

    @field_validator("locations")
    @classmethod
    def _known(cls, value: list[str]) -> list[str]:
        if not set(value) <= _PLACES:
            raise ValueError("Unknown location")
        return list(dict.fromkeys(value))


@router.post("", response_model=PayReport)
def pay_check(payload: PayCheckRequest, request: Request):
    """Checks a job ad against pay-transparency rules."""
    check_tool_limit(request)
    return check_ad(payload.ad_text, payload.locations, payload.employees)


@router.post("/stream")
def pay_check_stream(payload: PayCheckRequest, request: Request):
    """Streams pay-transparency check results as Server-Sent Events."""
    check_tool_limit(request)
    report = check_ad(payload.ad_text, payload.locations, payload.employees)

    def event_stream() -> Iterator[str]:
        yield to_sse({"event": "meta", "pay_found": report.pay_found, "reviewed": report.reviewed})
        for item in report.results:
            yield to_sse({"event": "result", "data": item.model_dump()})
        yield to_sse({"event": "done"})

    return sse_response(event_stream())
