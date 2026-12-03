"""Rule-based CV vs job description matching (no LLM calls)."""

from src.matching.matcher import MatchReport, match_resume

__all__ = ["MatchReport", "match_resume"]
