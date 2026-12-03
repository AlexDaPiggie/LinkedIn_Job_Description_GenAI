"""Years of experience: what a job asks for and what a CV shows."""

import re
from datetime import date

from src.matching.sections import split_sections

MAX_REQUIRED_YEARS = 20

_YEARS_RE = re.compile(
    r"(?P<low>\d{1,2})\s*(?P<plus>\+)?\s*(?:(?:-|\u2013|to)\s*\d{1,2}\s*\+?\s*)?(?:years?|yrs?)\b",
    re.IGNORECASE,
)
_MINIMUM_RE = re.compile(r"(?:at least|minimum(?: of)?|min\.?)\s*$", re.IGNORECASE)

_MONTHS = ("jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec")
_MONTH = r"(?:(?:" + "|".join(_MONTHS) + r")[a-z]*\.?\s+|(?:0?[1-9]|1[0-2])/)?"
_RANGE_RE = re.compile(
    rf"(?P<start_month>{_MONTH})(?P<start>(?:19|20)\d{{2}})"
    r"\s*(?:-|\u2013|\u2014|to|until)\s*"
    rf"(?:(?P<end_month>{_MONTH})(?P<end>(?:19|20)\d{{2}})|(?P<now>present|now|current|today))",
    re.IGNORECASE,
)


def required_years(job_text: str) -> int | None:
    """Returns the highest minimum number of years the job asks for.

    A number counts only if it reads like a requirement: "5+ years",
    "at least 5 years" or "5 years ... experience" in the same sentence.
    """
    found = []
    for match in _YEARS_RE.finditer(job_text):
        low = int(match["low"])
        before = job_text[max(0, match.start() - 20) : match.start()]
        after = re.split(r"[.\n;]", job_text[match.end() : match.end() + 60])[0]
        is_requirement = (
            match["plus"] or _MINIMUM_RE.search(before) or "experience" in after.lower()
        )
        if is_requirement and 0 < low <= MAX_REQUIRED_YEARS:
            found.append(low)
    return max(found) if found else None


def _point(month_text: str, year: str) -> float:
    """Converts an optional month plus a year into a fractional year."""
    month = 0
    cleaned = month_text.strip().lower()
    if cleaned[:3] in _MONTHS:
        month = _MONTHS.index(cleaned[:3])
    elif cleaned.endswith("/"):
        month = int(cleaned[:-1]) - 1
    return int(year) + month / 12


def resume_years(resume_text: str, today: date) -> float | None:
    """Adds up the date ranges in a CV, counting overlapping jobs once.

    Uses the experience section when there is one, otherwise everything
    except education. Returns None when no date range is found.
    """
    sections = split_sections(resume_text)
    if "experience" in sections:
        text = sections["experience"]
    else:
        text = "\n".join(body for kind, body in sections.items() if kind != "education")

    now = today.year + (today.month - 1) / 12
    spans = []
    for match in _RANGE_RE.finditer(text):
        start = _point(match["start_month"], match["start"])
        end = now if match["now"] else _point(match["end_month"], match["end"])
        if start < end <= now + 1:
            spans.append((start, end))
    if not spans:
        return None

    total = 0.0
    covered_until = 0.0
    for start, end in sorted(spans):
        total += max(0.0, end - max(start, covered_until))
        covered_until = max(covered_until, end)
    return round(total, 1)
