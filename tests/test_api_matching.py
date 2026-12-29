"""API tests for the CV vs job match endpoints. No network."""

import pytest
from fastapi.testclient import TestClient

from src.api.main import app
from src.security import limits

RESUME = "Experience\nDeveloper (2019 - 2024)\nPython and Docker. jane@example.com " * 3
JOB = "Requirements: Python, Docker and Kubernetes. 3+ years of experience."


@pytest.fixture(autouse=True)
def clean_limits():
    limits.reset_for_tests()


@pytest.fixture
def client():
    return TestClient(app)


def test_match_returns_report_without_login(client):
    response = client.post("/match", json={"resume_text": RESUME, "job_text": JOB})
    assert response.status_code == 200
    body = response.json()
    assert [item["name"] for item in body["missing"]] == ["Kubernetes"]
    assert 0 <= body["score"] <= 100


def test_match_rejects_too_short_text(client):
    response = client.post("/match", json={"resume_text": "hi", "job_text": JOB})
    assert response.status_code == 422


def test_match_rejects_oversized_text(client):
    response = client.post("/match", json={"resume_text": "a" * 30_001, "job_text": JOB})
    assert response.status_code == 422


def test_match_is_rate_limited_per_ip(client, monkeypatch):
    monkeypatch.setattr(limits, "TOOL_DAILY_LIMIT", 2)
    payload = {"resume_text": RESUME, "job_text": JOB}
    assert client.post("/match", json=payload).status_code == 200
    assert client.post("/match", json=payload).status_code == 200
    assert client.post("/match", json=payload).status_code == 429


def test_tool_limit_does_not_use_up_free_ai_runs(client, monkeypatch):
    monkeypatch.setattr(limits, "GUEST_DAILY_LIMIT", 1)
    client.post("/match", json={"resume_text": RESUME, "job_text": JOB})
    assert not limits._guest_counts


def test_extract_cv_returns_plain_text(client):
    files = {"file": ("cv.txt", b"Jane Doe\nPython developer", "text/plain")}
    response = client.post("/match/extract-cv", files=files)
    assert response.status_code == 200
    assert response.json() == {"text": "Jane Doe\nPython developer"}


def test_extract_cv_rejects_unknown_type(client):
    files = {"file": ("cv.exe", b"MZ", "application/octet-stream")}
    assert client.post("/match/extract-cv", files=files).status_code == 400


def test_extract_cv_rejects_large_file(client):
    files = {"file": ("cv.txt", b"a" * (5 * 1024 * 1024 + 1), "text/plain")}
    assert client.post("/match/extract-cv", files=files).status_code == 400


def test_extract_cv_reports_unreadable_pdf(client):
    files = {"file": ("cv.pdf", b"not really a pdf", "application/pdf")}
    response = client.post("/match/extract-cv", files=files)
    assert response.status_code == 400
    assert "read" in response.json()["detail"].lower()


def test_tool_pages_are_served(client):
    for path in ("/tools/", "/resume-job-match/"):
        assert client.get(path).status_code == 200


def test_match_stream_yields_head_sections_and_done(client):
    import json

    response = client.post("/match/stream", json={"resume_text": RESUME, "job_text": JOB})
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/event-stream")
    events = [
        json.loads(block.strip().removeprefix("data:").strip())
        for block in response.text.strip().split("\n\n")
        if block.strip().startswith("data:")
    ]
    assert events[0]["event"] == "head"
    assert 0 <= events[0]["score"] <= 100
    kinds = [e["kind"] for e in events if e["event"] == "section"]
    assert "missing_required" in kinds
    assert "experience" in kinds
    assert "checks" in kinds
    assert events[-1] == {"event": "done", "score": events[0]["score"]}
