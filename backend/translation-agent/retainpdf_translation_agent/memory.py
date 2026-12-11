"""术语记忆：术语表（带版本和作用域）、保留原文的专名、缩写。

- 每条术语有状态：候选（译者报上来的）→ 审定（同一译法报了两次、没有别的译法和它争）→ 锁定（用户给的，谁都不能改）。
  锁定的全书必须照用；译者报上来升成审定的，只在报过它的章里必须照用，在两章里都用过才全书必须照用——
  别的章只给作参考（实测：第 2 章定的 token = 词元 被强制用到第 3 章的 access token 上，把"访问令牌"改坏了）。
- 作用域是章：空表示全书。同一个词在某一章意思不同（同词异义），译者在交卷时声明例外；同一章里同一个例外译法
  报了两次，就加一条只管这一章的审定术语。两种译法打架记一张歧义单，不自动统一，等术语专员或人来定。
- 用户术语表最优先（`origin="user"`，2026-12-11）：通读员、译者对同一个词给的别的译法一律不收（不管类别、章节、状态），只记歧义单。
  其次是带连字符的人名（`origin="name"`，`names.py`）：必须保留英文，含着它、却把它译成中文的术语（哈特里-福克算符）也不收。
- 表的每次变动都升版本、记原因（`changes`），旧版本由调用方存成快照；每块译文记下用到的术语和版本（`used_terms`），
  术语改了能反查回去。
"""

from __future__ import annotations

import re
from dataclasses import asdict
from dataclasses import dataclass
from dataclasses import field
from dataclasses import fields

TERM = "term"  # 专业术语：有译法
KEEP = "keep"  # 保留原文：人名、机构、期刊、软件，译文里原样出现
ABBR = "abbr"  # 缩写：译文里保留缩写本身，全称见 note
NAME = "name"  # 人名等专名的中文译名：全书第一次写"中文译名（原文）"，之后只写中文译名（人文类书，见翻译前通读）
CATEGORIES = (TERM, KEEP, ABBR, NAME)

CANDIDATE = "candidate"
APPROVED = "approved"
LOCKED = "locked"
BINDING = (APPROVED, LOCKED)

ORIGIN_USER = "user"  # 用户术语表里的：谁给的译法都不能盖过它
ORIGIN_NAME = "name"  # 程序认出的带连字符的人名：必须保留英文，只让用户术语表改

PROMOTE_AFTER = 2  # 同一译法报了这么多次（不同的块）才升成审定
QUOTE_CHARS = 200


DASH_RE = re.compile("[\u2010\u2011\u2012\u2013]")  # 连字符的几种写法和 en dash："Hartree–Fock" 和 "Hartree-Fock" 是一个词


def fold_dashes(text: str) -> str:
    return DASH_RE.sub("-", text)


def _key(source: str) -> str:
    return fold_dashes(" ".join(source.split()).lower())


def same_term(a: str, b: str) -> bool:
    """同一个词：不分大小写、空白，单复数（box / boxes）算一个。"""
    ka, kb = _key(a), _key(b)
    if ka == kb:
        return True
    short, long = sorted((ka, kb), key=len)
    return long in (short + "s", short + "es")


@dataclass
class Term:
    id: str
    source: str
    target: str
    category: str = TERM
    scope: list[str] = field(default_factory=list)  # 章；空 = 全书
    status: str = CANDIDATE
    first_seen: dict = field(default_factory=dict)  # {"page", "quote"}
    votes: dict[str, int] = field(default_factory=dict)  # 候选：每种译法被报了几次
    voters: list[str] = field(default_factory=list)  # 报过的块，同一块重复报只算一次
    version: int = 0  # 这一条最后一次变动时表的版本
    note: str = ""
    chapters: list[str] = field(default_factory=list)  # 报过、用过它的章；空 = 不按章限（用户给的、程序加的）
    origin: str = ""  # 谁定的：user 用户术语表、name 带连字符的人名；空 = 通读员、译者、程序抓的缩写
    zh_full: str = ""  # 缩写的中文全称（"TSA" → "运输安全管理局"），按节翻时译者报上来的第一个；全书第一次写"中文全称（缩写）"

    @property
    def binding(self) -> bool:
        return self.status in BINDING

    def binds(self, chapter: str) -> bool:
        """在这一章必须照用吗：锁定的、不按章限的审定条目全书都要；译者报出来的审定条目只管报过它的章，两章以上就全书。"""
        if self.status == LOCKED:
            return True
        if self.status != APPROVED:
            return False
        return not self.chapters or chapter in self.chapters or len(self.chapters) >= 2

    def applies_to(self, chapter: str) -> bool:
        return not self.scope or chapter in self.scope

    def to_dict(self) -> dict:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict) -> "Term":
        known = {f.name for f in fields(cls)}
        return cls(**{k: v for k, v in data.items() if k in known})

    def for_context(self, chapter: str = "") -> dict:
        """放进上下文包里的样子：只给模型用得上的。在这一章不必照用的审定条目显示成候选。"""
        status = self.status if self.binds(chapter) or self.status == CANDIDATE else CANDIDATE
        out = {"id": self.id, "source": self.source, "target": self.target, "category": self.category, "status": status}
        if self.scope:
            out["scope"] = self.scope
        if self.note:
            out["note"] = self.note
        return out


def term_pattern(source: str, category: str) -> re.Pattern:
    """按词边界找；术语不分大小写、允许复数，专名和缩写区分大小写。连字符和 en dash 算一样。"""
    words = r"\s+".join(re.escape(fold_dashes(w)).replace("\\-", "[-\u2010-\u2013]") for w in source.split())
    if category == TERM:
        return re.compile(rf"(?<![\w-]){words}(?:s|es)?(?![\w-])", re.IGNORECASE)
    return re.compile(rf"(?<![\w-]){words}(?![\w-])")


def find_terms(text: str, terms: list) -> list:
    """`text` 里出现了哪些术语（`Term` 或 `for_context()` 的字典）。长的优先，被长术语盖住的短术语不算。"""
    def attr(term, name):
        return term[name] if isinstance(term, dict) else getattr(term, name)

    hits: list[tuple[int, int, object]] = []
    for term in sorted(terms, key=lambda t: -len(attr(t, "source"))):
        category = attr(term, "category")
        for match in term_pattern(attr(term, "source"), category).finditer(text):
            span = (match.start(), match.end())
            if any(s < span[1] and span[0] < e for s, e, _ in hits):
                continue
            hits.append((span[0], span[1], term))
    seen: set[str] = set()
    found = []
    for _, _, term in sorted(hits, key=lambda h: h[0]):
        if attr(term, "id") not in seen:
            seen.add(attr(term, "id"))
            found.append(term)
    return found


def quote_around(text: str, phrase: str) -> str:
    """原文里包含 `phrase` 的那句（找不到返回空串，调用方据此丢弃没有出处的条目）。"""
    match = term_pattern(phrase, TERM).search(text)
    if not match:
        return ""
    previous_stop = text.rfind(". ", 0, match.start())
    start = previous_stop + 2 if previous_stop >= 0 else 0
    end = text.find(". ", match.end())
    end = len(text) if end < 0 else end + 1
    sentence = text[start:end].strip()
    return sentence if len(sentence) <= QUOTE_CHARS else text[max(0, match.start() - 80) : match.end() + 80].strip()


class Glossary:
    def __init__(self) -> None:
        self.version = 0
        self.terms: dict[str, Term] = {}
        self.changes: list[dict] = []  # 每次变动：版本、术语、动作、原因
        self.tickets: list[dict] = []  # 歧义单：同一个词报上来不同的译法
        self._counter = 0

    # ---- 查 ----
    def find(self, source: str, chapter: str, *, category: str | None = None) -> Term | None:
        """适用于这一章的那一条：只管这一章的优先于全书的，审定、锁定的优先于候选。"""
        best: Term | None = None
        for term in self.terms.values():
            if not same_term(term.source, source) or not term.applies_to(chapter) or (category and term.category != category):
                continue
            rank = (bool(term.scope), term.binds(chapter))
            if best is None or rank > (bool(best.scope), best.binds(chapter)):
                best = term
        return best

    def pinned(self) -> list[Term]:
        """谁给的译法都不能盖过的：用户术语表的、带连字符的人名。"""
        return [t for t in self.terms.values() if t.origin and t.binding]

    def overruled_by(self, source: str, target: str) -> Term | None:
        """`source → target` 这个译法该让着哪一条：用户术语表里有同一个词；或者 source 里含着必须保留英文的词、译法里却没有它。"""
        for term in self.terms.values():
            if not term.origin:
                continue
            if term.origin == ORIGIN_USER and same_term(term.source, source):
                return term
            if term.category == KEEP and fold_dashes(term.source) not in fold_dashes(target):
                pattern = term_pattern(term.source, KEEP).pattern
                # 候选词组是小写的（"hartree-fock operator"），人名不分大小写找；用户的保留条目可能是小写的单位（hartree），照原样找
                if re.search(pattern, source, re.IGNORECASE if term.origin == ORIGIN_NAME else 0):
                    return term
        return None

    def lookup(self, text: str, chapter: str) -> list[Term]:
        """`text` 里出现、适用于这一章的术语（同一个词只取最该用的那条）。"""
        applicable: dict[str, Term] = {}
        for term in self.terms.values():
            if term.applies_to(chapter):
                chosen = self.find(term.source, chapter, category=term.category)
                if chosen is not None:
                    applicable[chosen.id] = chosen
        return find_terms(text, list(applicable.values()))

    # ---- 改 ----
    def _new_id(self, category: str) -> str:
        self._counter += 1
        return f"{category[0]}{self._counter:04d}"

    def _bump(self, term: Term, action: str, reason: str) -> None:
        self.version += 1
        term.version = self.version
        self.changes.append(
            {"version": self.version, "term": term.id, "action": action, "source": term.source, "target": term.target, "status": term.status, "reason": reason}
        )

    def add(
        self,
        source: str,
        target: str,
        *,
        category: str = TERM,
        status: str = LOCKED,
        scope: list[str] | None = None,
        reason: str,
        page: str = "",
        quote: str = "",
        note: str = "",
        origin: str = "",
    ) -> Term:
        """直接加一条（用户给的术语、程序抓的缩写和专名）。同一个词同一作用域已经有了就覆盖译法；
        和用户术语表、带连字符的人名打架的不加，返回该让着的那条（缩写不管：它只管首次写全称，和译法不冲突）。"""
        if category not in CATEGORIES:
            raise ValueError(f"unknown term category {category!r}")
        if origin != ORIGIN_USER and category != ABBR:
            winner = self.overruled_by(source, target)
            if winner is not None:
                return winner
        scope = list(scope or [])
        for term in self.terms.values():
            if same_term(term.source, source) and term.scope == scope and term.category == category:
                if term.status == LOCKED and status != LOCKED:
                    return term
                term.target, term.status, term.note = target, status, note or term.note
                term.origin = origin or term.origin
                self._bump(term, "update", reason)
                return term
        term = Term(self._new_id(category), source, target, category, scope, status, {"page": page, "quote": quote}, note=note, origin=origin)
        self.terms[term.id] = term
        self._bump(term, "add", reason)
        return term

    def keep_names(self, names: list[str], *, reason: str = "带连字符的人名保留英文") -> list[Term]:
        """登记带连字符的人名（保留英文）；用户术语表里有的听用户的。之前收进来、和它打架的译法（不是用户给的）去掉。"""
        added: list[Term] = []
        for name in names:
            term = self.add(name, name, category=KEEP, status=APPROVED, reason=reason, origin=ORIGIN_NAME)
            if term.origin == ORIGIN_NAME:
                added.append(term)
        for term in list(self.terms.values()):
            if not term.origin and term.category != ABBR and self.overruled_by(term.source, term.target) is not None:
                self._bump(term, "drop", reason)
                del self.terms[term.id]
        return added

    def revise(self, term_id: str, target: str, *, reason: str) -> Term:
        """改一条已有术语的译法（术语专员或人）。锁定的也能改，因为只有人或术语专员调这个。"""
        term = self.terms[term_id]
        term.target = target
        term.status = LOCKED if term.status == LOCKED else APPROVED
        self._bump(term, "revise", reason)
        return term

    def propose(self, source: str, target: str, *, category: str, block_id: str, page: str, chapter: str, quote: str) -> str:
        """译者报上的译法。返回 agreed（和定好的一致）、candidate（记成候选）、promoted（升成审定）、conflict（记了歧义单）。"""
        if category not in (TERM, KEEP, NAME):
            category = TERM
        if category == KEEP:
            target = source
        winner = self.overruled_by(source, target)
        if winner is not None:
            if same_term(winner.source, source) and winner.target == target:
                return "agreed"
            self._ticket(winner, target, block_id, page, quote, "和用户术语表不同" if winner.origin == ORIGIN_USER else "带连字符的人名要保留英文")
            return "conflict"
        current = self.find(source, chapter, category=category)
        if current is not None and current.binding:
            if current.target == target:
                if current.chapters and chapter and chapter not in current.chapters:
                    # 另一章也照这个译法用了：记下这一章，够两章就全书必须照用
                    current.chapters.append(chapter)
                    self._bump(current, "widen", f"第 {page} 页 {block_id}（{chapter}）也这样译")
                return "agreed"
            self._ticket(current, target, block_id, page, quote, "和定好的译法不同")
            return "conflict"
        if current is None:
            current = Term(self._new_id(category), source, target, category, [], CANDIDATE, {"page": page, "quote": quote})
            self.terms[current.id] = current
            self._bump(current, "candidate", f"第 {page} 页 {block_id} 报上")
        return self._vote(current, target, block_id, page, quote, chapter)

    def learn_abbreviation(self, abbr: str, zh_full: str, *, page: str, block_id: str) -> str:
        """译者报上缩写的中文全称（按节翻的「@@ 新词」）：已有这条缩写、还没有中文全称的记上；没有这条缩写的新加一条（候选）。
        已经有中文全称的不改，全书照第一次定下的写（11-20《The Interloper》AGVA 三节三种译法）。返回 set / kept / added。"""
        term = self.find(abbr, "", category=ABBR)
        if term is None:
            term = Term(self._new_id(ABBR), abbr, abbr, ABBR, [], CANDIDATE, {"page": page, "quote": ""}, zh_full=zh_full)
            self.terms[term.id] = term
            self._bump(term, "candidate", f"第 {page} 页 {block_id} 报上缩写，中文全称「{zh_full}」")
            return "added"
        if term.zh_full:
            return "kept"
        term.zh_full = zh_full
        self._bump(term, "revise", f"第 {page} 页 {block_id} 定了中文全称「{zh_full}」")
        return "set"

    def declare_exception(self, source: str, used: str, *, block_id: str, page: str, chapter: str, quote: str, reason: str) -> str:
        """译者声明：这一处意思不同，没照用定好的译法。同一章同一个例外译法报够两次，加一条只管这一章的审定术语。"""
        winner = self.overruled_by(source, used)
        if winner is not None:
            self._ticket(winner, used, block_id, page, quote, f"声明例外：{reason}")
            return "conflict"  # 用户术语表、带连字符的人名不因为译者的例外改掉，这一处由人看
        general = self.find(source, chapter, category=TERM)
        if general is not None and general.scope == [chapter] and chapter:
            return self._vote(general, used, block_id, page, quote, chapter)
        self._ticket(general, used, block_id, page, quote, f"声明例外：{reason}")
        if not chapter:
            return "conflict"
        scoped = Term(self._new_id(TERM), source, used, TERM, [chapter], CANDIDATE, {"page": page, "quote": quote}, note=reason)
        self.terms[scoped.id] = scoped
        self._bump(scoped, "candidate", f"第 {page} 页 {block_id} 声明同词异义：{reason}")
        return self._vote(scoped, used, block_id, page, quote, chapter)

    def _vote(self, term: Term, target: str, block_id: str, page: str, quote: str, chapter: str = "") -> str:
        if block_id in term.voters:
            return "candidate"
        term.voters.append(block_id)
        if chapter and chapter not in term.chapters:
            term.chapters.append(chapter)
        term.votes[target] = term.votes.get(target, 0) + 1
        if len(term.votes) > 1:
            if len(term.votes) == 2 and term.votes[target] == 1:
                self._ticket(term, target, block_id, page, quote, "候选里有两种译法")
            return "conflict"
        if term.status == CANDIDATE and term.votes[target] >= PROMOTE_AFTER:
            term.target = target
            term.status = APPROVED
            self._bump(term, "promote", f"同一译法报了 {term.votes[target]} 次")
            return "promoted"
        return "candidate"

    def _ticket(self, term: Term | None, target: str, block_id: str, page: str, quote: str, why: str) -> None:
        self.tickets.append(
            {
                "term": term.id if term else None,
                "source": term.source if term else "",
                "current": term.target if term else "",
                "proposed": target,
                "block": block_id,
                "page": page,
                "quote": quote,
                "why": why,
            }
        )

    # ---- 存 ----
    def to_dict(self) -> dict:
        return {
            "version": self.version,
            "counter": self._counter,
            "terms": [t.to_dict() for t in self.terms.values()],
            "changes": self.changes,
            "tickets": self.tickets,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Glossary":
        glossary = cls()
        glossary.version = int(data.get("version") or 0)
        glossary._counter = int(data.get("counter") or 0)
        glossary.terms = {t["id"]: Term.from_dict(t) for t in data.get("terms") or []}
        glossary.changes = list(data.get("changes") or [])
        glossary.tickets = list(data.get("tickets") or [])
        return glossary


# ---- 程序抓缩写："Intersection over Union (IoU)"、"optical character recognition (OCR)" ----
ABBR_RE = re.compile(r"\(([A-Z][A-Za-z0-9]*[A-Z][A-Za-z0-9]*s?)\)")
_STOP = {"of", "and", "the", "for", "in", "on", "over", "to", "a", "an"}


def extract_abbreviations(text: str) -> list[tuple[str, str]]:
    """找"全称 (缩写)"：括号前最短的一串词，首字母（跳过或不跳过 of、over 这类小词）拼起来等于缩写。"""
    found: list[tuple[str, str]] = []
    for match in ABBR_RE.finditer(text):
        abbr = match.group(1)
        letters = re.sub(r"s$", "", abbr) if abbr.endswith("s") and abbr[:-1].isupper() else abbr
        words = re.findall(r"[A-Za-z][\w-]*", text[max(0, match.start() - 120) : match.start()])
        for size in range(1, min(8, len(words)) + 1):
            candidate = words[-size:]
            if candidate[0].lower() in _STOP:
                continue
            initials_all = "".join(w[0] for w in candidate)
            initials_content = "".join(w[0] for w in candidate if w.lower() not in _STOP)
            if letters.lower() in (initials_all.lower(), initials_content.lower()):
                found.append((abbr, " ".join(candidate)))
                break
    return found


# ---- 产品术语表（CSV 导入导出的格式）----
# 列：source / target / note / level / match_mode（表头也认中文：原文、译文、备注、级别、匹配）。
# level：preserve（保留原文）→ 保留原文、锁定；canonical（必须用）→ 术语、锁定；preferred（推荐）→ 术语、审定。
LEVEL_TO_TERM = {"preserve": (KEEP, LOCKED), "canonical": (TERM, LOCKED), "preferred": (TERM, APPROVED)}
CSV_HEADERS = {
    "source": ("source", "src", "term", "original", "原词", "原文", "术语"),
    "target": ("target", "dst", "translation", "translated", "译文", "翻译", "目标译文"),
    "note": ("note", "notes", "comment", "comments", "备注", "说明"),
    "level": ("level", "glossary_level", "mode", "action", "类型", "模式", "动作"),
}


def glossary_from_csv(text: str, *, reason: str = "用户术语表") -> Glossary:
    """读产品术语表的 CSV（和网页导入的格式一样），每条加进术语表。没有表头时按 原文、译文、备注、级别 的顺序读。"""
    import csv
    import io

    rows = [row for row in csv.reader(io.StringIO(text.lstrip("﻿"))) if any(cell.strip() for cell in row)]
    glossary = Glossary()
    if not rows:
        return glossary
    header = [cell.strip().lower() for cell in rows[0]]
    index = {name: next((i for i, cell in enumerate(header) if cell in aliases), None) for name, aliases in CSV_HEADERS.items()}
    if index["source"] is None or index["target"] is None:
        index = {"source": 0, "target": 1, "note": 2, "level": 3}
    else:
        rows = rows[1:]

    def cell(row: list[str], name: str) -> str:
        position = index.get(name)
        return row[position].strip() if position is not None and position < len(row) else ""

    entries = [{name: cell(row, name) for name in ("source", "target", "note", "level")} for row in rows]
    return glossary_from_entries(entries, reason=reason)


def glossary_from_entries(entries, *, reason: str = "用户术语表", book_note: str = "") -> Glossary:
    """产品术语表的条目（`{"source", "target", "note", "level"}`，正式流程任务里的术语表快照就是这个形状）→ 术语表。
    `book_note`：备注是这句的不是用户给的（符号表 agent 定的译名，底座并在一起交过来），不享有用户术语表的优先级。"""
    glossary = Glossary()
    for entry in entries:
        get = entry.get if isinstance(entry, dict) else (lambda name, default="", _e=entry: getattr(_e, name, default))
        source, target = str(get("source", "") or "").strip(), str(get("target", "") or "").strip()
        if not source:
            continue
        category, status = LEVEL_TO_TERM.get(str(get("level", "") or "").strip().lower(), (TERM, APPROVED))
        if category == KEEP:
            target = source
        if not target:
            continue
        note = str(get("note", "") or "").strip()
        origin = "" if book_note and note == book_note else ORIGIN_USER
        glossary.add(source, target, category=category, status=status, reason=reason if origin else note, note=note, origin=origin)
    return glossary
