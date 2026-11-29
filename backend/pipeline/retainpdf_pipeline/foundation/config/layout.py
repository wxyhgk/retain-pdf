from __future__ import annotations
BODY_FONT_SIZE_FACTOR = 0.9215
BODY_LEADING_FACTOR = 0.988
INNER_BBOX_SHRINK_X = 0.0
INNER_BBOX_SHRINK_Y = 0.0
INNER_BBOX_DENSE_SHRINK_X = 0.0
INNER_BBOX_DENSE_SHRINK_Y = 0.0
FONT_UNIFY_MODE = "role_min"
SOURCE_CLEANUP_STRATEGY = "pikepdf_text_strip"
DEFAULT_TEXT_OVERLAY_COVER_FILL = True
# 目录页怎么排（渲染参数 toc_mode，2026-11-28）：replace = 原位替换，只把标题的字换成译文（render/output/toc_replace；
# 2026-11-29 用户定默认）；reflow = 旧的整条重排 + 页码补画，原位替换定不了的页也退回它
TOC_MODE_REFLOW = "reflow"
TOC_MODE_REPLACE = "replace"
TOC_MODES = (TOC_MODE_REFLOW, TOC_MODE_REPLACE)
DEFAULT_TOC_MODE = TOC_MODE_REPLACE
TOC_MODE = DEFAULT_TOC_MODE
SOURCE_CLEANUP_TYPST_FILL = "typst_fill"
SOURCE_CLEANUP_PIKEPDF_TEXT_STRIP = "pikepdf_text_strip"
SOURCE_CLEANUP_BBOX_TEXT_STRIP_ALIASES = {
    SOURCE_CLEANUP_PIKEPDF_TEXT_STRIP,
    "bbox_text_strip",
    "legacy",
    "redact_restore_formulas",
}
SOURCE_CLEANUP_STRATEGIES = {
    SOURCE_CLEANUP_TYPST_FILL,
    *SOURCE_CLEANUP_BBOX_TEXT_STRIP_ALIASES,
}


def apply_layout_tuning(
    *,
    body_font_size_factor: float | None = None,
    body_leading_factor: float | None = None,
    inner_bbox_shrink_x: float | None = None,
    inner_bbox_shrink_y: float | None = None,
    inner_bbox_dense_shrink_x: float | None = None,
    inner_bbox_dense_shrink_y: float | None = None,
    font_unify_mode: str | None = None,
    source_cleanup_strategy: str | None = None,
    default_text_overlay_cover_fill: bool | None = None,
    toc_mode: str | None = None,
) -> None:
    global BODY_FONT_SIZE_FACTOR
    global BODY_LEADING_FACTOR
    global INNER_BBOX_SHRINK_X
    global INNER_BBOX_SHRINK_Y
    global INNER_BBOX_DENSE_SHRINK_X
    global INNER_BBOX_DENSE_SHRINK_Y
    global FONT_UNIFY_MODE
    global SOURCE_CLEANUP_STRATEGY
    global DEFAULT_TEXT_OVERLAY_COVER_FILL
    global TOC_MODE

    if body_font_size_factor is not None:
        BODY_FONT_SIZE_FACTOR = body_font_size_factor
    if body_leading_factor is not None:
        BODY_LEADING_FACTOR = body_leading_factor
    if inner_bbox_shrink_x is not None:
        INNER_BBOX_SHRINK_X = inner_bbox_shrink_x
    if inner_bbox_shrink_y is not None:
        INNER_BBOX_SHRINK_Y = inner_bbox_shrink_y
    if inner_bbox_dense_shrink_x is not None:
        INNER_BBOX_DENSE_SHRINK_X = inner_bbox_dense_shrink_x
    if inner_bbox_dense_shrink_y is not None:
        INNER_BBOX_DENSE_SHRINK_Y = inner_bbox_dense_shrink_y
    if font_unify_mode is not None:
        mode = str(font_unify_mode or "").strip().lower()
        FONT_UNIFY_MODE = mode if mode in {"role_min", "off"} else "role_min"
    if source_cleanup_strategy is not None:
        SOURCE_CLEANUP_STRATEGY = normalize_source_cleanup_strategy(source_cleanup_strategy)
    if default_text_overlay_cover_fill is not None:
        DEFAULT_TEXT_OVERLAY_COVER_FILL = bool(default_text_overlay_cover_fill)
    if toc_mode is not None:
        TOC_MODE = normalize_toc_mode(toc_mode)


def normalize_toc_mode(value: str | None) -> str:
    """缺省、不认识的取值都是默认的 replace（2026-11-29 起；以前是 reflow）。"""
    mode = str(value or "").strip().lower()
    return mode if mode in TOC_MODES else DEFAULT_TOC_MODE


def normalize_source_cleanup_strategy(value: str | None) -> str:
    strategy = str(value or "").strip().lower()
    if strategy == "redact_restore_formulas":
        return SOURCE_CLEANUP_PIKEPDF_TEXT_STRIP
    return strategy if strategy in SOURCE_CLEANUP_STRATEGIES else SOURCE_CLEANUP_TYPST_FILL


def use_typst_fill_cleanup() -> bool:
    return SOURCE_CLEANUP_STRATEGY == SOURCE_CLEANUP_TYPST_FILL


def use_default_text_overlay_cover_fill() -> bool:
    return DEFAULT_TEXT_OVERLAY_COVER_FILL


def use_bbox_text_strip_cleanup(strategy: str | None = None) -> bool:
    resolved = normalize_source_cleanup_strategy(strategy) if strategy is not None else SOURCE_CLEANUP_STRATEGY
    return resolved in SOURCE_CLEANUP_BBOX_TEXT_STRIP_ALIASES


def use_redact_restore_formula_cleanup(strategy: str | None = None) -> bool:
    return False
