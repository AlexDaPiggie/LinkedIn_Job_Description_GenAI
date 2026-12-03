"""CV vs job match endpoints. Free, no account, no AI call, nothing stored."""

from fastapi import APIRouter, File, HTTPException, Request, UploadFile
from pydantic import BaseModel, Field

from src.agent.doc_parser import extract_text_from_file
from src.api.services import MAX_UPLOAD_BYTES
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
