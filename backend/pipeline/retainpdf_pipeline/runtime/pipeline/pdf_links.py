"""去掉 PDF 里会离开这份文件的动作：网址、打开别的文件、启动程序、跑脚本、提交表单。页内跳转留着，文字和画面不动。

手机版的 PDF 是模型照书的内容写出来的，书里可能藏着让它加链接的话，所以交给用户之前过一遍。
只放行 ``GoTo``（跳到本文件的某一页）和 ``Named``（下一页这类），别的动作一律去掉，新出现的动作类型也一样。
"""
from __future__ import annotations

from pathlib import Path
from typing import Iterator

import pikepdf

from retainpdf_base.io import replace_file

INTERNAL_ACTIONS = ("/GoTo", "/Named")
# 值是动作的键：注释和书签的 /A、旧网址注释的 /PA、打开文件时的 /OpenAction、接着做的 /Next
_ACTION_KEYS = ("/A", "/PA", "/OpenAction", "/Next")


def _leaves(value: object) -> bool:
    return isinstance(value, pikepdf.Dictionary) and value.get("/S") is not None and str(value.get("/S")) not in INTERNAL_ACTIONS


def _dictionaries(value: object, depth: int = 0) -> Iterator[pikepdf.Object]:
    """一个对象里直接写着的字典（引用的对象在 ``pdf.objects`` 里各走一遍，这里不跟过去，也就不会绕圈）。"""
    if depth > 50 or not isinstance(value, (pikepdf.Dictionary, pikepdf.Stream, pikepdf.Array)):
        return
    if isinstance(value, pikepdf.Array):
        children = list(value)
    else:
        yield value
        children = [value[key] for key in value.keys()]
    for child in children:
        if isinstance(child, pikepdf.Object) and not child.is_indirect:
            yield from _dictionaries(child, depth + 1)


def _strip(owner: pikepdf.Object) -> int:
    removed = 0
    for key in _ACTION_KEYS:
        value = owner.get(key)
        if _leaves(value):
            del owner[key]
            removed += 1
        elif key == "/Next" and isinstance(value, pikepdf.Array):
            kept = [action for action in value if not _leaves(action)]
            removed += len(value) - len(kept)
            owner[key] = pikepdf.Array(kept)
    # 鼠标移过、翻到这一页时自动做的
    triggers = owner.get("/AA")
    if isinstance(triggers, pikepdf.Dictionary):
        for name in [name for name in triggers.keys() if _leaves(triggers[name])]:
            del triggers[name]
            removed += 1
    return removed


def strip_external_links(source: Path, target: Path) -> int:
    """``source`` 去掉外链写到 ``target``（先写旁边的临时文件再换上去），返回去掉几处。"""
    target.parent.mkdir(parents=True, exist_ok=True)
    temporary = target.with_name(f".{target.name}.tmp")
    with pikepdf.open(source) as pdf:
        # pdf.objects 里没有尾部字典，根目录是单独的对象，在里面
        removed = sum(_strip(owner) for item in list(pdf.objects) for owner in list(_dictionaries(item)))
        names = pdf.Root.get("/Names")
        if isinstance(names, pikepdf.Dictionary) and "/JavaScript" in names:
            del names["/JavaScript"]  # 打开文件时跑的脚本
            removed += 1
        for page in pdf.pages:
            annotations = page.obj.get("/Annots")
            if isinstance(annotations, pikepdf.Array):
                # 去掉动作以后哪儿也不去的链接框也不留
                kept = []
                for item in annotations:
                    if (not isinstance(item, pikepdf.Dictionary) or item.get("/Subtype") != "/Link"
                            or "/A" in item or "/Dest" in item):
                        kept.append(item)
                    elif "/Contents" in item:
                        del item["/Contents"]  # Typst 把网址又写在说明里，标签结构还引用着这个对象
                if len(kept) != len(annotations):
                    page.obj["/Annots"] = pikepdf.Array(kept)
        pdf.save(temporary)
    replace_file(temporary, target)
    return removed


__all__ = ["strip_external_links"]
