"""
Deterministic 2-pass substring quote matcher.
Verifies that a quote exists verbatim (Pass 1) or modulo smart-quotes/whitespace (Pass 2)
inside raw_text, returning exact [start_offset, end_offset] character indices.
"""

from dataclasses import dataclass
from typing import List, Optional, Tuple


@dataclass(frozen=True)
class QuoteMatchResult:
    matched: bool
    start_offset: Optional[int]
    end_offset: Optional[int]


def _normalize_char(ch: str) -> str:
    if ch in ("\u201c", "\u201d"):
        return '"'
    if ch in ("\u2018", "\u2019"):
        return "'"
    if ch in ("\u2014", "\u2013"):
        return "-"
    return ch


def _build_normalized_with_map(text: str) -> Tuple[str, List[int]]:
    normalized_chars: List[str] = []
    index_map: List[int] = []
    prev_was_space = False

    for i, raw_ch in enumerate(text):
        if raw_ch.isspace():
            if not prev_was_space and normalized_chars:
                normalized_chars.append(" ")
                index_map.append(i)
            prev_was_space = True
        else:
            normalized_chars.append(_normalize_char(raw_ch).lower())
            index_map.append(i)
            prev_was_space = False

    # Trim trailing space if any
    if normalized_chars and normalized_chars[-1] == " ":
        normalized_chars.pop()
        index_map.pop()

    return "".join(normalized_chars), index_map


def verify_quote_span(raw_text: str, quote: Optional[str]) -> QuoteMatchResult:
    """
    Verifies that `quote` exists verbatim (Pass 1) or normalized (Pass 2)
    inside `raw_text`, returning exact character offsets into `raw_text`.
    """
    if not raw_text or not quote:
        return QuoteMatchResult(matched=False, start_offset=None, end_offset=None)

    trimmed = quote.strip()
    if not trimmed:
        return QuoteMatchResult(matched=False, start_offset=None, end_offset=None)

    # Pass 1a: Exact match
    exact_idx = raw_text.find(trimmed)
    if exact_idx != -1:
        return QuoteMatchResult(
            matched=True,
            start_offset=exact_idx,
            end_offset=exact_idx + len(trimmed),
        )

    # Pass 1b: Case-insensitive exact match
    lower_idx = raw_text.lower().find(trimmed.lower())
    if lower_idx != -1:
        return QuoteMatchResult(
            matched=True,
            start_offset=lower_idx,
            end_offset=lower_idx + len(trimmed),
        )

    # Pass 2: Normalized smart quotes + collapsed whitespace mapped back to raw_text indices
    norm_raw, index_map = _build_normalized_with_map(raw_text)
    norm_quote, _ = _build_normalized_with_map(trimmed)

    if not norm_quote:
        return QuoteMatchResult(matched=False, start_offset=None, end_offset=None)

    norm_idx = norm_raw.find(norm_quote)
    if norm_idx == -1:
        return QuoteMatchResult(matched=False, start_offset=None, end_offset=None)

    start_offset = index_map[norm_idx]
    last_norm_idx = norm_idx + len(norm_quote) - 1
    end_offset = index_map[last_norm_idx] + 1

    return QuoteMatchResult(
        matched=True,
        start_offset=start_offset,
        end_offset=end_offset,
    )
