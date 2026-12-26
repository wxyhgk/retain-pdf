"""去外链：会离开这份 PDF 的动作都去掉，页内跳转、文字、画面不动。"""
from __future__ import annotations

import subprocess
from pathlib import Path

import fitz
import pikepdf
import pytest
from pikepdf import Array
from pikepdf import Dictionary
from pikepdf import Name

from retainpdf_pipeline.foundation.config.external_tools import resolve_typst_bin
from retainpdf_pipeline.runtime.pipeline.pdf_links import strip_external_links

EXTERNAL = {
    "uri": Dictionary(S=Name.URI, URI="https://evil.example/uri"),
    "other_file": Dictionary(S=Name.GoToR, F="evil-other.pdf", D=Array([0, Name.Fit])),
    "launch": Dictionary(S=Name.Launch, F="evil-program.exe"),
    "script": Dictionary(S=Name.JavaScript, JS="app.launchURL('evil')"),
    "form": Dictionary(S=Name.SubmitForm, F="https://evil.example/form"),
    "new_kind": Dictionary(S=Name.SomethingNew, F="evil-new"),
}


def _document(path: Path, build) -> None:
    with fitz.open() as document:
        for text in ("first page", "second page"):
            document.new_page(width=200, height=200).insert_text((20, 40), text)
        document.save(path)
    with pikepdf.open(path, allow_overwriting_input=True) as pdf:
        build(pdf)
        pdf.save(path)


def _link(pdf: pikepdf.Pdf, *, indirect: bool = False, **entries) -> pikepdf.Object:
    if indirect:
        entries["A"] = pdf.make_indirect(entries["A"])
    return pdf.make_indirect(Dictionary(Type=Name.Annot, Subtype=Name.Link, Rect=Array([20, 20, 80, 50]), **entries))


def _raw(path: Path) -> bytes:
    with pikepdf.open(path) as pdf:
        return b"".join(item.unparse(resolved=True) for item in pdf.objects)


@pytest.mark.parametrize("indirect", [False, True])
def test_every_way_out_is_closed_and_jumps_inside_stay(tmp_path: Path, indirect: bool) -> None:
    source, target = tmp_path / "in.pdf", tmp_path / "out" / "phone.pdf"

    def build(pdf: pikepdf.Pdf) -> None:
        second = pdf.pages[1].obj
        jump = lambda **more: Dictionary(S=Name.GoTo, D=Array([second, Name.Fit]), **more)  # noqa: E731
        pdf.pages[0].obj["/Annots"] = Array([
            *(_link(pdf, A=action, indirect=indirect) for action in EXTERNAL.values()),
            _link(pdf, A=jump()),
            _link(pdf, Dest=Array([second, Name.Fit])),
            _link(pdf, A=Dictionary(S=Name.Named, N=Name.NextPage)),
            _link(pdf, A=jump(Next=Dictionary(S=Name.URI, URI="https://evil.example/next"))),
            _link(pdf, A=jump(Next=Array([jump(), Dictionary(S=Name.Launch, F="evil-next.exe")]))),
        ])
        second["/AA"] = Dictionary(O=Dictionary(S=Name.URI, URI="https://evil.example/open-page"), C=jump())
        pdf.Root["/OpenAction"] = Dictionary(S=Name.JavaScript, JS="evil()")
        pdf.Root["/Names"] = Dictionary(JavaScript=Dictionary(Names=Array(["a", Dictionary(S=Name.JavaScript, JS="evil()")])))
        outline = pdf.make_indirect(Dictionary(Title="chapter", A=Dictionary(S=Name.URI, URI="https://evil.example/outline")))
        inside = pdf.make_indirect(Dictionary(Title="inside", A=jump(), Prev=outline))
        outline["/Next"] = inside  # 书签的 /Next 是下一条书签，不是动作
        pdf.Root["/Outlines"] = pdf.make_indirect(Dictionary(First=outline, Last=inside, Count=2))

    _document(source, build)
    before = source.read_bytes()
    assert b"evil" in _raw(source)
    assert strip_external_links(source, target) == len(EXTERNAL) + 6
    assert source.read_bytes() == before and [path.name for path in target.parent.iterdir()] == ["phone.pdf"]

    assert b"evil" not in _raw(target)
    with pikepdf.open(target) as pdf:
        links = list(pdf.pages[0].obj["/Annots"])
        assert len(links) == 5 and [str(link["/A"]["/S"]) for link in links if "/A" in link] == ["/GoTo", "/Named", "/GoTo", "/GoTo"]
        assert len(links[4]["/A"]["/Next"]) == 1 and list(pdf.pages[1].obj["/AA"].keys()) == ["/C"]
        first = pdf.Root["/Outlines"]["/First"]
        assert str(first["/Title"]) == "chapter" and "/A" not in first and str(first["/Next"]["/A"]["/S"]) == "/GoTo"
    with fitz.open(source) as old, fitz.open(target) as new:
        assert [page.get_text() for page in new] == [page.get_text() for page in old]
        assert [page.get_pixmap(annots=False).samples for page in new] == [page.get_pixmap(annots=False).samples for page in old]
        inside = lambda page: [(link["kind"], str(link.get("page"))) for link in page.get_links()  # noqa: E731
                               if link["kind"] in (fitz.LINK_GOTO, fitz.LINK_NAMED)]
        assert inside(new[0]) == inside(old[0])[-5:] and len(new[0].get_links()) == 5


def test_resources_that_happen_to_be_called_a_are_left_alone(tmp_path: Path) -> None:
    """字体、图的名字可以是任何字母，叫 /A、/AA 的不是动作。"""
    source, target = tmp_path / "in.pdf", tmp_path / "out.pdf"

    def build(pdf: pikepdf.Pdf) -> None:
        fonts = pdf.pages[0].obj["/Resources"]["/Font"]
        [name] = list(fonts.keys())
        for alias in ("/A", "/AA", "/Next"):
            fonts[alias] = fonts[name]

    _document(source, build)
    assert strip_external_links(source, target) == 0
    with pikepdf.open(target) as pdf:
        assert {"/A", "/AA", "/Next"} <= set(pdf.pages[0].obj["/Resources"]["/Font"].keys())


@pytest.mark.needs_typst
def test_links_written_in_typst(tmp_path: Path) -> None:
    source = tmp_path / "main.typ"
    source.write_text('#link("https://evil.example/a")[网址] #link("mailto:evil@example.com")[信] #link(<there>)[跳到第二页]\n'
                      "#outline()\n#pagebreak()\n= 第二页 <there>\n", encoding="utf-8")
    subprocess.run([resolve_typst_bin(), "compile", str(source), str(tmp_path / "in.pdf")], check=True)
    assert strip_external_links(tmp_path / "in.pdf", tmp_path / "out.pdf") == 2
    assert b"evil" not in _raw(tmp_path / "out.pdf")
    with fitz.open(tmp_path / "in.pdf") as before, fitz.open(tmp_path / "out.pdf") as document:
        links = document[0].get_links()
        assert len(links) >= 2 and all(link["page"] == 1 for link in links)
        # 和去之前比，不写死字：有的中文字体抽出来的字不全
        assert document[0].get_text().strip() and [p.get_text() for p in document] == [p.get_text() for p in before]
