"""Splits a CV into sections by its headings."""

EXPERIENCE_HEADINGS = (
    "experience", "work experience", "professional experience", "employment",
    "employment history", "work history", "relevant experience",
)
EDUCATION_HEADINGS = ("education", "academic background", "qualifications")
SKILLS_HEADINGS = ("skills", "technical skills", "key skills", "core skills", "core competencies")
OTHER_HEADINGS = (
    "summary", "profile", "projects", "certifications", "certificates", "awards",
    "languages", "interests", "volunteering", "publications", "about me",
)

_KIND_BY_HEADING = {
    **{heading: "experience" for heading in EXPERIENCE_HEADINGS},
    **{heading: "education" for heading in EDUCATION_HEADINGS},
    **{heading: "skills" for heading in SKILLS_HEADINGS},
    **{heading: "other" for heading in OTHER_HEADINGS},
}


def split_sections(text: str) -> dict[str, str]:
    """Groups CV lines under "experience", "education", "skills" or "other".

    Lines before the first recognised heading go under "header". Only kinds
    that actually appear are present in the result.
    """
    sections: dict[str, list[str]] = {}
    current = "header"
    for line in text.splitlines():
        key = line.strip().strip("#*:|-_ ").lower()
        if key in _KIND_BY_HEADING:
            current = _KIND_BY_HEADING[key]
            sections.setdefault(current, [])
        else:
            sections.setdefault(current, []).append(line)
    return {kind: "\n".join(lines) for kind, lines in sections.items()}
