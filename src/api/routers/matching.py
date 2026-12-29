"""CV vs job match endpoints. Free, no account, no AI call, nothing stored."""

from collections.abc import Iterator

from fastapi import APIRouter, File, HTTPException, Request, UploadFile
from pydantic import BaseModel, Field

from src.agent.doc_parser import extract_text_from_file
from src.api.services import MAX_UPLOAD_BYTES, sse_response, to_sse
from src.matching import MatchReport, match_resume
from src.security.limits import check_tool_limit

router = APIRouter(prefix="/match")

MIN_TEXT_CHARS = 40
MAX_TEXT_CHARS = 30_000
CV_EXTENSIONS = (".pdf", ".docx", ".txt", ".md")


class MatchRequest(BaseModel):
    """Request body for a match."""

    resume_text: str = Field(min_length=MIN_TEXT_CHARS, max_length=MAX_TEXT_CHARS)
    job_text: str = Field(min_length=MIN_TEXT_CHARS, max_length=MAX_TEXT_CHARS)


@router.post("", response_model=MatchReport)
def match(payload: MatchRequest, request: Request):
    """Compares a CV with a job description."""
    check_tool_limit(request)
    return match_resume(payload.resume_text, payload.job_text)


@router.post("/stream")
def match_stream(payload: MatchRequest, request: Request):
    """Streams a CV vs job description match report as Server-Sent Events."""
    check_tool_limit(request)
    report = match_resume(payload.resume_text, payload.job_text)

    def event_stream() -> Iterator[str]:
        yield to_sse({"event": "head", "score": report.score, "note": report.note})
        required = [s.name for s in report.missing if s.required]
        if required:
            yield to_sse({"event": "section", "kind": "missing_required", "items": required})
        optional = [s.name for s in report.missing if not s.required]
        if optional:
            yield to_sse({"event": "section", "kind": "missing_optional", "items": optional})
        if report.matched:
            yield to_sse({"event": "section", "kind": "matched", "items": [s.name for s in report.matched]})
        if report.missing_keywords:
            yield to_sse({"event": "section", "kind": "missing_keywords", "items": list(report.missing_keywords)})
        yield to_sse({"event": "section", "kind": "experience", "data": report.experience.model_dump()})
        yield to_sse({"event": "section", "kind": "checks", "items": [c.model_dump() for c in report.checks]})
        yield to_sse({"event": "done", "score": report.score})

    return sse_response(event_stream())


@router.post("/extract-cv")
def extract_cv(request: Request, file: UploadFile = File(...)):
    """Returns the plain text of an uploaded CV so the user can review it.

    Raises:
        HTTPException: 400 for unsupported, empty, oversized or unreadable
            files, 429 over the daily limit.
    """
    filename = file.filename or ""
    if not filename.lower().endswith(CV_EXTENSIONS):
        raise HTTPException(status_code=400, detail=f"Please upload one of: {', '.join(CV_EXTENSIONS)}")
    file_bytes = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(file_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="File is too large (max 5 MB).")

    check_tool_limit(request)
    try:
        text = extract_text_from_file(file_bytes, filename)
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read this file. Paste the text instead.")
    if not text:
        raise HTTPException(
            status_code=400,
            detail="Could not read any text (is it a scanned image?). Paste the text instead.",
        )
    return {"text": text[:MAX_TEXT_CHARS]}
