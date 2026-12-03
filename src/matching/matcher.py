"""Compares a CV with a job description. Pure rules, no network or LLM."""

import re
from collections import Counter
from datetime import date

from pydantic import BaseModel, Field

from src.matching.experience import required_years, resume_years
from src.matching.sections import split_sections
from src.matching.skills import CATEGORIES, SKILL_WORDS, find_skills

REQUIRED_WEIGHT = 3
OPTIONAL_WEIGHT = 1
# Share of the score per part. Parts that do not apply are left out.
SCORE_PARTS = {"skills": 70, "experience": 15, "keywords": 5, "basics": 10}
MAX_KEYWORDS = 8
MIN_KEYWORD_COUNT = 2
WORDS_SHORT = 250
WORDS_LONG = 1100
MIN_NUMBER_LINES = 2

_OPTIONAL_RE = re.compile(r"nice[- ]to[- ]haves?|preferred|bonus|(?:a|is a) plus|desirable", re.IGNORECASE)
_REQUIRED_HEADING_RE = re.compile(
    r"requirement|responsibilit|qualification|must|what you|you have|you will|about the", re.IGNORECASE
)
_BULLET_RE = re.compile(r"^\s*(?:[-*•]|\d+[.)])\s+")

_STOP_WORDS = frozenset(
    """about above across after also among and any are around based been before being benefits best
    both build building business candidate candidates company could day days deliver description
    each environment equal etc every excellent experience experienced from full good great have
    help helps high hire ideal include includes including into join just knowledge least level like
    looking make manage may more most must need needs new nice offer opportunity other our over own
    paid part people per plus position preferred product products provide related required
    requirements responsibilities role salary senior should skills some strong such support take
    team teams than that the their them then there these they this those through time tools under
    understanding use using various very want week well what when where which while who will with
    within without work working would year years you your""".split()
)


class SkillItem(BaseModel):
    """A skill the job asks for.

    Attributes:
        name: Display name.
        category: Group the skill belongs to.
        required: False when the job lists it only as a nice-to-have.
    """

    name: str
    category: str
    required: bool


class ExperienceResult(BaseModel):
    """Years of experience asked for and shown."""

    required_years: int | None
    resume_years: float | None
    met: bool | None


class Check(BaseModel):
    """One basic readability check on the CV."""

    code: str
    ok: bool
    message: str


class MatchReport(BaseModel):
    """Result of comparing a CV with a job.

    Attributes:
        score: 0-100, or None when the job names no recognised skill.
        note: Explains a missing score.
        matched: Job skills found in the CV.
        missing: Job skills not found in the CV.
        missing_keywords: Words the job repeats that the CV never uses.
        experience: Years comparison.
        checks: Basic CV checks.
    """

    score: int | None
    note: str = ""
    matched: list[SkillItem] = Field(default_factory=list)
    missing: list[SkillItem] = Field(default_factory=list)
    missing_keywords: list[str] = Field(default_factory=list)
    experience: ExperienceResult
    checks: list[Check] = Field(default_factory=list)


def _job_skills(job_text: str) -> dict[str, bool]:
    """Maps each skill in the job to whether it is required."""
    required: dict[str, bool] = {}
    optional_block = False
    for line in job_text.splitlines():
        stripped = line.strip()
        is_heading = (
            bool(stripped) and len(stripped) <= 60 and not _BULLET_RE.match(line)
            and (stripped.endswith(":") or not find_skills(stripped))
        )
        marks_optional = bool(_OPTIONAL_RE.search(stripped))
        if is_heading and marks_optional:
            optional_block = True
        elif is_heading and _REQUIRED_HEADING_RE.search(stripped):
            optional_block = False
        line_required = not (optional_block or marks_optional)
        for name in find_skills(line):
            required[name] = required.get(name, False) or line_required
    return required


def _words(text: str) -> list[str]:
    return re.findall(r"[a-z][a-z-]{3,}", text.lower())


def _singular(word: str) -> str:
    return word[:-1] if word.endswith("s") and not word.endswith("ss") else word


def _repeated_keywords(job_text: str) -> list[str]:
    """Returns non-skill words the job uses more than once, most frequent first."""
    counts = Counter(
        _singular(word)
        for word in _words(job_text)
        if word not in _STOP_WORDS and word not in SKILL_WORDS
    )
    originals = {_singular(word): word for word in _words(job_text)}
    return [originals[stem] for stem, count in counts.most_common() if count >= MIN_KEYWORD_COUNT]


def _has_phone(text: str) -> bool:
    """Looks for a run of 9-15 digits that is not made of years."""
    without_years = re.sub(r"(?<!\d)(?:19|20)\d\d(?!\d)", "|", text)
    return any(
        9 <= len(re.sub(r"\D", "", run)) <= 15
        for run in re.findall(r"\+?\(?\d[\d ().-]+\d", without_years)
    )


def _resume_checks(resume_text: str) -> list[Check]:
    sections = split_sections(resume_text)
    word_count = len(resume_text.split())
    number_lines = sum(
        1
        for line in resume_text.splitlines()
        if _BULLET_RE.match(line) and re.search(r"\d", _BULLET_RE.sub("", line))
    )
    results = (
        ("email", bool(re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", resume_text)),
         "Email address found.", "No email address found."),
        ("phone", _has_phone(resume_text),
         "Phone number found.", "No phone number found."),
        ("experience_section", "experience" in sections,
         "Experience section found.", "No clear \"Experience\" heading. Parsers look for it."),
        ("education_section", "education" in sections,
         "Education section found.", "No clear \"Education\" heading."),
        ("skills_section", "skills" in sections,
         "Skills section found.", "No clear \"Skills\" heading."),
        ("measurable_results", number_lines >= MIN_NUMBER_LINES,
         "Bullets include numbers.", "Few bullets show numbers. Add results such as \"cut load time by 40%\"."),
        ("length", WORDS_SHORT <= word_count <= WORDS_LONG,
         f"Length is {word_count} words.",
         f"Length is {word_count} words. Most CVs work best at {WORDS_SHORT}-{WORDS_LONG}."),
    )
    return [Check(code=code, ok=ok, message=good if ok else bad) for code, ok, good, bad in results]


def match_resume(resume_text: str, job_text: str, today: date | None = None) -> MatchReport:
    """Scores how well a CV covers a job description.

    Args:
        resume_text: Plain text of the CV.
        job_text: Plain text of the job description.
        today: Date used for "Present" in CV date ranges.

    Returns:
        The match report.
    """
    today = today or date.today()
    wanted = _job_skills(job_text)
    have = find_skills(resume_text)
    items = [
        SkillItem(name=name, category=CATEGORIES[name], required=is_required)
        for name, is_required in sorted(wanted.items(), key=lambda pair: (not pair[1], pair[0].lower()))
    ]
    matched = [item for item in items if item.name in have]
    missing = [item for item in items if item.name not in have]

    keywords = _repeated_keywords(job_text)[:MAX_KEYWORDS]
    resume_stems = {_singular(word) for word in _words(resume_text)}
    missing_keywords = [word for word in keywords if _singular(word) not in resume_stems]

    asked = required_years(job_text)
    shown = resume_years(resume_text, today)
    met = None if asked is None or shown is None else shown >= asked
    checks = _resume_checks(resume_text)

    report = MatchReport(
        score=None,
        matched=matched,
        missing=missing,
        missing_keywords=missing_keywords,
        experience=ExperienceResult(required_years=asked, resume_years=shown, met=met),
        checks=checks,
    )
    if not items:
        report.note = (
            "No score: the job text names no skill this checker knows. "
            "Paste the full job description, including its requirements."
        )
        return report

    def weight(item: SkillItem) -> int:
        return REQUIRED_WEIGHT if item.required else OPTIONAL_WEIGHT

    fractions = {
        "skills": sum(map(weight, matched)) / sum(map(weight, items)),
        "basics": sum(check.ok for check in checks) / len(checks),
    }
    if asked is not None:
        fractions["experience"] = min((shown or 0) / asked, 1.0)
    if keywords:
        fractions["keywords"] = 1 - len(missing_keywords) / len(keywords)
    total = sum(SCORE_PARTS[part] for part in fractions)
    report.score = round(100 * sum(SCORE_PARTS[part] * value for part, value in fractions.items()) / total)
    return report
