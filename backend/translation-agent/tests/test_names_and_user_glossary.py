"""用户术语表最优先；带连字符的人名（Hartree–Fock）由程序登记成保留英文（2026-12-11 用户定）。"""

from __future__ import annotations

from retainpdf_translation_agent.checks import check_terms
from retainpdf_translation_agent.context import build_context
from retainpdf_translation_agent.contract import BlockInput
from retainpdf_translation_agent.contract import PageInput
from retainpdf_translation_agent.memory import Glossary
from retainpdf_translation_agent.memory import glossary_from_entries
from retainpdf_translation_agent.names import hyphenated_names
from retainpdf_translation_agent.reader import Reading
from retainpdf_translation_agent.reader import apply_reading
from retainpdf_translation_agent.reader import read_document

BODY = "The Hartree–Fock operator is effective. In the Hartree-Fock method we use the Born-Oppenheimer approximation."


def _pages(heading: str = "11.1 The Hartree-Fock Method", **heading_fields) -> list[PageInput]:
    return [
        PageInput(
            page_label="1",
            chapter="h-1",
            blocks=[
                BlockInput(id="h-1", cls="section_heading", text=heading, translate=True, **heading_fields),
                BlockInput(id="p-1", cls="paragraph", text=BODY, translate=True),
            ],
        )
    ]


def _fixed(pages: list[PageInput]) -> dict[str, str | None]:
    return {b.id: b.fixed_translation for p in pages for b in p.blocks}


# ---- 认人名 ----


def test_hyphenated_names_are_found_once_whatever_the_dash() -> None:
    assert hyphenated_names([BODY, "Hartree–Fock–Roothaan equations; Møller–Plesset theory."]) == [
        "Hartree–Fock", "Born-Oppenheimer", "Hartree–Fock–Roothaan", "Møller–Plesset",
    ]


def test_capitalized_ordinary_words_are_not_names() -> None:
    texts = [
        "Quantum Theory of Many-Electron Systems, Slater-Type Orbitals, Anglo-American, May-June, NMR-HPLC, X-Ray, Non-Negative.",
        "There are many ways for an electron. A Slater-type orbital is simple.",
    ]
    assert hyphenated_names(texts) == []


def test_a_name_that_is_also_a_word_counts_when_used_in_running_text() -> None:
    assert hyphenated_names(["He was born in 1882.", "The Born–Oppenheimer approximation holds."]) == ["Born–Oppenheimer"]
    assert hyphenated_names(["of this type.", "Basis Sets of Zzyzx-Type Orbitals"]) == []


# ---- 连字符人名保留英文 ----


def test_a_science_book_keeps_hyphenated_names_and_drops_translations_of_them() -> None:
    glossary = Glossary()
    reading = Reading(
        genre="textbook",
        name_policy="keep",
        terms=[
            {"source": "Hartree-Fock", "target": "哈特里-福克", "category": "term"},
            {"source": "hartree-fock operator", "target": "哈特里-福克算符", "category": "term"},
            {"source": "basis set", "target": "基组", "category": "term"},
        ],
        headings={"h-1": "11.1 哈特里-福克方法"},
    )
    pages = apply_reading(reading, glossary, _pages())
    assert {(t.source, t.target, t.category) for t in glossary.terms.values()} == {
        ("Hartree–Fock", "Hartree–Fock", "keep"), ("Born-Oppenheimer", "Born-Oppenheimer", "keep"), ("basis set", "基组", "term"),
    }
    assert _fixed(pages)["h-1"] is None, "a heading that translated the name goes back to page translation"
    # 译者后来报上的也不收
    assert glossary.propose("Hartree-Fock operator", "哈特里-福克算符", category="term", block_id="p-1", page="1", chapter="h-1", quote="q") == "conflict"
    assert glossary.propose("Hartree-Fock operator", "Hartree-Fock 算符", category="term", block_id="p-1", page="1", chapter="h-1", quote="q") == "candidate"


def test_losing_a_hyphenated_name_is_an_error_and_either_dash_is_fine() -> None:
    glossary = Glossary()
    glossary.keep_names(["Hartree–Fock"])
    terms = [t.for_context() for t in glossary.terms.values()]
    lost = check_terms("The Hartree-Fock method", "哈特里-福克方法", terms)
    assert [(i["code"], i["severity"]) for i in lost] == [("keep_original_lost", "error")]
    assert check_terms("The Hartree-Fock method", "Hartree–Fock 方法", terms) == []


def test_headings_fixed_by_the_caller_are_checked_too() -> None:
    reading = Reading(name_policy="keep")
    assert _fixed(apply_reading(reading, Glossary(), _pages(fixed_translation="11.1 哈特里-福克方法")))["h-1"] is None
    kept = apply_reading(reading, Glossary(), _pages(fixed_translation="11.1 Hartree-Fock 方法"))
    assert _fixed(kept)["h-1"] == "11.1 Hartree-Fock 方法"


def test_humanities_books_still_transliterate() -> None:
    glossary = Glossary()
    apply_reading(Reading(genre="humanities", name_policy="transliterate"), glossary, _pages())
    assert glossary.terms == {}


# ---- 用户术语表最优先 ----


def test_the_user_glossary_beats_the_hyphen_rule() -> None:
    glossary = glossary_from_entries([{"source": "Hartree-Fock", "target": "哈特里-福克", "level": "canonical"}])
    pages = apply_reading(Reading(name_policy="keep", headings={"h-1": "11.1 哈特里-福克方法"}), glossary, _pages())
    assert {(t.source, t.target) for t in glossary.terms.values()} == {("Hartree-Fock", "哈特里-福克"), ("Born-Oppenheimer", "Born-Oppenheimer")}
    assert _fixed(pages)["h-1"] == "11.1 哈特里-福克方法"


def test_the_reader_cannot_override_the_user_glossary() -> None:
    """以前「推荐」级的条目会被通读员的译法直接改掉；类别不同、只管一章的另加一条，反而排在用户的前面。"""
    glossary = glossary_from_entries([
        {"source": "level", "target": "能阶", "level": "preferred"},
        {"source": "Slater", "target": "", "level": "preserve"},
    ])
    reading = Reading(
        name_policy="keep",
        terms=[
            {"source": "level", "target": "能级", "category": "term"},
            {"source": "levels", "target": "水平", "category": "term", "chapters": ["h-1"]},
            {"source": "Slater", "target": "斯莱特", "category": "term"},
            {"source": "Slater determinant", "target": "斯莱特行列式", "category": "term"},
        ],
    )
    apply_reading(reading, glossary, _pages())
    assert {t.source: t.target for t in glossary.terms.values() if t.origin == "user"} == {"level": "能阶", "Slater": "Slater"}
    assert not [t for t in glossary.terms.values() if t.source in ("levels", "Slater determinant")]


def test_translators_cannot_override_the_user_glossary_either() -> None:
    glossary = glossary_from_entries([{"source": "level", "target": "能阶", "level": "preferred"}])
    for block in ("a", "b", "c"):
        assert glossary.propose("level", "能级", category="term", block_id=block, page="1", chapter="h-1", quote="q") == "conflict"
        assert glossary.declare_exception("level", "水平", block_id=block, page="1", chapter="h-1", quote="q", reason="r") == "conflict"
    assert [(t.source, t.target) for t in glossary.terms.values()] == [("level", "能阶")]
    assert {t["proposed"] for t in glossary.tickets} == {"能级", "水平"}
    assert glossary.propose("level", "能阶", category="term", block_id="d", page="1", chapter="h-1", quote="q") == "agreed"


def test_the_priority_survives_saving_and_symbol_table_terms_do_not_have_it() -> None:
    glossary = glossary_from_entries(
        [
            {"source": "level", "target": "能阶", "level": "preferred"},
            {"source": "Hartree-Fock energy", "target": "哈特里-福克能量", "level": "preferred", "note": "symbol table"},
        ],
        book_note="symbol table",
    )
    glossary = Glossary.from_dict(glossary.to_dict())
    apply_reading(Reading(name_policy="keep", terms=[{"source": "level", "target": "能级", "category": "term"}]), glossary, _pages())
    assert {t.source: t.target for t in glossary.terms.values()} == {
        "level": "能阶", "Hartree–Fock": "Hartree–Fock", "Born-Oppenheimer": "Born-Oppenheimer",
    }


def test_the_reader_sees_the_user_glossary_and_the_names() -> None:
    sent: list[dict] = []

    class Agent:
        def call_tool(self, payload, **_):
            sent.append(payload)
            return {"genre": "textbook", "name_policy": "keep", "style": "", "terms": [], "headings": [], "book_title": ""}

    glossary = glossary_from_entries([
        {"source": "Born–Oppenheimer", "target": "玻恩-奥本海默", "level": "canonical"},
        {"source": "not in this book", "target": "书里没有", "level": "canonical"},
    ])
    read_document(Agent(), _pages(), glossary=glossary)
    assert sent[0]["glossary"] == [{"source": "Born–Oppenheimer", "target": "玻恩-奥本海默"}]
    assert sent[0]["hyphenated_names"] == ["Hartree–Fock"]


def test_pinned_entries_come_first_when_the_context_budget_is_short() -> None:
    glossary = Glossary()
    for index in range(40):
        glossary.add(f"Product{index}", f"Product{index}", category="keep", status="approved", reason="t")
    glossary.keep_names(["Hartree–Fock"])
    text = " ".join(f"Product{index}" for index in range(40)) + " Hartree–Fock"
    page = PageInput(page_label="1", blocks=[BlockInput(id="p", cls="paragraph", text=text, translate=True)])
    keep = build_context(page, glossary)["keep"]
    assert keep[0]["source"] == "Hartree–Fock" and len(keep) < 41
