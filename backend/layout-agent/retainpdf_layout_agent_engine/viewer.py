"""用 PyMuPDF 看 PDF 和图片：页图、放大一块、抽文字。"""
from __future__ import annotations

import base64
from pathlib import Path

import fitz

from retainpdf_layout_agent import View
from retainpdf_layout_agent import WorkspaceError

# 页图长边的像素。三家模型都收得下；看细处用 region 放大
LONG_SIDE = 1600
MAX_ZOOM = 6.0
# 一张图编码后太大（整页照片）就换 JPEG
MAX_PNG_BYTES = 2_500_000


def zoom_for(area: fitz.Rect, *, long_side: int = LONG_SIDE, max_zoom: float = MAX_ZOOM) -> float:
    return min(long_side / max(area.width, area.height, 1.0), max_zoom)


def picture(page: fitz.Page, clip: fitz.Rect | None = None, *, long_side: int = LONG_SIDE, max_zoom: float = MAX_ZOOM) -> tuple[str, bytes]:
    zoom = zoom_for(clip or page.rect, long_side=long_side, max_zoom=max_zoom)
    pixmap = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=clip, alpha=False)
    data = pixmap.tobytes("png")
    return ("image/png", data) if len(data) <= MAX_PNG_BYTES else ("image/jpeg", pixmap.tobytes("jpeg", jpg_quality=85))


class PdfViewer:
    def view(self, path: Path, pages: list[int], region: tuple[float, float, float, float] | None) -> View:
        try:
            with fitz.open(path) as document:
                shown = [page for page in pages if 1 <= page <= document.page_count]
                images, zooms = [], [MAX_ZOOM]
                for number in shown:
                    page = document[number - 1]
                    clip = None
                    if region is not None:
                        clip = fitz.Rect(region) & page.rect
                        if clip.is_empty:
                            raise WorkspaceError(f"region 不在第 {number} 页上（{page.rect.width:g}×{page.rect.height:g} pt）。")
                    mime, data = picture(page, clip)
                    zooms.append(zoom_for(clip or page.rect))
                    images.append({"mime_type": mime, "data": base64.b64encode(data).decode("ascii")})
                first = document[0].rect
                return View(document.page_count, (round(first.width, 2), round(first.height, 2)), shown, images, min(zooms))
        except (RuntimeError, ValueError, IndexError) as error:
            if isinstance(error, WorkspaceError):
                raise
            raise WorkspaceError(f"打不开 {path.name}：{error}") from None

    def text(self, path: Path) -> str:
        with fitz.open(path) as document:
            return "\n".join(page.get_text() for page in document)


__all__ = ["PdfViewer", "picture"]
