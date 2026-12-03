"""Rule-based check of a job ad against pay-transparency rules.

No network and no model calls. It finds the pay written in the ad and compares
it with the rules in `src.quality.jurisdictions`. A hint, not legal advice.
"""

import re
from typing import Literal, NamedTuple

from pydantic import BaseModel

from src.quality.jurisdictions import REVIEWED, Jurisdiction, get_jurisdiction

_DASHES = "-" + chr(0x2013) + chr(0x2014)
_CURRENCY = r"(?:US\$|CA\$|C\$|\$|" + chr(0x00A3) + "|" + chr(0x20AC) + r"|USD|CAD|EUR|GBP)"
# The look-behind stops the search restarting inside a long run of digits.
_NUMBER = r"(?<![\d.,])(?:\d{1,3}(?:[,.  ]\d{3}){1,3}(?:\.\d{1,2})?|\d{1,7}(?:\.\d{1,2})?)(?!\d)"
_AMOUNT = re.compile(
    rf"(?P<before>{_CURRENCY})?[ ]?(?P<number>{_NUMBER})(?P<k>[ ]?[kK](?![a-zA-Z]))?"
    rf"(?P<big>[ ]?(?:[mMbB]\b|million|billion))?(?:[ ]?(?P<after>{_CURRENCY}))?"
)
_CONNECTOR = re.compile(rf"\s*(?:[{_DASHES}]|to|and)\s*\Z", re.IGNORECASE)
_SEGMENT = re.compile(r"\n+|(?<=[.!?;])\s+(?=[A-Z])")
_PAY_WORD = re.compile(
    r"salar|\bpay\b|compensation|\bwage|\brate\b|\bOTE\b|\bearn|per hour|/ ?h(?:ou)?r\b|hourly"
    r"|annual|per (?:year|annum|month)|a year|/ ?(?:year|yr|month)",
    re.IGNORECASE,
)
_STRONG_WORD = re.compile(r"salar|base pay|pay range|\bwage|hourly|compensation", re.IGNORECASE)
_NOISE_WORD = re.compile(
    r"budget|funding|raised|revenue|bonus|stipend|allowance|reimburs|referral|valuation", re.IGNORECASE
)
_UP_TO = re.compile(r"\bup to\s*\Z", re.IGNORECASE)
_FROM = re.compile(r"\b(?:from|starting at|starts at|minimum of|at least)\s*\Z", re.IGNORECASE)
_AND_UP = re.compile(
    r"\s*(?:(?:per|an?|/)\s*(?:hour|hr|year|yr|month|annum)\s*)?(?:\+|and up\b|or more\b)", re.IGNORECASE
)
_BETWEEN = re.compile("between", re.IGNORECASE)
_PER_HOUR = re.compile(r"per hour|an hour|/ ?h(?:ou)?r\b|hourly", re.IGNORECASE)
_PER_MONTH = re.compile(r"per month|a month|/ ?month|monthly", re.IGNORECASE)
_BENEFITS = re.compile(
    r"benefit|health (?:insurance|care|plan)|dental|\b401\s?\(?k|pension|\bRRSP\b|\bPTO\b"
    r"|paid (?:time off|leave|holidays?|vacation)|vacation|insurance",
    re.IGNORECASE,
)
_PAST_PAY = re.compile(
    r"\b(?:current|previous|past|last) (?:salary|pay|compensation|wage)|\b(?:salary|pay) history", re.IGNORECASE
)
HOURS_PER_YEAR = 2080
ONTARIO_MAX_SPREAD = 50_000
ONTARIO_EXEMPT_ABOVE = 200_000
WIDE_RANGE_RATIO = 2.0


class Pay(BaseModel):
    """Pay written in an ad."""

    low: float
    high: float
    period: Literal["year", "month", "hour"]
    open_ended: bool = False
    label: str


class Item(BaseModel):
    """One observation about the ad for one place."""

    code: str
    status: Literal["fix", "check", "info", "pass"]
    message: str


class PlaceResult(BaseModel):
    """The outcome for one place."""

    code: str
    label: str
    note: str
    verdict: Literal["missing", "issues", "no_problems_found", "not_required", "depends"]
    items: list[Item]


class PayReport(BaseModel):
    """The outcome for every chosen place."""

    pay_found: str | None
    reviewed: str
    results: list[PlaceResult]


class _Facts(NamedTuple):
    """What the words of one segment say, read once for all its amounts."""

    pay_word: bool
    noise_only: bool
    period: Literal["month", "hour"] | None
    between_end: int | None


def _facts(segment: str) -> _Facts:
    between = _BETWEEN.search(segment)
    period = "hour" if _PER_HOUR.search(segment) else "month" if _PER_MONTH.search(segment) else None
    return _Facts(
        pay_word=bool(_PAY_WORD.search(segment)),
        noise_only=bool(_NOISE_WORD.search(segment)) and not _STRONG_WORD.search(segment),
        period=period,
        between_end=between.end() if between else None,
    )


def _value(match: re.Match, thousands: bool) -> float:
    number = re.sub(r"[,.  ](?=\d{3}(?!\d))", "", match["number"])
    return float(number) * (1000 if thousands else 1)


def _format(value: float) -> str:
    return f"{value:,.0f}" if value == int(value) else f"{value:,.2f}"


def _build(segment: str, facts: _Facts, start: int, first: re.Match, second: re.Match | None) -> Pay | None:
    """Turns one amount, or a pair forming a range, into pay if it looks like pay.

    `start` is where the previous amount ends. Only the words after it are read,
    so the work stays proportional to the length of the segment.
    """
    amounts = [first] + ([second] if second else [])
    if any(match["big"] for match in amounts):
        return None
    currency = any(match["before"] or match["after"] for match in amounts)
    thousands = any(match["k"] for match in amounts)
    if not (currency or (thousands and facts.pay_word)):
        return None
    if not (facts.pay_word or second):
        return None
    if facts.noise_only:
        return None

    # In "80-95k" the k belongs to both numbers.
    values = [_value(m, bool(m["k"]) or (thousands and _value(m, False) < 1000)) for m in amounts]
    low, high = values[0], values[-1]
    if high < low or high < 5:
        return None

    prefix = ""
    open_ended = False
    if not second:
        if _UP_TO.search(segment, start, first.start()):
            prefix, open_ended = "up to ", True
        elif _FROM.search(segment, start, first.start()) or _AND_UP.match(segment, first.end()):
            prefix, open_ended = "from ", True
    period = facts.period or ("hour" if high < 500 else "year")
    amount = f"{_format(low)} - {_format(high)}" if second else f"{prefix}{_format(low)}"
    return Pay(low=low, high=high, period=period, open_ended=open_ended, label=f"{amount} per {period}")


def find_pay(text: str) -> Pay | None:
    """Returns the pay stated in the ad, preferring a range. None if absent."""
    single = None
    for segment in _SEGMENT.split(text):
        matches = list(_AMOUNT.finditer(segment))
        if not matches:
            continue
        facts = _facts(segment)
        index = start = 0
        while index < len(matches):
            first = matches[index]
            second = None
            if index + 1 < len(matches):
                gap = segment[first.end() : matches[index + 1].start()]
                joined = _CONNECTOR.match(gap)
                between = facts.between_end is not None and facts.between_end <= first.start()
                if joined and (gap.strip().lower() != "and" or between):
                    second = matches[index + 1]
            pay = _build(segment, facts, start, first, second)
            if pay and second:
                return pay
            single = single or pay
            index += 2 if second else 1
            start = (second or first).end()
    return single


def _pay_items(pay: Pay | None, place: Jurisdiction) -> list[Item]:
    required = place.rule == "posting"
    if pay is None:
        return [Item(code="pay_missing", status="fix" if required else "check", message="No pay figure found in the ad.")]
    items = [Item(code="pay_found", status="pass", message=f"Pay found: {pay.label}.")]
    if pay.open_ended:
        items.append(Item(
            code="pay_open_ended", status="fix" if required else "check",
            message="Open-ended pay (such as \"up to\" or \"from\") is not a range. Give both ends.",
        ))
    elif pay.low > 0 and pay.high / pay.low > WIDE_RANGE_RATIO:
        items.append(Item(
            code="range_wide", status="check",
            message="The top of the range is more than double the bottom. Ranges must usually be set in good faith.",
        ))
    return items


def _ontario_items(text: str, pay: Pay | None) -> list[Item]:
    items = []
    if pay and not pay.open_ended:
        yearly = {"year": 1, "month": 12, "hour": HOURS_PER_YEAR}[pay.period]
        if pay.high * yearly <= ONTARIO_EXEMPT_ABOVE and (pay.high - pay.low) * yearly > ONTARIO_MAX_SPREAD:
            items.append(Item(
                code="range_over_cap", status="fix",
                message=f"Ontario caps the width of the range at {ONTARIO_MAX_SPREAD:,} a year.",
            ))
    if re.search(r"canadian (?:work )?experience", text, re.IGNORECASE):
        items.append(Item(code="ontario_experience", status="fix", message="Remove any Canadian experience requirement."))
    items.append(Item(code="ontario_ai", status="check", message="If AI screens or selects applicants, the posting must say so."))
    items.append(Item(code="ontario_vacancy", status="check", message="Say whether the posting is for an existing vacancy."))
    return items


def _check_place(text: str, pay: Pay | None, place: Jurisdiction, employees: int | None) -> PlaceResult:
    def result(verdict: str, items: list[Item]) -> PlaceResult:
        return PlaceResult(code=place.code, label=place.label, note=place.note, verdict=verdict, items=items)

    if employees is not None and employees < place.min_employees:
        return result("not_required", [Item(
            code="below_threshold", status="info",
            message=f"The listed rule starts at {place.min_employees} employees. Showing pay is still a good idea.",
        )])

    items = _pay_items(pay, place)
    if employees is None and place.min_employees > 1:
        items.append(Item(
            code="headcount_unknown", status="check",
            message=f"This rule applies from {place.min_employees} employees. Check your headcount.",
        ))
    if place.benefits_required and not _BENEFITS.search(text):
        items.append(Item(code="benefits_missing", status="fix", message="Describe the benefits. This place asks for them in the ad."))
    if place.code == "CA-ON":
        items += _ontario_items(text, pay)
    if place.code == "US-CO":
        items.append(Item(code="colorado_apply", status="check", message="Say how to apply and when applications close."))
    if place.code == "US-DC":
        items.append(Item(code="dc_healthcare", status="info", message="Tell applicants about healthcare benefits before the first interview."))
    if _PAST_PAY.search(text):
        items.append(Item(
            code="salary_history", status="check",
            message="The ad mentions past or current pay. Many places ban asking applicants for it.",
        ))

    if place.rule == "varies":
        return result("depends", items)
    failed = {item.code for item in items if item.status == "fix"}
    if "pay_missing" in failed:
        return result("missing", items)
    return result("issues" if failed else "no_problems_found", items)


def check_ad(text: str, locations: list[str], employees: int | None = None) -> PayReport:
    """Checks one ad against the rules of each chosen place."""
    pay = find_pay(text)
    results = [_check_place(text, pay, get_jurisdiction(code), employees) for code in locations]
    return PayReport(pay_found=pay.label if pay else None, reviewed=REVIEWED, results=results)
