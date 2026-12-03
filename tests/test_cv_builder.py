"""Checks the resume builder page and that its text works with the matcher."""

import shutil
import subprocess
from datetime import date
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from src.api.main import app
from src.matching import match_resume

ROOT = Path(__file__).resolve().parent.parent


def test_resume_builder_page_is_served():
    client = TestClient(app)
    for path in ("/resume-builder/", "/resume-builder/cv-core.js", "/resume-builder/builder.js"):
        assert client.get(path).status_code == 200


@pytest.mark.skipif(not shutil.which("node"), reason="needs Node.js")
def test_builder_text_is_read_correctly_by_the_matcher():
    script = (
        "const core = require('./front_end/resume-builder/cv-core.js');"
        "process.stdout.write(core.toPlainText(core.exampleCv()));"
    )
    text = subprocess.run(
        ["node", "-e", script], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True
    ).stdout
    report = match_resume(text, "Requirements: Python and Docker. 3+ years of experience.", date(2026, 1, 1))
    assert {item.name for item in report.matched} == {"Python", "Docker"}
    assert report.experience.met is True
    failed = {check.code for check in report.checks if not check.ok}
    assert failed <= {"length"}
