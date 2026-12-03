"""Pay-transparency rules by jurisdiction.

Summary for a UI hint only. This is NOT legal advice: laws change, have
employer-size thresholds and exceptions. Verify with counsel.
Sources: state and provincial labour agencies, law-firm summaries, and the
EU Pay Transparency Directive (2023/970, transposition deadline 7 June 2026;
many member states are late, so national rules vary). Update `REVIEWED` when
the list is checked again.
"""

from typing import Literal

from pydantic import BaseModel

REVIEWED = "3 December 2026"


class Jurisdiction(BaseModel):
    """A pay-transparency jurisdiction.

    Attributes:
        code: Stable id used in requests.
        label: Name shown to users.
        pay_required: Whether a pay range is generally required in the ad.
        note: Short explanation shown beside the field.
        min_employees: Smallest employer the rule covers.
        benefits_required: Whether the ad must also describe benefits.
        rule: "posting" if the ad itself must show pay, "varies" if it
            depends on national law, "none" if no rule is listed.
    """

    code: str
    label: str
    pay_required: bool
    note: str
    min_employees: int = 1
    benefits_required: bool = False
    rule: Literal["posting", "varies", "none"] = "posting"


JURISDICTIONS = [
    Jurisdiction(code="none", label="Other / not listed", pay_required=False,
                 note="No known pay-range rule. Adding pay still gets more applicants.", rule="none"),
    Jurisdiction(code="US-CA", label="California, US", pay_required=True,
                 note="Employers with 15+ staff must include the pay scale.", min_employees=15),
    Jurisdiction(code="US-CO", label="Colorado, US", pay_required=True,
                 note="Pay range and benefits notice required in the posting.", benefits_required=True),
    Jurisdiction(code="US-CT", label="Connecticut, US", pay_required=True,
                 note="Wage range and benefits required in postings (from 1 October 2026).", benefits_required=True),
    Jurisdiction(code="US-DC", label="District of Columbia, US", pay_required=True,
                 note="Minimum and maximum pay required in job ads."),
    Jurisdiction(code="US-HI", label="Hawaii, US", pay_required=True,
                 note="Employers with 50+ staff must list an hourly rate or salary range.", min_employees=50),
    Jurisdiction(code="US-IL", label="Illinois, US", pay_required=True,
                 note="Employers with 15+ staff must include pay and benefits.", min_employees=15, benefits_required=True),
    Jurisdiction(code="US-ME", label="Maine, US", pay_required=True,
                 note="Employers with 10+ staff must include the pay range (from 29 July 2026).", min_employees=10),
    Jurisdiction(code="US-MD", label="Maryland, US", pay_required=True,
                 note="Wage range and benefits required in every posting.", benefits_required=True),
    Jurisdiction(code="US-MA", label="Massachusetts, US", pay_required=True,
                 note="Employers with 25+ staff must include the pay range.", min_employees=25),
    Jurisdiction(code="US-MN", label="Minnesota, US", pay_required=True,
                 note="Employers with 30+ staff must include pay and benefits.", min_employees=30, benefits_required=True),
    Jurisdiction(code="US-NJ", label="New Jersey, US", pay_required=True,
                 note="Employers with 10+ staff must include pay and benefits.", min_employees=10, benefits_required=True),
    Jurisdiction(code="US-NY", label="New York State, US", pay_required=True,
                 note="Employers with 4+ staff must include the pay range.", min_employees=4),
    Jurisdiction(code="US-NYC", label="New York City, US", pay_required=True,
                 note="Employers with 4+ staff must show minimum and maximum pay.", min_employees=4),
    Jurisdiction(code="US-VT", label="Vermont, US", pay_required=True,
                 note="Employers with 5+ staff must include pay in postings.", min_employees=5),
    Jurisdiction(code="US-VA", label="Virginia, US", pay_required=True,
                 note="Pay range required in postings (from 1 July 2026)."),
    Jurisdiction(code="US-WA", label="Washington, US", pay_required=True,
                 note="Employers with 15+ staff must list wage scale and benefits.", min_employees=15, benefits_required=True),
    Jurisdiction(code="CA-BC", label="British Columbia, Canada", pay_required=True,
                 note="Expected pay or range required in every public posting."),
    Jurisdiction(code="CA-ON", label="Ontario, Canada", pay_required=True,
                 note="Employers with 25+ staff must state expected pay or a range (from 2026).", min_employees=25),
    Jurisdiction(code="CA-PE", label="Prince Edward Island, Canada", pay_required=True,
                 note="Expected pay or range required in public postings."),
    Jurisdiction(code="EU", label="European Union", pay_required=True,
                 note="Directive 2023/970: pay or range in the ad or before the interview. National rules vary.", rule="varies"),
]

_BY_CODE = {item.code: item for item in JURISDICTIONS}


def get_jurisdiction(code: str) -> Jurisdiction:
    """Returns the jurisdiction for a code, or the "none" entry if unknown."""
    return _BY_CODE.get(code, _BY_CODE["none"])


def pay_required_for(code: str) -> bool:
    """Whether the jurisdiction generally requires a pay range."""
    return get_jurisdiction(code).pay_required
