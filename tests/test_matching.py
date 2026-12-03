"""Tests for the rule-based CV vs job matcher. No network, no LLM."""

from datetime import date

from src.matching import match_resume
from src.matching.experience import required_years, resume_years
from src.matching.skills import find_skills

JOB = """Senior Backend Engineer

Requirements:
- 5+ years of experience building APIs
- Python, PostgreSQL and Docker
- Kubernetes in production

Nice to have:
- Terraform
- GraphQL
"""

RESUME = """Jane Doe
jane@example.com | +1 415 555 0100 | linkedin.com/in/janedoe

Experience
Backend Developer, Acme (Jan 2019 - Present)
- Built Python services on Postgres that cut latency by 40%
- Shipped 12 releases with Docker and GraphQL

Education
BSc Computer Science, State University (2014 - 2018)

Skills
Python, Postgres, Docker, GraphQL
"""

TODAY = date(2026, 1, 1)


def names(items):
    return {item.name for item in items}


# --- skill detection ------------------------------------------------------

def test_aliases_map_to_one_skill_name():
    assert find_skills("We use Postgres and k8s") == {"PostgreSQL", "Kubernetes"}


def test_symbol_skills_are_found():
    assert {"C++", "C#", "Node.js", ".NET"} <= find_skills("C++, C#, Node.js and .NET")


def test_java_is_not_found_inside_javascript():
    assert find_skills("JavaScript only") == {"JavaScript"}


def test_go_and_r_need_list_context():
    assert find_skills("Go to market fast. R&D team.") == {"Go-to-market"}
    assert {"Go", "R"} <= find_skills("Languages: Python, Go, R, SQL")


# --- experience -----------------------------------------------------------

def test_required_years_reads_minimum_from_job():
    assert required_years("At least 3 years of Python. 5+ years of experience.") == 5
    assert required_years("3-5 years experience") == 3
    assert required_years("Great team, 40 hours a week") is None


def test_company_age_is_not_a_requirement():
    assert required_years("We have been trusted for 25 years.") is None


def test_resume_years_come_from_experience_dates_not_education():
    assert resume_years(RESUME, TODAY) == 7.0


def test_overlapping_jobs_are_not_counted_twice():
    text = "Experience\nA (2018 - 2022)\nB (2020 - 2024)\n"
    assert resume_years(text, TODAY) == 6.0


def test_resume_without_dates_has_unknown_years():
    assert resume_years("Experience\nDid things", TODAY) is None


# --- matching -------------------------------------------------------------

def test_matched_and_missing_skills_are_split():
    report = match_resume(RESUME, JOB, TODAY)
    assert {"Python", "PostgreSQL", "Docker", "GraphQL"} <= names(report.matched)
    assert {"Kubernetes", "Terraform"} <= names(report.missing)


def test_nice_to_have_skills_are_marked_not_required():
    report = match_resume(RESUME, JOB, TODAY)
    required = {item.name: item.required for item in report.matched + report.missing}
    assert required["Kubernetes"] is True
    assert required["Terraform"] is False


def test_missing_required_skill_costs_more_than_missing_optional():
    without_required = match_resume(RESUME.replace("Python", ""), JOB, TODAY)
    without_optional = match_resume(RESUME.replace("GraphQL", ""), JOB, TODAY)
    assert without_required.score < without_optional.score


def test_experience_gap_is_reported():
    short = "Experience\nDev (2024 - Present)\nPython"
    report = match_resume(short, JOB, TODAY)
    assert report.experience.required_years == 5
    assert report.experience.resume_years == 2.0
    assert report.experience.met is False


def test_resume_checks_flag_missing_contact_and_numbers():
    report = match_resume("Skills\nPython", JOB, TODAY)
    failed = {check.code for check in report.checks if not check.ok}
    assert {"email", "phone", "experience_section", "measurable_results"} <= failed


def test_good_resume_passes_basic_checks():
    report = match_resume(RESUME, JOB, TODAY)
    failed = {check.code for check in report.checks if not check.ok}
    assert failed == {"length"}


def test_no_score_when_job_has_no_recognised_skills():
    report = match_resume(RESUME, "We want a nice person to water the plants daily.", TODAY)
    assert report.score is None
    assert report.note


def test_repeated_job_words_missing_from_resume_are_listed():
    job = JOB + "\nYou will own logistics. Logistics experience helps."
    report = match_resume(RESUME, job, TODAY)
    assert "logistics" in report.missing_keywords


def test_score_stays_between_0_and_100():
    assert 0 <= match_resume("x", JOB, TODAY).score <= 100
    assert match_resume(RESUME, JOB, TODAY).score > 60


def test_date_ranges_are_not_mistaken_for_a_phone_number():
    text = "Experience\nDev (2014 - 2018)\nLead (2019-2023)\njane@example.com"
    checks = {check.code: check.ok for check in match_resume(text, JOB, TODAY).checks}
    assert checks["phone"] is False


def test_common_phone_formats_are_found():
    for number in ("+1 415 555 0100", "(415) 555-0100", "+84 912 345 678", "0912345678"):
        checks = {check.code: check.ok for check in match_resume(number, JOB, TODAY).checks}
        assert checks["phone"] is True, number
