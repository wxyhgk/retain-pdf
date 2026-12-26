"""任务目录 → 工作目录：把要排的几页准备好。任务目录只读，一个字节都不写。

- 译文：每页一份，文件名按 ``translated/translation-manifest.json`` 里写的，没有清单就是 ``page-NNN.json``（一块一条，按 ``block_idx`` 对到归一化文档的 ``order``）；
- 图、表、参考文献、页眉页码只在归一化文档 ``ocr/normalized/document.v1.json`` 里；表格译文在 ``translated/tables.v1.json``；
- 原文 PDF：``source/*.pdf``。重新渲染的任务自己没有原文和归一化文档，按 ``specs/render.spec.json`` 里写的地址取。
"""
from __future__ import annotations

import json
import shutil
from dataclasses import dataclass
from importlib import resources
from pathlib import Path
from typing import Any

import fitz

from retainpdf_layout_agent import Block
from retainpdf_layout_agent import Typst
from retainpdf_layout_agent_engine.viewer import picture

FIGURE_TYPES = ("image", "table")
FIGURE_LONG_SIDE = 2400
FIGURE_MAX_ZOOM = 4.0  # 约 288 dpi


class JobError(ValueError):
    """任务目录不对、页码不对。"""


@dataclass(frozen=True)
class JobFiles:
    source_pdf: Path
    document: Path | None
    translated: Path


def find_job_files(job_dir: Path, source_pdf: Path | None = None) -> JobFiles:
    inputs: dict[str, Any] = {}
    spec = job_dir / "specs" / "render.spec.json"
    if spec.is_file():
        inputs = json.loads(spec.read_text(encoding="utf-8")).get("inputs") or {}
    sources = [source_pdf] if source_pdf else sorted((job_dir / "source").glob("*.pdf")) or [Path(inputs.get("source_pdf") or "")]
    if len(sources) != 1 or not sources[0].is_file():
        raise JobError(f"{job_dir} 里没找到原文 PDF（source/*.pdf 要正好一份），用 --source-pdf 指定")
    documents = [job_dir / "ocr" / "normalized" / "document.v1.json", Path(inputs.get("source_json") or "")]
    translated = job_dir / "translated"
    if not translated.is_dir():
        raise JobError(f"{job_dir} 里没有 translated/，还没翻译")
    return JobFiles(sources[0], next((path for path in documents if path.is_file()), None), translated)


def _page_file(number: int, translated: Path) -> Path:
    manifest = translated / "translation-manifest.json"
    pages = json.loads(manifest.read_text(encoding="utf-8")).get("pages") or [] if manifest.is_file() else []
    name = next((page["path"] for page in pages if page.get("page_index") == number - 1), f"page-{number:03d}.json")
    return translated / Path(name).name


def _block_type(block: dict[str, Any]) -> str:
    """归一化以后页边的字（arXiv 编号、下载水印）和作者、单位都叫 ``metadata``，按服务商原来的叫法把页边的分出来：它不算内容。"""
    if "aside" in str((block.get("provenance") or {}).get("raw_label") or ""):
        return "aside_text"
    return block["type"] if block["type"] != "text" else (block.get("sub_type") or "text")


def _page_blocks(number: int, document: dict[str, Any] | None, translated: Path, shown: int) -> list[dict[str, Any]]:
    """任务里第 ``number`` 页的块，按阅读顺序；块号用给人看的页码 ``shown``。归一化文档里的每一块都在，译文按块号补上；没有归一化文档就只有翻译过的那些。"""
    path = _page_file(number, translated)
    items = {int(item["block_idx"]): item for item in json.loads(path.read_text(encoding="utf-8"))} if path.is_file() else {}
    page = next((page for page in (document or {}).get("pages") or [] if page["page_index"] == number - 1), None)
    if page is None and not path.is_file():
        raise JobError(f"没有第 {number} 页的数据")
    if page is not None:
        raw = [{"index": int(block["order"]), "reading": block.get("reading_order", block["order"]), "bbox": block["bbox"],
                "type": _block_type(block),
                "source": str(block.get("text") or ""), "block_id": block.get("block_id")} for block in page["blocks"]]
    else:
        raw = [{"index": index, "reading": item.get("reading_order", index), "bbox": item["bbox"],
                "type": item.get("block_type") if item.get("block_type") != "text" else (item.get("structure_role") or "text"),
                "source": str(item.get("source_text") or ""), "block_id": None} for index, item in items.items()]
    blocks = []
    for entry in sorted(raw, key=lambda entry: (entry["reading"], entry["index"])):
        item = items.get(entry["index"], {})
        block = {"id": f"p{shown:03d}-b{entry['index']:03d}", "type": entry["type"], "bbox": [round(float(value), 2) for value in entry["bbox"]],
                 "source": entry["source"]}
        translation = str(item.get("translated_text") or "").strip()
        if translation:
            block["translation"] = translation
        if item.get("continuation_group"):
            block["group"] = item["continuation_group"]
        blocks.append({**block, "_block_id": entry["block_id"]})
    return blocks


def _tables(translated: Path) -> dict[str, str]:
    path = translated / "tables.v1.json"
    if not path.is_file():
        return {}
    return {table["block_id"]: table["translated_html"] for table in json.loads(path.read_text(encoding="utf-8")).get("tables") or []
            if table.get("translated_html")}


def prepare_workspace(files: JobFiles, pages: list[int], root: Path, *, typst: Typst, mitex: Path | None,
                      labels: list[int] | None = None) -> list[Block]:
    """写好工作目录，返回事后检查要对的块。

    ``pages`` 是任务里的第几页；``labels`` 是它们在书里的页码（只翻了一部分页的书两者对不上），不给就一样。模型看到的、结果里报的都是书里的页码。
    """
    labels = pages if labels is None else labels
    if len(labels) != len(pages) or len(set(labels)) != len(labels):
        raise JobError("书里的页码要和页一一对应、不能重复")
    document = json.loads(files.document.read_text(encoding="utf-8")) if files.document else None
    tables = _tables(files.translated)
    for name in ("pages", "figures"):
        (root / name).mkdir(parents=True)
    expected: list[Block] = []
    overview = []
    with fitz.open(files.source_pdf) as source, fitz.open() as subset:
        absent = [page for page in pages if not 1 <= page <= source.page_count]
        if absent:
            raise JobError(f"原文只有 {source.page_count} 页，没有第 {'、'.join(map(str, absent))} 页")
        for position, (number, shown) in enumerate(zip(pages, labels), 1):
            page = source[number - 1]
            blocks = _page_blocks(number, document, files.translated, shown)
            for block in blocks:
                block_id = block.pop("_block_id")
                if block["type"] == "table" and tables.get(block_id):
                    block["translation"] = tables[block_id]
                if block["type"] in FIGURE_TYPES:
                    clip = fitz.Rect(block["bbox"]) & page.rect
                    if not clip.is_empty:
                        mime, data = picture(page, clip, long_side=FIGURE_LONG_SIDE, max_zoom=FIGURE_MAX_ZOOM)
                        block["figure"] = f"figures/{block['id']}.{'jpg' if mime == 'image/jpeg' else 'png'}"
                        (root / block["figure"]).write_bytes(data)
                if block["type"] != "image":
                    expected.append(Block(block["id"], shown, block["type"], block.get("translation") or block["source"]))
            name = f"page-{shown:03d}.json"
            payload = {"page": shown, "source_pdf_page": position, "width": round(page.rect.width, 2), "height": round(page.rect.height, 2),
                       "blocks": blocks}
            (root / "pages" / name).write_text(json.dumps(payload, ensure_ascii=False, indent=1), encoding="utf-8")
            overview.append(f"- 书里第 {shown} 页：`source.pdf` 的第 {position} 页，`pages/{name}`，{len(blocks)} 块，"
                            f"{payload['width']:g}×{payload['height']:g} pt")
            subset.insert_pdf(source, from_page=number - 1, to_page=number - 1, links=False, annots=False)
        subset.save(root / "source.pdf", garbage=4, deflate=True)
    if mitex is not None:
        shutil.copytree(mitex, root / "lib" / "mitex", copy_function=shutil.copyfile)
        math = _template("math_mitex.md")
    else:
        math = "这台机器上没有现成的 LaTeX 转换包，直接写 Typst 的公式。"
    (root / "fonts.txt").write_text("\n".join(typst.fonts()) + "\n", encoding="utf-8")
    readme = _template("workspace_readme.md").replace("@PAGES@", "\n".join(overview)).replace("@FIRST@", f"page-{labels[0]:03d}.json")
    (root / "README.md").write_text(readme.replace("@MATH@", math.strip()), encoding="utf-8")
    return expected


def _template(name: str) -> str:
    return resources.files("retainpdf_layout_agent_engine").joinpath(name).read_text(encoding="utf-8")


def parse_pages(text: str) -> list[int]:
    """``3-5,8`` → [3, 4, 5, 8]。"""
    pages: list[int] = []
    for part in text.split(","):
        first, dash, last = part.strip().partition("-")
        if not first.isdigit() or (dash and not last.isdigit()) or (dash and int(last) < int(first)):
            raise JobError(f"页码看不懂：{text}。写成 3-5,8 这样")
        pages += range(int(first), int(last or first) + 1)
    return sorted(set(pages))


__all__ = ["JobError", "JobFiles", "find_job_files", "parse_pages", "prepare_workspace"]
