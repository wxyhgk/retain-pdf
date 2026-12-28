"""从 Python 自带的 HTML5 字符引用表生成 src/tables/entities.txt。

用法：<Python 3.11> tools/gen_entities.py > src/tables/entities.txt
一行一个：名字、空格、换成的字（十六进制码位，两个字的用逗号隔开）。名字带不带分号照原表，`amp` 和 `amp;` 是两行。
"""
from html.entities import html5

for name, text in sorted(html5.items()):
    print(name, ",".join(f"{ord(char):x}" for char in text))
