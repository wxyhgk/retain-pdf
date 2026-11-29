"""扫描件的目录页：在图上检测文字行，当认上下文的片段（2026-11-29 用户定「yolo 框选加模型自己循环」）。

没有文字层、或者文字层看不见（扫描件上的 OCR 层）的目录页，文字层的位置不可信、也擦不掉图上的字。这里把目录区域渲染成图，
用 rapidocr 的文字检测出每一行的框（和扫描件公式编号同一个引擎，``formula_number_ocr.load_default_engine``）；
框里的字先用 OCR 层落在框里的字，没有再用 rapidocr 认。检测框比字大一圈，换回 PDF 的点时四边各收进框高的 ``INSET_RATIO``。
字号、基线按（没收边的）检测框高估，和文字层的字号同一个口径：有文字层的 6 页书（16ddda、3bfb0b、d4f8c4、80c3ad、14e352、
d41f5f，514 行）上比过，文字层字号 / 检测框高的中位数 0.79（各书 0.73–0.86），基线在框底往上 0.26 个框高（2026-11-29，
R3 发现按收边后的框乘 0.75 估，字小了三成多）。

没装 rapidocr（``retainpdf-pipeline[scan-ocr]``）、模型对不上、渲染不了时回空和原因，这一页跳过，照旧。
"""
from __future__ import annotations

from typing import Callable

from retainpdf_pipeline.ocr.document_schema.formula_number_ocr import EngineUnavailable
from retainpdf_pipeline.ocr.document_schema.formula_number_ocr import load_default_engine

# 渲染：页宽约这么多像素（和公式编号那一步一样）
TARGET_PAGE_WIDTH_PX = 2000
INSET_RATIO = 0.15
SIZE_PER_BOX_HEIGHT = 0.79
BASELINE_UP_PER_BOX_HEIGHT = 0.26
MIN_TEXT_SCORE = 0.5
RECOGNIZE_PAD_PX = 4

ScanLines = Callable[..., tuple[list[dict], str]]


def _render(pdf_page):
    import fitz
    from PIL import Image

    zoom = TARGET_PAGE_WIDTH_PX / max(float(pdf_page.rect.width), 1.0)
    pixmap = pdf_page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), colorspace=fitz.csGRAY, alpha=False)
    return Image.frombytes("L", (pixmap.width, pixmap.height), pixmap.samples), zoom


def _layer_text(pdf_page, box: list[float]) -> str:
    """OCR 层落在这个框里的字（按字的中心算）。"""
    x0, y0, x1, y1 = box
    found = []
    for block in pdf_page.get_text("rawdict").get("blocks", []):
        for line in block.get("lines", []):
            for span in line.get("spans", []):
                for char in span.get("chars", []):
                    cx0, cy0, cx1, cy1 = char["bbox"]
                    cx, cy = (cx0 + cx1) / 2, (cy0 + cy1) / 2
                    if x0 <= cx <= x1 and y0 <= cy <= y1:
                        found.append((cy0, cx0, char.get("c", "")))
    found.sort(key=lambda item: (round(item[0]), item[1]))
    return " ".join("".join(c for _y, _x, c in found).split())


def scan_line_detector(engine=None) -> ScanLines:
    """``detect(pdf_page, region) -> (行, 原因)``：行是 ``{bbox, text, text_source}``（PDF 的点），没有时原因说为什么。
    ``engine`` 测试注入（``detect(image, region_px)``、``recognize(image, region_px)``，同公式编号那一步的接口）。"""

    def detect(pdf_page, region: list[float]) -> tuple[list[dict], str]:
        try:
            ocr = engine if engine is not None else load_default_engine()
        except EngineUnavailable as error:
            return [], error.reason
        try:
            image, zoom = _render(pdf_page)
        except Exception as error:  # noqa: BLE001 - 没装 Pillow 之类
            return [], f"render_failed: {type(error).__name__}"
        x0, y0, x1, y1 = (float(value) for value in region)
        region_px = (max(0.0, x0 * zoom), max(0.0, y0 * zoom), min(float(image.width), x1 * zoom), min(float(image.height), y1 * zoom))
        boxes = [box for box in ocr.detect(image, region_px) if box[2] > box[0] and box[3] > box[1]]
        lines = []
        for box in sorted(boxes, key=lambda item: ((item[1] + item[3]) / 2, item[0])):
            inset = (box[3] - box[1]) * INSET_RATIO
            bbox = [round((box[0] + inset) / zoom, 2), round((box[1] + inset) / zoom, 2),
                    round((box[2] - inset) / zoom, 2), round((box[3] - inset) / zoom, 2)]
            text, source = _layer_text(pdf_page, bbox), "ocr_layer"
            if not text:
                padded = (max(0.0, box[0] - RECOGNIZE_PAD_PX), max(0.0, box[1] - RECOGNIZE_PAD_PX),
                          min(float(image.width), box[2] + RECOGNIZE_PAD_PX), min(float(image.height), box[3] + RECOGNIZE_PAD_PX))
                text, score = ocr.recognize(image, padded)
                text, source = " ".join(str(text or "").split()), "rapidocr"
                if score < MIN_TEXT_SCORE:
                    text = ""
            if text:
                height = (box[3] - box[1]) / zoom
                lines.append({"bbox": bbox, "text": text, "text_source": source,
                              "size": round(height * SIZE_PER_BOX_HEIGHT, 2),
                              "baseline": round(box[3] / zoom - height * BASELINE_UP_PER_BOX_HEIGHT, 2)})
        return lines, "" if lines else "no_lines"

    return detect


__all__ = ["scan_line_detector"]
