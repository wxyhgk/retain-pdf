"""从 Python 3.11 的字符数据（Unicode 14）生成 src/unicode_tables.rs。

用法：<Python 3.11> tools/gen_unicode.py > src/unicode_tables.rs
全部是变长整数：每字节低 7 位是数据，最高位表示后面还有。
"""
import sys
import unicodedata

LIMIT = 0x110000
assert unicodedata.unidata_version == "14.0.0", unicodedata.unidata_version


def varint(value, out):
    while value > 127:
        out.append(value & 127 | 128)
        value >>= 7
    out.append(value)


def zigzag(value, out):
    varint(value << 1 if value >= 0 else (-value << 1) - 1, out)


def alpha():
    """成员资格翻转的位置，逐个写和上一个的差。"""
    out, last, state = bytearray(), 0, False
    for code in range(LIMIT):
        if chr(code).isalpha() != state:
            state = not state
            varint(code - last, out)
            last = code
    return out


def combining():
    """组合类不是 0 的字符：离上一段末尾的距离、个数、组合类。"""
    runs = []
    for code in range(LIMIT):
        kind = unicodedata.combining(chr(code))
        if kind:
            if runs and runs[-1][1] == code - 1 and runs[-1][2] == kind:
                runs[-1][1] = code
            else:
                runs.append([code, code, kind])
    out, end = bytearray(), 0
    for first, last, kind in runs:
        for value in (first - end, last - first + 1, kind):
            varint(value, out)
        end = last
    return out


def decompositions():
    """分解（只写一层，谚文按公式算不写）。每个：离上一个的距离，`长度 << 2 | 能不能合回去 << 1 | 是不是兼容分解`，
    再逐个写和上一条同一位置的差（上一条没有这一位的，和自己前一个字比）。"""
    out, end, before = bytearray(), 0, []
    for code in range(LIMIT):
        text = unicodedata.decomposition(chr(code))
        if not text:
            continue
        compat = text.startswith("<")
        parts = [int(part, 16) for part in text.split() if not part.startswith("<")]
        composes = not compat and len(parts) == 2 and unicodedata.normalize("NFC", "".join(map(chr, parts))) == chr(code)
        varint(code - end, out)
        varint(len(parts) << 2 | composes << 1 | compat, out)
        for index, part in enumerate(parts):
            old = before[index] if index < len(before) else (parts[index - 1] if index else 0)
            zigzag(part - old, out)
        end, before = code, parts
    return out


def casefold():
    """`casefold()` 和 `lower()` 不一样的字：离上一个的距离，变成几个字，再逐个写和原字的差。"""
    out, end = bytearray(), 0
    for code in range(LIMIT):
        folded = chr(code).casefold()
        if folded != chr(code).lower():
            varint(code - end, out)
            varint(len(folded), out)
            for char in folded:
                zigzag(ord(char) - code, out)
            end = code
    return out


TABLES = [
    ("ALPHA", "`str.isalpha()`：成员资格翻转的位置。", alpha()),
    ("COMBINING", "组合类：每段是（离上一段末尾多远，几个，哪一类）。", combining()),
    ("DECOMPOSITION", "分解映射，写法见 tools/gen_unicode.py。", decompositions()),
    ("CASEFOLD", "`str.casefold()` 和 `str.lower()` 不一样的字，写法见 tools/gen_unicode.py。", casefold()),
]
print("//! 由 tools/gen_unicode.py 生成，不要手改。Unicode 14（Python 3.11），共 %d 字节。" % sum(len(t[2]) for t in TABLES))
for name, note, data in TABLES:
    print(f"\n/// {note}\npub(super) static {name}: [u8; {len(data)}] = [")
    line = "   "
    for byte in data:
        if len(line) + len(str(byte)) + 2 > 120:
            print(line)
            line = "   "
        line += f" {byte},"
    print(line + "\n];")
print({t[0]: len(t[2]) for t in TABLES}, file=sys.stderr)
