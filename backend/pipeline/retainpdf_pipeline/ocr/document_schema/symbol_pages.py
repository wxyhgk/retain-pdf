"""符号表拆条目：Nomenclature / Notation / List of Symbols / Abbreviations 这类「符号 = 说明, 单位」的清单，
有文字层时按行拆成一条条只框说明的小块（2026-11-29 用户定，
docs/ops/planning/toc-agent/20261129-用户定：符号表原位替换和术语.md）。

和目录页一样走原位替换（``render/output/toc_replace``）：符号列、中间的「=」（或「—」「:」、只是空开）、
行尾的单位（最后一个逗号后面的 m²、kg/m³、deg……）留在原图不动，只擦说明的字、在原位置原基线写译文；说明折行的照原文分行。
说明的译文还作为这本书的术语交给正文翻译（``metadata.fixed_translation_term_source``，翻译包 workflow/fixed_translations.py）。

怎么认：
- 标题：一块的文字整个是 Nomenclature、Notation、List of Symbols、Abbreviations、Acronyms、符号说明……（前面可以有节号）。
  标题后面、下一个标题之前的正文 / 表格 / 列表块是候选（OCR 常把符号表标成 table、拆成好几块、或者和下一行重叠）；
  上一页认出了符号表的，下一页开头（第一个标题之前）也试一次（符号表跨页，没有标题）。
- 一行：左边是符号（短），然后是分隔符（「=」「—」「–」「:」，单独一个字）或者一大段空（0.8 个字以上），后面是说明；
  缩写表（标题是 Abbreviations / Acronyms）还认「AFM atomic force microscope」这种只隔一个空格的。
  一块里七成以上的条目符号起点对齐，分隔符同一列或说明起点同一列（±4pt），才认。
- 说明折行：下一行没有符号、起点和上一条说明的起点对齐，接到上一条；「Subscript」「Greek」这类组名单独一条（kind = group）。
- 两栏的符号表（左右各一套）：三行以上在块中间同一处有一大段空、没有字跨过去，按这条线分成两栏各读各的。
- 单位：说明里最后一个逗号（括号外）后面能认成单位的那段（m、kg/m³、deg、in-lb、knots、nondimensional……，带上下标）；
  公式（有上下标、运算符、单字母乘除）放在头尾的也留原图（「m/C_D A, ballistic coefficient」的 m/C_D A）；
  说明中间夹着公式的那条整条保留原文（``symbol_entry_keep_original``），不擦不写。
- 认不出的行所在的块整块不动（照旧）；一页认出来的条目不到 3 条也不动。扫描件（没有文字层）不拆。
"""
from __future__ import annotations

import copy
import re
import statistics
from dataclasses import dataclass, field

from retainpdf_pipeline.ocr.document_schema import toc_pages as _toc

ENTRY_STRUCTURE_ROLE = "symbol_entry"
KIND_SYMBOL = "symbol"
KIND_GROUP = "group"
# 条目的片段角色（认上下文、渲染用）：symbol 符号、separator 分隔符、description 说明（要换的字）、unit 单位（留原图）、
# formula 说明头尾的公式（留原图）
FRAGMENT_ROLES = ("symbol", "separator", "description", "unit", "formula")

HEADING_RE = re.compile(
    r"^\s*(?:(?:\d+(?:\.\d+)*|[IVXL]+|[A-Z])[.)]?\s+)?"
    r"(nomenclature|notations?|list\s+of\s+(?:symbols|notations?|abbreviations|acronyms)(?:\s+and\s+\w+)?"
    r"|symbols(?:\s+and\s+(?:abbreviations|acronyms|notations?|units))?|(?:list\s+of\s+)?abbreviations(?:\s+and\s+(?:acronyms|symbols))?"
    r"|acronyms(?:\s+and\s+abbreviations)?|glossary\s+of\s+(?:symbols|terms|abbreviations)|principal\s+(?:symbols|notation)"
    r"|主要符号(?:说明|表)?|符号说明|符号表|符号与缩写|符号和缩写|缩略语(?:表|说明)?|缩写(?:表|说明)?|缩略词(?:表)?)"
    r"\s*(?:\(continued\)|（续）)?\s*[.:：]?\s*$",
    re.IGNORECASE,
)
ABBREVIATION_HEADING_RE = re.compile(r"abbreviation|acronym|缩略|缩写", re.IGNORECASE)
# 符号表里的组名（单独一行，没有说明）
GROUP_RE = re.compile(
    r"^(?:greek(?:\s+(?:symbols|letters|characters))?|roman(?:\s+(?:symbols|letters))?|latin(?:\s+(?:symbols|letters))?"
    r"|english(?:\s+symbols)?|symbols|other\s+symbols|special\s+(?:symbols|characters)|sub-?scripts?|super-?scripts?"
    r"|acronyms|abbreviations|operators|accents|dimensionless\s+(?:numbers|groups|parameters)|constants|variables"
    r"|indices|units)\s*[:.]?$",
    re.IGNORECASE,
)
SEPARATOR_CHARS = frozenset("=≡—–−:-")
# 符号和说明之间的空：这么多个字宽以上
GAP_EM = 0.8
# 分隔符两边的空：这么多个字宽以上（「=」「—」不贴着别的字）
SEPARATOR_SPACE_EM = 0.12
# 两栏的栏缝：这么多个字宽以上，落在块宽的 35%–65%
COLUMN_GAP_EM = 2.0
COLUMN_BAND = (0.35, 0.65)
ALIGN = 4.0
ALIGN_SHARE = 0.7
MIN_ENTRIES = 3
# 符号最多占块宽的这么多、最多这么多个字
SYMBOL_MAX_SHARE = 0.45
SYMBOL_MAX_CHARS = 24
# 说明折行：和上一行的距离不超过这么多个行高
WRAP_GAP_LINES = 1.9
# 认出符号表以后，后面最多这么多页的开头也试（符号表跨页，没有标题）
CONTINUE_PAGES = 6
CANDIDATE_TYPES = frozenset({"text", "table", "list", ""})
STOP_ROLES = frozenset({"heading", "title", "document_title", "section_title", "paragraph_title", "doc_title", "metadata",
                        "reference_entry", "references"})
SKIP_ROLES = frozenset({"header", "footer", "page_header", "page_footer", "page_number", "footnote", "table_footnote",
                        "image_footnote", "caption", "figure_caption", "table_caption", "image_caption",
                        "aside_text", "formula", "image", "seal", "toc", "table_of_contents"})
KEEP_TRANSLATE_REASON = "symbol_entry"
MATH_KEEP_REASON = "math_in_description"

# 单位：m、kg/m³、m/s²、J/(kg·K)、W/m2-K、in-lb、deg、knots、%、nondimensional……（上下标拍平成普通字以后比）
_UNIT_ATOM = (
    r"(?:nondimensional|non-dimensional|dimensionless|unitless|degrees?|degs?|radians?|rad|seconds?|secs?|sec|min|hrs?|hours?|"
    r"knots?|kts|feet|ft|inch(?:es)?|in\.?|lbf|lbm|lbs?|psia|psig|psi|psf|slugs?|mph|rpm|percent|Btu|BTU|hp|dB|eV|"
    r"kcal|cal|kmol|mol|ohms?|Ω|[kMGm]?Pa|bar|atm|torr|[kMm]?J|[kMm]?W|[kM]?N|[kMm]?V|mA|A|[kMG]?Hz|K|°[CFR]|°|%|"
    r"[kmcμµn]?m|[km]?g|[mμµ]?s|m?L|g0|day|days|yr|years?)"
)
_UNIT_EXP = r"(?:\^?\s?[-−]?\d|[⁻]?[²³¹⁰⁴⁵⁶⁷⁸⁹]+)?"
_UNIT_TERM = rf"\(?\s*(?:1\s*/\s*)?{_UNIT_ATOM}{_UNIT_EXP}\s*\)?"
UNIT_RE = re.compile(rf"^{_UNIT_TERM}(?:\s*[/·⋅\-*×.]?\s*{_UNIT_TERM})*$")
BRACKET_UNIT_RE = re.compile(rf"^[(\[]\s*({_UNIT_TERM}(?:\s*[/·⋅\-*×.]?\s*{_UNIT_TERM})*)\s*[)\]]$")
_MATH_CHARS = set("=^_∞∂∑∏∫√±×·⋅<>≤≥≈∝∇∆Δ")
_WORD_RE = re.compile(r"[A-Za-zÀ-ɏ]{3,}")
_SLASH_MATH_RE = re.compile(r"(?:^|[^A-Za-z])[A-Za-z]?\d*\s*/|/\s*\(?[A-Za-z]?\d*(?:[^A-Za-z]|$)")


@dataclass
class _Ch:
    c: str
    x0: float
    x1: float
    span: _toc._Span
    index: int
    script: bool = False


@dataclass
class _ParsedRow:
    kind: str  # entry / continuation / group / bad
    chars: list[_Ch]
    symbol: list[_Ch] = field(default_factory=list)
    separator: _Ch | None = None
    description: list[_Ch] = field(default_factory=list)
    mode: str = ""  # separator / gap / inline
    size: float = 0.0
    y: float = 0.0
    line_height: float = 0.0
    column: int = 0

    @property
    def x0(self) -> float:
        return self.chars[0].x0 if self.chars else 0.0

    @property
    def description_x0(self) -> float | None:
        return self.description[0].x0 if self.description else None


@dataclass
class SymbolEntry:
    kind: str
    symbol: str = ""
    symbol_box: list[float] | None = None
    separator: str = ""
    separator_box: list[float] | None = None
    description: str = ""
    description_lines: list[dict] = field(default_factory=list)
    unit: str = ""
    unit_boxes: list[list[float]] = field(default_factory=list)
    formula: str = ""
    formula_boxes: list[list[float]] = field(default_factory=list)
    keep_reason: str = ""
    right_limit: float = 0.0
    mode: str = ""
    rows: list[_ParsedRow] = field(default_factory=list)
    source_text: str = ""

    @property
    def bbox(self) -> list[float]:
        boxes = [line["bbox"] for line in self.description_lines] or [b for b in (self.symbol_box,) if b]
        return [min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)]


def _median(values, default: float = 0.0) -> float:
    values = [value for value in values if value]
    return statistics.median(values) if values else default


def _row_chars(line: _toc._Line, median_size: float) -> list[_Ch]:
    chars: list[_Ch] = []
    for span in line.spans:
        script = median_size > 0 and span.size < median_size * _toc.SCRIPT_SIZE_RATIO
        if len(span.chars) == len(span.text) and span.chars:
            chars.extend(_Ch(c, x0, x1, span, index, script) for index, (c, x0, x1) in enumerate(span.chars))
        else:
            width, count = span.x1 - span.x0, max(1, len(span.text))
            chars.extend(_Ch(c, span.x0 + width * i / count, span.x0 + width * (i + 1) / count, span, i, script)
                         for i, c in enumerate(span.text))
    chars.sort(key=lambda ch: (ch.x0, ch.x1))
    return chars


def _visible(chars: list[_Ch]) -> list[_Ch]:
    return [ch for ch in chars if ch.c.strip()]


def _text(chars: list[_Ch], size: float) -> str:
    out: list[str] = []
    previous: _Ch | None = None
    for ch in chars:
        if not ch.c.strip():
            if out and out[-1] != " ":
                out.append(" ")
            previous = None
            continue
        if previous is not None and ch.x0 - previous.x1 > 0.2 * size and out and out[-1] != " ":
            out.append(" ")
        out.append(ch.c)
        previous = ch
    return _toc._clean("".join(out))


def _box(chars: list[_Ch]) -> list[float]:
    visible = _visible(chars) or chars
    return [round(min(ch.x0 for ch in visible), 2), round(min(ch.span.y0 for ch in visible), 2),
            round(max(ch.x1 for ch in visible), 2), round(max(ch.span.y1 for ch in visible), 2)]


def _pieces(chars: list[_Ch]) -> list[_toc._Span]:
    """一段字按原片段切成小片段（框按字的位置），给 ``_title_line`` 定框和基线。"""
    pieces: list[_toc._Span] = []
    group: list[_Ch] = []

    def flush() -> None:
        if group:
            span = group[0].span
            piece = _toc._slice(span, min(ch.index for ch in group), max(ch.index for ch in group) + 1)
            if piece is not None:
                pieces.append(piece)
            group.clear()

    for ch in chars:
        if not ch.c.strip():
            continue
        if group and (ch.span is not group[-1].span or ch.index != group[-1].index + 1):
            flush()
        group.append(ch)
    flush()
    return pieces


def _description_line(chars: list[_Ch]) -> dict | None:
    pieces = [piece for piece in _pieces(chars) if piece.text.strip()]
    if not pieces:
        return None
    line = _toc._title_line(pieces)
    # 说明一行的字号、基线按正文字（上下标不算）
    normal = [piece for piece in pieces if not any(ch.script for ch in chars if ch.span is piece)] or pieces
    line["size"] = round(_median([piece.size for piece in normal], line["size"]), 2)
    line["baseline"] = round(max((piece.baseline for piece in normal), default=line["baseline"]) or line["baseline"], 2)
    line["text"] = _text(chars, line["size"] or 10.0)
    return line


# ---- 一行怎么读 -------------------------------------------------------------------------------------------------------

def _gaps(chars: list[_Ch]) -> list[tuple[int, float]]:
    """相邻两个看得见的字之间的空：（后一个字的位置，空多宽）。"""
    visible = [index for index, ch in enumerate(chars) if ch.c.strip()]
    return [(b, chars[b].x0 - chars[a].x1) for a, b in zip(visible, visible[1:])]


def _parse_row(chars: list[_Ch], size: float, *, width: float, inline: bool) -> _ParsedRow:
    row = _ParsedRow(kind="bad", chars=chars, size=size)
    visible = [index for index, ch in enumerate(chars) if ch.c.strip()]
    if not visible:
        return row
    chars = chars[visible[0]:visible[-1] + 1]
    row.chars = chars
    gaps = _gaps(chars)
    big = next((index for index, gap in gaps if gap >= GAP_EM * size), None)
    separator = None
    limit = big if big is not None else len(chars)
    for index in range(1, len(chars)):
        if index > limit + 1:
            break  # 分隔符在符号后面第一段空那里（或者更前），说明里的「=」不算
        ch = chars[index]
        if ch.c not in SEPARATOR_CHARS or ch.script:
            continue
        before = next((other for other in reversed(chars[:index]) if other.c.strip()), None)
        after = next((other for other in chars[index + 1:] if other.c.strip()), None)
        if before is None or after is None:
            break
        spaced_before = ch.x0 - before.x1 >= SEPARATOR_SPACE_EM * size or not chars[index - 1].c.strip()
        spaced_after = after.x0 - ch.x1 >= SEPARATOR_SPACE_EM * size or not chars[index + 1].c.strip()
        if ch.c == ":":
            ok = spaced_after
        elif ch.c == "-":
            ok = spaced_before and spaced_after and after.x0 - ch.x1 >= 0.4 * size
        else:
            ok = spaced_before and spaced_after
        if ok:
            separator = index
            break
    if separator is not None and (big is None or separator <= big + 1):
        row.symbol, row.separator, row.description = chars[:separator], chars[separator], chars[separator + 1:]
        row.mode = "separator"
    elif big is not None:
        row.symbol, row.description = chars[:big], chars[big:]
        row.mode = "gap"
    elif inline:
        space = next((index for index, ch in enumerate(chars) if not ch.c.strip()), None)
        if space is None:
            gap = next((index for index, gap in gaps if gap >= 0.2 * size), None)
            space = gap
        if space is not None:
            row.symbol, row.description = chars[:space], chars[space:]
            row.mode = "inline"
    if row.mode:
        symbol, description = _visible(row.symbol), _visible(row.description)
        symbol_width = (symbol[-1].x1 - symbol[0].x0) if symbol else 0.0
        if (symbol and description and len(symbol) <= SYMBOL_MAX_CHARS and symbol_width <= SYMBOL_MAX_SHARE * width
                and any(ch.c.isalnum() for ch in description)):
            row.description = row.description[next(i for i, ch in enumerate(row.description) if ch.c.strip()):]
            row.kind = "entry"
            return row
        row.symbol, row.separator, row.description, row.mode = [], None, [], ""
    return row


def _inline_ok(row: _ParsedRow) -> bool:
    """缩写表只隔一个空格的：符号像缩写（两个以上大写字母或数字，没有小写开头），说明以字母开头。"""
    symbol = "".join(ch.c for ch in _visible(row.symbol))
    upper = sum(1 for c in symbol if c.isupper() or c.isdigit())
    return upper >= 2 and not symbol[:1].islower() and row.description_x0 is not None


def _aligned_share(values: list[float]) -> tuple[float, float]:
    if not values:
        return 0.0, 0.0
    best = max(values, key=lambda value: sum(1 for other in values if abs(other - value) <= ALIGN))
    return sum(1 for other in values if abs(other - best) <= ALIGN) / len(values), best


# ---- 一块（一栏）怎么读 ----------------------------------------------------------------------------------------------

def _column_cut(rows: list[list[_Ch]], sizes: list[float], x0: float, x1: float) -> float | None:
    """两栏的符号表：三行以上在块中间同一处有一大段空、没有字跨过去。"""
    width = x1 - x0
    if width <= 0:
        return None
    candidates: list[tuple[float, float]] = []
    per_row: list[list[tuple[float, float]]] = []
    for chars, size in zip(rows, sizes):
        visible = _visible(chars)
        gaps = [(a.x1, b.x0) for a, b in zip(visible, visible[1:]) if b.x0 - a.x1 >= COLUMN_GAP_EM * size]
        gaps = [(left, right) for left, right in gaps
                if x0 + width * COLUMN_BAND[0] <= (left + right) / 2 <= x0 + width * COLUMN_BAND[1]]
        per_row.append(gaps)
        candidates.extend(gaps)
    best, best_count = None, 0
    for left, right in candidates:
        x = (left + right) / 2
        count = sum(1 for gaps in per_row if any(a <= x <= b for a, b in gaps))
        if count > best_count:
            best, best_count = x, count
    if best is None or best_count < MIN_ENTRIES or best_count * 5 < len(rows) * 2:
        return None
    for chars in rows:
        if any(ch.x0 < best < ch.x1 for ch in _visible(chars)):
            return None
    return best


def _parse_rows(lines: list[_toc._Line], region: list[float], *, inline: bool) -> list[_ParsedRow]:
    sizes_all = sorted(span.size for line in lines for span in line.spans)
    median_size = sizes_all[len(sizes_all) // 2] if sizes_all else 0.0
    rows_chars = [_row_chars(line, median_size) for line in lines]
    sizes = [_median([ch.span.size for ch in chars if ch.c.strip() and not ch.script], median_size) or median_size
             for chars in rows_chars]
    x0, x1 = float(region[0]), float(region[2])
    cut = _column_cut(rows_chars, sizes, x0, x1)
    columns = [(x0, x1)] if cut is None else [(x0, cut), (cut, x1)]
    parsed: list[_ParsedRow] = []
    for column_index, (left, right) in enumerate(columns):
        for line, chars, size in zip(lines, rows_chars, sizes):
            part = [ch for ch in chars if left <= (ch.x0 + ch.x1) / 2 < right] if cut is not None else chars
            if not _visible(part):
                continue
            row = _parse_row(part, size, width=right - left, inline=inline)
            row.y = line.y
            boxes = [ch.span for ch in _visible(part)]
            row.line_height = max(span.y1 for span in boxes) - min(span.y0 for span in boxes)
            row.column = column_index
            parsed.append(row)
    return parsed, columns


def _classify(rows: list[_ParsedRow], *, inline_allowed: bool) -> str:
    """定这一块是哪种（separator / gap / inline）、符号列和说明列在哪，把每行改成 entry / continuation / group / bad。
    认不出这一块回空串。"""
    entries = [row for row in rows if row.kind == "entry"]
    if len(entries) < MIN_ENTRIES:
        return ""
    modes = [row.mode for row in entries]
    mode = max(("separator", "gap", "inline"), key=modes.count)
    if mode == "inline" and not inline_allowed:
        return ""
    for column in sorted({row.column for row in rows}):
        column_rows = [row for row in rows if row.column == column]
        column_entries = [row for row in column_rows if row.kind == "entry"]
        if not column_entries:
            continue
        symbol_share, symbol_x = _aligned_share([row.x0 for row in column_entries])
        if mode == "separator":
            share, _sep_x = _aligned_share([row.separator.x0 for row in column_entries if row.separator is not None])
            share = share * sum(1 for row in column_entries if row.mode == "separator") / len(column_entries)
        elif mode == "gap":
            share, _desc_x = _aligned_share([row.description_x0 for row in column_entries if row.description_x0 is not None])
        else:
            share = sum(1 for row in column_entries if _inline_ok(row)) / len(column_entries)
        if symbol_share < ALIGN_SHARE or share < ALIGN_SHARE:
            return ""
        _desc_share, desc_x = _aligned_share([row.description_x0 for row in column_entries if row.description_x0 is not None])
        previous: _ParsedRow | None = None
        for row in column_rows:
            wraps = (previous is not None and previous.kind in ("entry", "continuation")
                     and abs(row.y - previous.y) <= WRAP_GAP_LINES * max(previous.line_height, row.line_height, 1.0)
                     and row.x0 > symbol_x + ALIGN
                     and (abs(row.x0 - _description_start(previous)) <= ALIGN or abs(row.x0 - desc_x) <= ALIGN))
            if wraps:
                row.kind, row.description, row.symbol, row.separator = "continuation", row.chars, [], None
            elif row.kind == "entry" and abs(row.x0 - symbol_x) <= ALIGN and (row.mode == mode or row.mode == "separator"):
                if mode == "inline" and not _inline_ok(row):
                    row.kind = "bad"
            elif abs(row.x0 - symbol_x) <= ALIGN and GROUP_RE.match(_text(row.chars, row.size)):
                row.kind, row.description, row.symbol, row.separator = "group", row.chars, [], None
            elif len(_visible(row.chars)) <= 3 and abs(row.x0 - symbol_x) > ALIGN and abs(row.x0 - desc_x) > ALIGN:
                row.kind = "noise"  # 落单的几个字（出版社标志里的「123」、掉队的上下标）：不算，也不动
            else:
                row.kind = "bad"
            previous = row if row.kind not in ("bad", "noise") else previous if row.kind == "noise" else None
    return mode


def _description_start(row: _ParsedRow) -> float:
    return row.description_x0 if row.description_x0 is not None else row.x0


# ---- 说明里的单位、公式 ----------------------------------------------------------------------------------------------

def _is_unit(text: str) -> bool:
    text = text.strip()
    return bool(text) and len(text) <= 24 and bool(UNIT_RE.match(text))


def _is_math(chars: list[_Ch]) -> bool:
    visible = _visible(chars)
    if not visible:
        return False
    text = "".join(ch.c for ch in visible)
    if any(ch.script for ch in visible) or any(c in _MATH_CHARS for c in text):
        return True
    spaced = " ".join(ch.c if ch.c.strip() else " " for ch in chars)
    if "/" in text and _SLASH_MATH_RE.search(text):
        return True
    return bool(re.search(r"[A-Za-z]", text)) and not _WORD_RE.search(spaced.replace(" ", ""))


def _is_formula(chars: list[_Ch]) -> bool:
    """说明头尾能留在原图的公式：像公式，而且（上下标以外）没有三个字母以上的词（「for a rectangular duct」这种夹着话的不算）。"""
    if not _is_math(chars):
        return False
    normal = "".join(ch.c if ch.c.strip() and not ch.script else " " for ch in chars)
    return not _WORD_RE.search(normal)


def _segments(chars: list[_Ch]) -> list[tuple[int, int]]:
    """说明按括号外的逗号、分号切段：（开头，结尾）下标，不含逗号。"""
    out: list[tuple[int, int]] = []
    depth, start = 0, 0
    for index, ch in enumerate(chars):
        if ch.c in "([{":
            depth += 1
        elif ch.c in ")]}":
            depth = max(0, depth - 1)
        elif ch.c in ",;" and depth == 0:
            out.append((start, index))
            start = index + 1
    out.append((start, len(chars)))
    return out


def _split_description(entry: SymbolEntry, rows: list[tuple[_ParsedRow, list[_Ch]]]) -> None:
    """说明的字（跨行）分成：要换的说明（desc）、行尾的单位或公式（unit，留原图）、开头的公式（formula，留原图）。
    分开它们的逗号留在原图上。"""
    flat: list[tuple[int, _Ch]] = [(row_index, ch) for row_index, (_row, chars) in enumerate(rows) for ch in chars]
    chars = [ch for _r, ch in flat]
    kinds = ["desc"] * len(flat)
    if entry.kind == KIND_SYMBOL and chars:
        segments = _segments(chars)
        lo, hi = 0, len(segments)
        tail_start = len(chars)
        # 行尾的括号单位「Capsule diameter [m]」「Rotor thrust (lb)」
        last_text = _text(chars[segments[-1][0]:segments[-1][1]], 10.0)
        bracket = re.search(r"[(\[][^()\[\]]*[)\]]\s*$", last_text)
        if bracket and BRACKET_UNIT_RE.match(bracket.group(0).strip()):
            open_index = max(i for i, ch in enumerate(chars) if ch.c in "([")
            if any(ch.c.isalpha() for ch in chars[:open_index]):
                tail_start = open_index
        while tail_start == len(chars) and hi - lo > 1:
            start, end = segments[hi - 1]
            piece = chars[start:end]
            if not (_is_unit(_text(piece, 10.0)) or _is_formula(piece)):
                break
            hi -= 1
            # 再往前一段也是单位或公式（「1/2ρV², Pa」）接着留
            while hi - lo > 1 and (_is_unit(_text(chars[segments[hi - 1][0]:segments[hi - 1][1]], 10.0))
                                   or _is_formula(chars[segments[hi - 1][0]:segments[hi - 1][1]])):
                hi -= 1
            tail_start = segments[hi][0] - 1  # 从逗号起留在原图
        head_end = 0
        while hi - lo > 1 and _is_formula(chars[segments[lo][0]:segments[lo][1]]):
            lo += 1
            head_end = segments[lo][0]  # 到逗号后面为止
        for index in range(len(chars)):
            if index >= tail_start:
                kinds[index] = "unit"
            elif index < head_end:
                kinds[index] = "formula"
        unit_chars = [ch for ch, kind in zip(chars, kinds) if kind == "unit"]
        while unit_chars and (unit_chars[0].c in ",;" or not unit_chars[0].c.strip()):
            unit_chars = unit_chars[1:]
        entry.unit = _text(unit_chars, 10.0)
        formula_chars = [ch for ch, kind in zip(chars, kinds) if kind == "formula"]
        while formula_chars and (formula_chars[-1].c in ",;" or not formula_chars[-1].c.strip()):
            formula_chars = formula_chars[:-1]
        entry.formula = _text(formula_chars, 10.0)
        middle = [ch for ch, kind in zip(chars, kinds) if kind == "desc"]
        if _is_math(middle) or sum(1 for ch in middle if ch.c.isalpha()) < 2:
            # 说明中间夹着公式（上下标、运算符）或者剩不下字：整条保留原文
            entry.keep_reason = MATH_KEEP_REASON
    for row_index in range(len(rows)):
        mine = [(ch, kind) for (r, ch), kind in zip(flat, kinds) if r == row_index]
        desc = [ch for ch, kind in mine if kind == "desc"]
        while desc and (not desc[-1].c.strip() or desc[-1].c in ",;"):
            desc = desc[:-1]
        while desc and not desc[0].c.strip():
            desc = desc[1:]
        line = _description_line(desc) if _visible(desc) else None
        if line is not None:
            entry.description_lines.append(line)
        for kind, target in (("unit", entry.unit_boxes), ("formula", entry.formula_boxes)):
            kept = [ch for ch, k in mine if k == kind and ch.c.strip() and ch.c not in ",;"]
            if kept:
                target.append(_box(kept))
    entry.description = _toc._clean(" ".join(line["text"] for line in entry.description_lines))


def _build_entries(rows: list[_ParsedRow], mode: str, columns: list[tuple[float, float]]) -> list[SymbolEntry]:
    entries: list[SymbolEntry] = []
    current: list[_ParsedRow] = []

    def flush() -> None:
        if not current:
            return
        head = current[0]
        entry = SymbolEntry(kind=KIND_GROUP if head.kind == "group" else KIND_SYMBOL, mode=mode, rows=list(current))
        size = head.size or 10.0
        if head.kind == "entry":
            entry.symbol = _text(head.symbol, size)
            entry.symbol_box = _box(head.symbol)
            if head.separator is not None:
                entry.separator = head.separator.c
                entry.separator_box = _box([head.separator])
        parts = [(row, row.description) for row in current]
        _split_description(entry, parts)
        entry.right_limit = round(columns[head.column][1] if len(columns) > 1 else columns[0][1], 2)
        entry.source_text = " ".join(_text(row.chars, row.size or size) for row in current)
        if entry.description_lines:
            entries.append(entry)
        current.clear()

    for row in rows:
        if row.kind in ("entry", "group"):
            flush()
            current.append(row)
        elif row.kind == "continuation" and current:
            current.append(row)
        else:
            flush()
    flush()
    return entries


# ---- 一页 ------------------------------------------------------------------------------------------------------------

def _roles(block: dict) -> set[str]:
    return {str(block.get(key) or "").strip().lower() for key in ("structure_role", "sub_type", "layout_role")}


def _block_text(block: dict) -> str:
    content = block.get("content") if isinstance(block.get("content"), dict) else {}
    return " ".join(str(content.get("text") or block.get("text") or "").split())


def heading_text(block: dict) -> str:
    """这一块是符号表的标题就回标题字，不是回空串。"""
    text = _block_text(block)
    return text if text and len(text) <= 60 and HEADING_RE.match(text) else ""


def _stops(block: dict) -> bool:
    """下一节开始了：标题、参考文献区（「REFERENCES」常被标成 metadata）。"""
    metadata = block.get("metadata") if isinstance(block.get("metadata"), dict) else {}
    return bool(_roles(block) & STOP_ROLES) or bool(metadata.get("reference_section_heading"))


def _candidate(block: dict) -> bool:
    if str(block.get("structure_role") or "") in (ENTRY_STRUCTURE_ROLE, *_toc.SPLIT_STRUCTURE_ROLES):
        return False
    if str(block.get("type") or "text").lower() not in CANDIDATE_TYPES:
        return False
    return not (_roles(block) & SKIP_ROLES) and len(block.get("bbox") or []) == 4


def _inside(span: _toc._Span, boxes: list[list[float]]) -> bool:
    cx, cy = (span.x0 + span.x1) / 2, (span.y0 + span.y1) / 2
    return any(box[0] - 2 <= cx <= box[2] + 2 and box[1] - 2 <= cy <= box[3] + 2 for box in boxes)


@dataclass
class PageSplit:
    entries: list[SymbolEntry]
    blocks: list[dict]  # 被拆掉的块
    region: list[float]
    mode: str
    heading: str
    continued: bool = False  # 接着上一页的符号表（这一页开头，没有标题）


def split_symbol_region(pdf_page, blocks: list[dict], *, heading: str) -> PageSplit | None:
    """读这几块（符号表标题后面的候选块）：认得出就回条目和要拆掉的块，认不出回 None。"""
    boxes = [[float(v) for v in block["bbox"]] for block in blocks]
    if not boxes:
        return None
    region = [min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)]
    spans = [span for span in _toc._spans_in(pdf_page, region) if _inside(span, boxes)]
    if not spans:
        return None
    lines = _toc._visual_lines(spans)
    region[0] = min(region[0], min(span.x0 for span in spans))
    region[2] = max(region[2], max(span.x1 for span in spans))
    inline = bool(ABBREVIATION_HEADING_RE.search(heading))
    rows, columns = _parse_rows(lines, region, inline=inline)
    mode = _classify(rows, inline_allowed=inline)
    if not mode:
        return None
    # 一块里有认不出的行，这块整块不动；条目跨到不动的块上的，那条也不要（反复到不变）
    owner = [[index for index, box in enumerate(boxes)
              if any(box[0] - 2 <= (ch.x0 + ch.x1) / 2 <= box[2] + 2 and box[1] - 2 <= (ch.span.y0 + ch.span.y1) / 2 <= box[3] + 2
                     for ch in _visible(row.chars))] for row in rows]
    rejected = {index for row, owners in zip(rows, owner) if row.kind == "bad" for index in owners}
    entries = _build_entries(rows, mode, columns)
    while True:
        bad_entries = [entry for entry in entries
                       if any(index in rejected for row in entry.rows for index in owner[rows.index(row)])]
        if not bad_entries:
            break
        for entry in bad_entries:
            for row in entry.rows:
                rejected.update(owner[rows.index(row)])
        entries = [entry for entry in entries if entry not in bad_entries]
    accepted = [block for index, block in enumerate(blocks) if index not in rejected
                and any(index in owner[rows.index(row)] for entry in entries for row in entry.rows)]
    if sum(1 for entry in entries if entry.kind == KIND_SYMBOL) < MIN_ENTRIES or not accepted:
        return None
    return PageSplit(entries=entries, blocks=accepted, region=[round(v, 2) for v in region], mode=mode, heading=heading)


def _policy(parent: dict, keep: bool) -> dict:
    policy = dict(parent.get("policy") or {})
    reason = str(policy.get("translate_reason") or "")
    if policy.get("translate") is False and not reason.startswith("provider_non_text"):
        return policy  # 别的原因不翻的（参考文献区……）照旧不翻
    if keep:
        policy.update(translate=False, translate_reason=MATH_KEEP_REASON)
    else:
        policy.update(translate=True, translate_reason=KEEP_TRANSLATE_REASON)
    return policy


def _entry_block(parent: dict, entry: SymbolEntry, split: PageSplit, parent_ids: list[str]) -> dict:
    block = copy.deepcopy({key: value for key, value in parent.items() if key not in ("lines", "segments", "content", "text")})
    box = [round(v, 2) for v in entry.bbox]
    text = entry.description
    block.update(
        type="text",
        bbox=box,
        text=text,
        sub_type="nomenclature",
        layout_role="list_item",
        semantic_role="unknown",
        structure_role=ENTRY_STRUCTURE_ROLE,
        block_class="body",
        geometry={"bbox": list(box)},
        lines=[{"bbox": list(line["bbox"]), "bbox_precision": "provider_layout",
                "spans": [{"type": "text", "raw_type": ENTRY_STRUCTURE_ROLE, "text": line["text"], "bbox": list(line["bbox"]),
                           "score": None, "bbox_precision": "line"}]} for line in entry.description_lines],
        segments=[{"type": "text", "raw_type": ENTRY_STRUCTURE_ROLE, "text": text, "bbox": list(box), "score": None,
                   "bbox_precision": "line"}],
        content={"kind": "text", "text": text, "line_texts": [line["text"] for line in entry.description_lines]},
        policy=_policy(parent, bool(entry.keep_reason)),
    )
    block["tags"] = ["nomenclature", ENTRY_STRUCTURE_ROLE]
    metadata = {key: value for key, value in dict(block.get("metadata") or {}).items()
                if not key.startswith(("symbol_entry_", "symbol_split_", "fixed_translation"))}
    metadata.update(
        symbol_entry_kind=entry.kind,
        symbol_entry_mode=entry.mode,
        symbol_entry_symbol=entry.symbol,
        symbol_entry_symbol_bbox=entry.symbol_box,
        symbol_entry_separator=entry.separator,
        symbol_entry_separator_bbox=entry.separator_box,
        # 要换的说明（不含单位、头尾的公式）和它每一行只框说明的字：{bbox, baseline, size, text}
        symbol_entry_description=entry.description,
        symbol_entry_description_lines=[dict(line) for line in entry.description_lines],
        symbol_entry_unit=entry.unit,
        symbol_entry_unit_bboxes=[list(b) for b in entry.unit_boxes],
        symbol_entry_formula=entry.formula,
        symbol_entry_formula_bboxes=[list(b) for b in entry.formula_boxes],
        symbol_entry_line_count=len(entry.rows),
        # 译文最多写到哪（这一栏的右边）：右边没有留下来的字时用
        symbol_entry_right_limit=entry.right_limit,
        symbol_entry_keep_original=bool(entry.keep_reason),
        symbol_entry_keep_reason=entry.keep_reason,
        symbol_entry_source_text=entry.source_text,
        symbol_entry_heading=split.heading,
        symbol_split_parent_block_id=parent_ids[0] if parent_ids else "",
        symbol_split_parent_block_ids=list(parent_ids),
        symbol_split_parent_bbox=list(split.region),
        structure_role=ENTRY_STRUCTURE_ROLE,
        layout_role="list_item",
        semantic_role="unknown",
    )
    if entry.kind == KIND_SYMBOL and not entry.keep_reason:
        # 说明的定译同时当这本书的术语（翻译包 workflow/fixed_translations.py 收）：说明原文 → 译名，单位不在里面
        metadata["fixed_translation_term_source"] = entry.description
    block["metadata"] = metadata
    return block


def _page_split(pdf_page, blocks: list[dict], start: int, heading: str) -> PageSplit | None:
    candidates: list[dict] = []
    for block in blocks[start:]:
        if GROUP_RE.match(_block_text(block)) and not heading_text(block):
            # 「Greek」「Subscripts」这类组名被 OCR 标成小标题：照样算进来（读成组名一条）
            candidates.append(block)
            continue
        if _stops(block) or heading_text(block):
            break
        if _candidate(block):
            candidates.append(block)
    if not candidates:
        return None
    return split_symbol_region(pdf_page, candidates, heading=heading)


def split_symbol_blocks_with_text_layer(document: dict, pdf) -> int:
    """把每页的符号表按文字层拆成条目小块，回拆出几条。坐标要已经是 PDF 的点。"""
    total = 0
    pages = document.get("pages") or []
    continue_heading, continue_left = "", 0
    for page_index, page in enumerate(pages):
        if page_index >= len(pdf):
            break
        blocks = page.get("blocks") or []
        splits: list[PageSplit] = []
        starts: list[tuple[int, str]] = [(index + 1, heading_text(block)) for index, block in enumerate(blocks) if heading_text(block)]
        continued = bool(continue_heading and continue_left > 0)
        if continued:
            # 上一页认出了符号表：这一页开头（第一个标题之前）也试一次（跨页的符号表没有标题）
            starts.insert(0, (0, continue_heading))
        for start, heading in starts:
            split = _page_split(pdf[page_index], blocks, start, heading)
            if split is not None and not any(block is other for done in splits for block in split.blocks for other in done.blocks):
                split.continued = continued and start == 0
                splits.append(split)
        if not splits:
            continue_heading, continue_left = "", 0
            continue
        from_heading = any(not split.continued for split in splits)
        continue_heading = splits[-1].heading
        continue_left = CONTINUE_PAGES if from_heading else continue_left - 1
        removed = {id(block) for split in splits for block in split.blocks}
        rebuilt: list[dict] = []
        for block in blocks:
            split = next((split for split in splits if any(block is other for other in split.blocks)), None)
            if split is None:
                rebuilt.append(block)
                continue
            if block is not split.blocks[0]:
                continue
            parent_ids = [str(other.get("block_id") or "") for other in split.blocks]
            rebuilt.extend(_entry_block(block, entry, split, parent_ids) for entry in split.entries)
            total += len(split.entries)
        if len(rebuilt) == len(blocks) and not removed:
            continue
        page["blocks"] = rebuilt
        _renumber(document, page_index, rebuilt, removed_ids={str(b.get("block_id") or "") for s in splits for b in s.blocks})
    return total


def _renumber(document: dict, page_index: int, blocks: list[dict], *, removed_ids: set[str]) -> None:
    """块号等于块在本页的位置（和目录拆条目一样）；拆掉的块的旧号只留在条目的 ``symbol_split_parent_block_ids`` 里。"""
    renamed: dict[str, str] = {}
    for index, block in enumerate(blocks):
        new_id = f"p{page_index + 1:03d}-b{index:04d}"
        old_id = str(block.get("block_id") or "")
        if block.get("structure_role") != ENTRY_STRUCTURE_ROLE and old_id and old_id != new_id and old_id not in removed_ids:
            renamed[old_id] = new_id
        block["block_id"] = new_id
        block["order"] = index
        block["reading_order"] = index
    if renamed:
        protected = [block["metadata"].pop("symbol_split_parent_block_ids", None) for block in blocks
                     if block.get("structure_role") == ENTRY_STRUCTURE_ROLE]
        parents = [block["metadata"].get("symbol_split_parent_block_id") for block in blocks
                   if block.get("structure_role") == ENTRY_STRUCTURE_ROLE]
        _toc._replace_ids(document, renamed)
        entries = [block for block in blocks if block.get("structure_role") == ENTRY_STRUCTURE_ROLE]
        for block, ids, parent in zip(entries, protected, parents):
            block["metadata"]["symbol_split_parent_block_ids"] = ids
            block["metadata"]["symbol_split_parent_block_id"] = parent


__all__ = [
    "ENTRY_STRUCTURE_ROLE",
    "FRAGMENT_ROLES",
    "HEADING_RE",
    "KIND_GROUP",
    "KIND_SYMBOL",
    "PageSplit",
    "SymbolEntry",
    "heading_text",
    "split_symbol_blocks_with_text_layer",
    "split_symbol_region",
]
