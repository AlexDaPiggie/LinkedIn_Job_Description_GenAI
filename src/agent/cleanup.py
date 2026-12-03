"""Tidies text returned by a model before it is shown to a user."""

import re

_EM_DASH = chr(0x2014)
_EN_DASH = chr(0x2013)


def clean_text(value) -> str:
    """Returns a string without Markdown marks or long dashes.

    Anything that is not a string becomes an empty string.
    """
    if not isinstance(value, str):
        return ""
    text = re.sub(r"^#{1,6}[ \t]+", "", value, flags=re.MULTILINE)
    text = text.replace("**", "").replace("__", "")
    text = re.sub(rf"[ \t]*{_EM_DASH}[ \t]*", " - ", text).replace(_EN_DASH, "-")
    return text.strip()
