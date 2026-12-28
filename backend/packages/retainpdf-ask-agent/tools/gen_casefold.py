"""生成 `assets/casefold.txt`：`str.casefold` 和逐字小写不一样的字，每一项是「字」接「折成什么」。切罗基文成片，写在代码里。"""
from pathlib import Path

items = []
for code in range(0x80, 0x110000):
    if 0xD800 <= code < 0xE000 or 0x13A0 <= code <= 0x13FD or 0xAB70 <= code <= 0xABBF:
        continue
    char = chr(code)
    if char.casefold() != char.lower():
        items.append(char + char.casefold())
(Path(__file__).parents[1] / "assets/casefold.txt").write_text(" ".join(items) + "\n", encoding="utf-8")
