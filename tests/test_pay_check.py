"""Tests for the pay transparency checker. Rule-based, no network."""

import time

import pytest
from fastapi.testclient import TestClient

from src.api.main import app
from src.quality.jurisdictions import JURISDICTIONS, get_jurisdiction
from src.quality.pay_check import check_ad, find_pay
from src.security import limits

FILLER = "We are hiring a backend developer to build and run our services. "
BENEFITS = " Benefits include health insurance and paid time off."


@pytest.fixture(autouse=True)
def clean():
    limits.reset_for_tests()


@pytest.fixture
def client():
    return TestClient(app)


def one(text, code, employees=None):
    return check_ad(text, [code], employees).results[0]


def codes(result, status):
    return {item.code for item in result.items if item.status == status}


@pytest.mark.parametrize("text, low, high, period", [
    ("Salary: $80,000 - $95,000", 80000, 95000, "year"),
    ("Pay range $80k-$95k per year", 80000, 95000, "year"),
    ("Compensation: $80-95k", 80000, 95000, "year"),
    ("Salary between $70,000 and $85,000.", 70000, 85000, "year"),
    ("Salary 80,000 to 95,000 CAD annually", 80000, 95000, "year"),
    ("$25 - $30 per hour", 25, 30, "hour"),
    ("Hourly rate: $22.50 to $27.75", 22.5, 27.75, "hour"),
    ("Salary: 60.000 " + chr(0x20AC) + " " + chr(0x2013) + " 70.000 " + chr(0x20AC), 60000, 70000, "year"),
    ("Base salary: $120,000", 120000, 120000, "year"),
])
def test_pay_is_found(text, low, high, period):
    pay = find_pay(text)
    assert (pay.low, pay.high, pay.period, pay.open_ended) == (low, high, period, False)


@pytest.mark.parametrize("text", [
    "Salary up to $95,000",
    "Starting at $20 per hour",
    "Pay: $80,000+",
    "$25/hr and up",
    "Salary from $70,000",
])
def test_open_ended_pay_is_flagged(text):
    assert find_pay(text).open_ended


@pytest.mark.parametrize("text", [
    "We raised $20 million last year.",
    "$2,000 yearly learning budget.",
    "We offer a $500 referral bonus.",
    "Our revenue grew to $5M - $10M.",
    "3-5 years of experience, team of 10 to 12.",
    "We match your 401(k).",
    "Competitive salary.",
])
def test_other_numbers_are_not_pay(text):
    assert find_pay(text) is None


def test_missing_pay_fails_where_the_ad_must_show_it():
    result = one(FILLER + "Competitive salary.", "US-CA")
    assert result.verdict == "missing"
    assert "pay_missing" in codes(result, "fix")


def test_good_ad_has_no_problems():
    result = one(FILLER + "Salary: $80,000 - $95,000." + BENEFITS, "US-WA", 200)
    assert result.verdict == "no_problems_found"
    assert codes(result, "fix") == set()


def test_benefits_are_required_only_in_some_places():
    ad = FILLER + "Salary: $80,000 - $95,000."
    assert "benefits_missing" in codes(one(ad, "US-WA", 50), "fix")
    assert "benefits_missing" not in codes(one(ad, "US-CA", 50), "fix")


def test_small_employers_are_below_the_threshold():
    result = one(FILLER, "US-CA", 5)
    assert result.verdict == "not_required"
    assert codes(result, "fix") == set()


def test_unknown_headcount_asks_the_user_to_check():
    assert "headcount_unknown" in codes(one(FILLER, "US-HI"), "check")
    assert "headcount_unknown" not in codes(one(FILLER, "US-CO"), "check")


def test_open_ended_range_is_a_problem():
    result = one(FILLER + "Salary up to $95,000.", "CA-BC")
    assert result.verdict == "issues"
    assert "pay_open_ended" in codes(result, "fix")


def test_ontario_limits_the_width_of_the_range():
    wide = one(FILLER + "Salary: $80,000 - $140,000 CAD.", "CA-ON", 100)
    narrow = one(FILLER + "Salary: $80,000 - $120,000 CAD.", "CA-ON", 100)
    high = one(FILLER + "Salary: $180,000 - $260,000 CAD.", "CA-ON", 100)
    assert "range_over_cap" in codes(wide, "fix")
    assert "range_over_cap" not in codes(narrow, "fix")
    assert "range_over_cap" not in codes(high, "fix")
    assert {"ontario_ai", "ontario_vacancy"} <= codes(narrow, "check")


def test_very_wide_ranges_are_questioned_elsewhere():
    assert "range_wide" in codes(one(FILLER + "Salary: $40,000 - $150,000", "US-NY", 20), "check")


def test_eu_is_not_given_a_pass_or_fail_for_missing_pay():
    result = one(FILLER, "EU")
    assert result.verdict == "depends"
    assert codes(result, "fix") == set()


def test_asking_for_past_pay_is_questioned():
    ad = FILLER + "Salary: $80,000 - $95,000. Send your current salary with your CV."
    assert "salary_history" in codes(one(ad, "US-NY", 20), "check")


def test_several_places_are_checked_at_once():
    report = check_ad(FILLER + "Salary up to $90,000", ["US-NY", "US-WA"], 100)
    assert [result.code for result in report.results] == ["US-NY", "US-WA"]
    assert report.pay_found == "up to 90,000 per year"


@pytest.mark.parametrize("code", ["US-CT", "US-DC", "US-HI", "US-IL", "US-MA", "US-MD", "US-ME", "US-MN", "US-NJ", "US-VT", "CA-PE"])
def test_newer_places_are_listed(code):
    assert get_jurisdiction(code).pay_required


def test_every_listed_rule_is_complete():
    for item in JURISDICTIONS:
        assert item.note
        assert item.min_employees >= 1


def test_route_returns_results_without_an_account(client):
    response = client.post("/pay-check", json={"ad_text": FILLER, "locations": ["US-CO"]})
    assert response.status_code == 200
    body = response.json()
    assert body["results"][0]["verdict"] == "missing"
    assert body["reviewed"]


@pytest.mark.parametrize("body", [
    {"ad_text": "short", "locations": ["US-CO"]},
    {"ad_text": "x" * 30_001, "locations": ["US-CO"]},
    {"ad_text": FILLER, "locations": []},
    {"ad_text": FILLER, "locations": ["XX"]},
    {"ad_text": FILLER, "locations": ["none"]},
    {"ad_text": FILLER, "locations": ["US-CO"], "employees": 0},
])
def test_bad_input_is_rejected(client, body):
    assert client.post("/pay-check", json=body).status_code == 422


def test_route_has_a_daily_limit(client, monkeypatch):
    monkeypatch.setattr(limits, "TOOL_DAILY_LIMIT", 1)
    body = {"ad_text": FILLER, "locations": ["US-CO"]}
    assert client.post("/pay-check", json=body).status_code == 200
    assert client.post("/pay-check", json=body).status_code == 429


def test_huge_digit_runs_are_handled_quickly():
    find_pay("$" + "1," * 15_000)
    find_pay("salary " + "9" * 29_000)


@pytest.mark.parametrize("unit", ["$5 x ", "salary $5 x ", "$5 and ", "$5 budget "])
def test_many_amounts_in_one_sentence_are_handled_quickly(unit):
    text = unit * (30_000 // len(unit))
    started = time.perf_counter()
    find_pay(text)
    assert time.perf_counter() - started < 0.5


def test_open_ended_words_are_found_among_other_amounts():
    assert find_pay("Salary " + "x " * 50 + "up to    " + " " * 40 + "$95,000").open_ended
    assert find_pay("Salary $90,000 CAD up to $95,000").label == "90,000 per year"


def test_page_is_served_and_listed(client):
    for path in ("/pay-transparency-checker/", "/pay-transparency-checker/pay.js", "/pay-transparency-checker/pay.css"):
        assert client.get(path).status_code == 200
    for path in ("/tools/", "/sitemap.xml"):
        assert "/pay-transparency-checker/" in client.get(path).text


def test_pay_check_stream_yields_meta_results_and_done(client):
    import json

    response = client.post("/pay-check/stream", json={"ad_text": FILLER, "locations": ["US-CO", "US-CA"]})
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/event-stream")
    events = [
        json.loads(block.strip().removeprefix("data:").strip())
        for block in response.text.strip().split("\n\n")
        if block.strip().startswith("data:")
    ]
    assert events[0]["event"] == "meta"
    assert events[0]["reviewed"]
    results = [e["data"] for e in events if e["event"] == "result"]
    assert [r["code"] for r in results] == ["US-CO", "US-CA"]
    assert events[-1] == {"event": "done"}
