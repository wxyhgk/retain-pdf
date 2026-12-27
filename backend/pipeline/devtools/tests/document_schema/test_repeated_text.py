"""识别打转：同一句话连着重复很多遍时只留一遍，并标出是哪一页。"""

from __future__ import annotations

import copy
from pathlib import Path

import pytest

from retainpdf_pipeline.ocr.document_schema.adapters import adapt_payload_to_document_v1_with_report
from retainpdf_pipeline.ocr.document_schema.repeated_text import MIN_REPEATS
from retainpdf_pipeline.ocr.document_schema.repeated_text import collapse_repeated_blocks
from retainpdf_pipeline.ocr.document_schema.repeated_text import collapse_repeated_text

SENTENCE = "Where was the ball before the garden?"


def test_repeated_lines_keep_one_copy_and_the_text_around_them() -> None:
    text = "\n".join(["Anna got the ball.", *["Tom放下的帽子"] * 533, "Tom ", "", *[SENTENCE] * 98, "The end."])

    cleaned, runs = collapse_repeated_text(text)

    assert cleaned == "\n".join(["Anna got the ball.", "Tom放下的帽子", "Tom ", "", SENTENCE, "The end."])
    assert runs == [{"text": "Tom放下的帽子", "count": 533}, {"text": SENTENCE, "count": 98}]


def test_blank_lines_between_the_copies_do_not_hide_them() -> None:
    cleaned, runs = collapse_repeated_text("\n\n".join([SENTENCE] * 20 + ["The end."]))

    assert cleaned == f"{SENTENCE}\n\nThe end."
    assert runs == [{"text": SENTENCE, "count": 20}]


def test_a_group_of_lines_taking_turns_is_kept_once() -> None:
    cleaned, runs = collapse_repeated_text("\n".join(["Start.", *["Anna went home.", "Tom stayed there."] * 40]))

    assert cleaned == "Start.\nAnna went home.\nTom stayed there."
    assert runs == [{"text": "Anna went home. Tom stayed there.", "count": 40}]


@pytest.mark.parametrize("unit", ["the result of the model ", "模型的结果是这样，"])
def test_a_phrase_repeated_inside_one_line(unit: str) -> None:
    cleaned, runs = collapse_repeated_text("Before: " + unit * 60 + "after.")

    assert cleaned == "Before: " + unit + "after."
    assert [run["count"] for run in runs] == [60]


@pytest.mark.parametrize(
    "text",
    [
        "\n".join([SENTENCE] * (MIN_REPEATS - 1)),
        "\n".join([SENTENCE, "Anna went home."] * (MIN_REPEATS - 1)),
        "Chapter 1 " + ". " * 200 + "12",
        "Chapter 1 " + "……" * 80 + "12",
        r"Chapter 1 $" + r"\cdots " * 60 + "$ 12",
        "Card number " + "X" * 400,
        "=" * 300,
        "\n".join(["Yes"] * 40),
        "\n".join(["0.00"] * 40),
        "",
    ],
)
def test_ordinary_text_is_returned_untouched(text: str) -> None:
    assert collapse_repeated_text(text) == (text, [])


@pytest.mark.parametrize("label", ["table", "algorithm", "display_formula", "content", "image", "something_new"])
def test_only_prose_blocks_are_looked_at(label: str) -> None:
    blocks = [{"block_label": label, "block_content": "\n".join([SENTENCE] * 50)}]

    assert collapse_repeated_blocks(blocks) == (blocks, {})


def _paddle_payload(content: str) -> dict:
    def page(text: str) -> dict:
        return {
            "prunedResult": {
                "width": 1000,
                "height": 1400,
                "parsing_res_list": [
                    {"block_label": "text", "block_content": text, "block_bbox": [100, 100, 900, 700], "block_id": 0}
                ],
            },
            "markdown": {"text": "", "images": {}},
        }

    return {
        "layoutParsingResults": [page("An ordinary first page."), page(content)],
        "dataInfo": {"pages": [{"width": 1000, "height": 1400}] * 2},
    }


def _glm_payload(content: str) -> dict:
    def page(text: str) -> list[dict]:
        return [{"index": 0, "label": "text", "native_label": "text", "content": text, "bbox_2d": [100, 100, 900, 700]}]

    return {
        "layout_details": [page("An ordinary first page."), page(content)],
        "data_info": {"pages": [{"width": 1000, "height": 1400}] * 2},
    }


@pytest.mark.parametrize(("provider", "build"), [("paddle", _paddle_payload), ("glm_ocr", _glm_payload)])
def test_the_document_carries_the_cleaned_text_and_names_the_page(provider: str, build) -> None:
    payload = build("\n".join(["Anna got the ball.", *[SENTENCE] * 98]))
    original = copy.deepcopy(payload)

    document, report = adapt_payload_to_document_v1_with_report(
        payload=payload, provider=provider, document_id="loop", source_json_path=Path("result.json")
    )

    first, second = (page["blocks"][0] for page in document["pages"])
    assert second["text"] == f"Anna got the ball.\n{SENTENCE}"
    assert SENTENCE * 2 not in str(second["segments"]) and len(second["lines"]) == 2
    assert second["metadata"]["repeated_text_collapsed"] == {
        "removed_count": 97,
        "runs": [{"text": SENTENCE, "count": 98}],
    }
    assert "repeated_text_collapsed" not in first["metadata"]
    expected = {"pages": [2], "block_count": 1, "removed_count": 97}
    assert document["derived"]["repeated_text"] == report["repeated_text"] == expected
    assert report["validation"]["valid"]
    assert payload == original


def test_a_clean_document_says_nothing_about_repeats() -> None:
    document, report = adapt_payload_to_document_v1_with_report(
        payload=_paddle_payload("Another page."), provider="paddle", document_id="clean", source_json_path=Path("result.json")
    )

    assert "repeated_text" not in document["derived"] and "repeated_text" not in report
