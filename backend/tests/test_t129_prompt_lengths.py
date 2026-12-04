"""Tests for T129: side-length fact naming rules in extraction prompt."""

from __future__ import annotations

from app.vision.prompts import build_prompt


def test_prompt_forbids_role_words_in_side_length_facts() -> None:
    """Side length facts must name a side only by its two point ids, never with a role word."""
    prompt = build_prompt()

    assert "never with a role word" in prompt
    assert "'AC = 5 cm'" in prompt
