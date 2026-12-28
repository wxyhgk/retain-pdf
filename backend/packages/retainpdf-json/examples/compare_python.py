"""和 Python 的 json 逐字节对照：python3 -I compare_python.py <pyjson 程序> <次数> [JSON 文件或目录……]

次数 1000000 左右：浮点数各跑这么多，随机文档、坏输入跑它的十分之一。只报数目和出错的位置，不打印文件内容。
"""

import json
import random
import re
import struct
import subprocess
import sys
from pathlib import Path

PROGRAM, COUNT, PATHS = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
rng = random.Random(20261228)
SURROGATE = re.compile("[\ud800-\udfff]")


def run(mode, data):
    return subprocess.run([PROGRAM, mode], input=data, stdout=subprocess.PIPE, check=True).stdout


def kwargs(bits):
    options = {"ensure_ascii": bool(bits & 1), "sort_keys": bool(bits & 4)}
    if bits & 2:
        options["separators"] = (",", ":")
    if bits >> 3:
        options["indent"] = (bits >> 3) - 1
    return options


def expected(data, bits):
    """（成败，字节）。落单的代理在 ensure_ascii=False 时约定写成 \\udxxx。"""
    try:
        value = json.loads(data.decode("utf-8"))
    except json.JSONDecodeError as error:
        return 0, str(error).encode()
    except UnicodeDecodeError as error:
        before = data[: error.start].decode()
        return 0, str(json.JSONDecodeError("Invalid UTF-8", before, len(before))).encode()
    except (RecursionError, ValueError) as error:
        return 0, type(error).__name__.encode()
    text = json.dumps(value, **kwargs(bits))
    return 1, SURROGATE.sub(lambda m: f"\\u{ord(m[0]):04x}", text).encode()


def compare_docs(name, docs):
    packed = b"".join(struct.pack("<BI", bits, len(data)) + data for bits, data in docs)
    out, pos = run("docs", packed), 0
    accepted = differ = messages = 0
    for number, (bits, data) in enumerate(docs):
        ok, size = struct.unpack_from("<BI", out, pos)
        got = out[pos + 5 : pos + 5 + size]
        pos += 5 + size
        want_ok, want = expected(data, bits)
        accepted += want_ok
        if ok != want_ok or (ok and got != want):
            differ += 1
            if differ <= 5:
                print(f"  不一致：{name} 第 {number} 条，风格 {bits}，Python {want_ok}，Rust {ok}", "" if PATHS else (data[:80], want[:80], got[:80]))
        elif not ok and got != want:
            messages += 1
            if messages <= 5 and not PATHS:
                print("  报错说法不同：", ascii(data[:60]), want, got)
    print(f"{name}：{len(docs)} 条，Python 收 {accepted}，不一致 {differ}，只是报错说法不同 {messages}", flush=True)
    return differ


def random_floats(count):
    power = lambda: 2.0 ** rng.randint(-1074, 1023)
    kinds = [
        lambda: struct.unpack("<d", rng.randbytes(8))[0],
        lambda: round(rng.uniform(-2000, 2000), rng.randint(0, 6)),
        lambda: rng.uniform(-2000, 2000),
        lambda: rng.uniform(0, 1) * 10.0 ** rng.randint(-8, 20),
        lambda: float(rng.randint(-(10**17), 10**17)),
        lambda: float(rng.randint(1, 10**5) * 10 ** rng.randint(10, 30)),
        lambda: rng.randint(0, 10**7) / 10 ** rng.randint(0, 12),
        lambda: struct.unpack("<d", struct.pack("<q", struct.unpack("<q", struct.pack("<d", power()))[0] + rng.randint(-2, 2) & (1 << 63) - 1))[0],
        lambda: struct.unpack("<f", rng.randbytes(4))[0],
        lambda: rng.randint(1, 2 ** rng.randint(1, 53)) / 2 ** rng.randint(1, 60),  # 容易正好落在两个写法中间
    ]
    return [rng.choice(kinds)() for _ in range(count)]


def compare_floats():
    values = [2.0**n for n in range(-1074, 1024)] + random_floats(COUNT)
    lines = run("floats", struct.pack(f"<{len(values)}d", *values)).decode().split("\n")
    differ = [v for v, line in zip(values, lines, strict=False) if json.dumps(v) != line]
    print(f"写浮点数：{len(values)} 个，不一致 {len(differ)}", [v.hex() for v in differ[:5]], flush=True)
    return len(differ)


def random_number():
    digits = lambda n: "".join(rng.choices("0123456789", k=n))
    kind = rng.randrange(4)
    if kind == 0:
        text = str(rng.randint(0, 10 ** rng.randint(1, 20))) + "." + digits(rng.randint(1, 25))
    elif kind == 1:
        text = str(rng.randint(0, 10 ** rng.randint(1, 20))) + rng.choice(["e", "E", "e+", "e-", ".0e", "." + digits(9) + "e-"]) + str(rng.randint(0, 330))
    elif kind == 2:
        # 两个相邻浮点数的正中间，以及比它多一点点：最难舍入。
        mantissa, shift = rng.randint(2**52, 2**53 - 1) * 2 + 1, rng.randint(1, 60)
        whole, rest = divmod(mantissa, 1 << shift)
        text = f"{whole}." + str(rest * 10**shift >> shift).zfill(shift) + rng.choice(["", "0", "1", "0" * 30 + "1"])
    else:
        text = repr(rng.uniform(-3000, 3000))
    return text if text[0] == "-" or rng.random() < 0.5 else "-" + text


def compare_numbers():
    texts = [random_number() for _ in range(COUNT)]
    out = run("numbers", "\n".join(texts).encode())
    want = struct.pack(f"<{len(texts)}d", *map(float, map(json.loads, texts)))
    differ = sum(out[i : i + 8] != want[i : i + 8] for i in range(0, len(want), 8))
    print(f"读数字：{len(texts)} 个，不一致 {differ}", flush=True)
    return differ + (len(out) != len(want))


CHARS = ['"', "\\", "/", "\n", "\t", "\x00", "\x1f", "\x7f", "\x80", "é", "中", "\u2028", "\ufeff", "\uffff", "😀", "\U000fffff",
         "\U0010f7ff", "\U0010f800", "\U0010fc01", "\U0010ffff", "\ud800", "\udbfe", "\udc00", "\udfff", "a", "Z", " ", "0"]  # fmt: skip


def random_text():
    if rng.random() < 0.5:
        return "".join(rng.choices("abcdefgh_ xyz中文字", k=rng.randint(0, 30)))
    return "".join(rng.choices(CHARS, k=rng.randint(0, 20)))


def random_value(depth=0):
    kind = rng.randrange(10 if depth < 5 else 7)
    if kind < 7:
        return [None, True, rng.randint(-(10**6), 10**6), rng.randint(-(2**70), 2**70), random_floats(1)[0], random_text(), False][kind]
    count = rng.randint(0, 6) if rng.random() < 0.97 else rng.randint(30, 80)
    if kind == 7:
        return [random_value(depth + 1) for _ in range(count)]
    return {random_text() if rng.random() < 0.5 else f"k{rng.randrange(60)}": random_value(depth + 1) for _ in range(count)}


def random_document():
    # 相邻的高低代理原样写成 UTF-8 会合成一个字符，和 Python 内存里不同，所以落单的都写成转义。
    text = json.dumps(random_value(), ensure_ascii=rng.random() < 0.5, indent=rng.choice([None, None, 0, 1, 3]))
    text = SURROGATE.sub(lambda m: f"\\u{ord(m[0]):04X}", text)
    if rng.random() < 0.3:  # 造重复的键
        text = re.sub(r'"k\d+":', lambda m: f'"k{rng.randrange(8)}" :', text)
    return text.encode()


PIECES = [b"[", b"]", b"{", b"}", b",", b":", b'"', b"\\", b"\\u", b"d83d", b"\\ud83d\\ude00", b"\\uD800", b"00", b"1", b"-", b".", b"e", b"+",
          b"null", b"true", b"NaN", b"Infinity", b"-Infinity", b"nul", b" ", b"\n", b"\r", b"\t", b"\x0b", b"\x0c", b"\xc2\xa0", b"\xe4\xb8\xad",
          b"\xef\xbb\xbf", b"\xff", b"\x00", b'"a"', b'"a":', b"0", b"/", b"'", b"\xf4\x8f\xa0\x80", b"\xf0\x9f\x98\x80", b"\xe2\x80\xa8", b"\xd9\xa1"]  # fmt: skip


def malformed():
    if rng.random() < 0.4:
        return b"".join(rng.choices(PIECES, k=rng.randint(0, 8)))
    data = bytearray(random_document())
    for _ in range(rng.randint(1, 3)):
        at = rng.randint(0, len(data))
        data[at : at + rng.choice([0, 0, 1, 2, 5])] = rng.choice(PIECES) if rng.random() < 0.8 else b""
    return bytes(data[: rng.randint(0, len(data))] if rng.random() < 0.2 else data)


def compare_files():
    files = [f for p in map(Path, PATHS) for f in ([p] if p.is_file() else sorted(p.rglob("*.json"))) if f.stat().st_size < 1 << 31]
    differ, batch, size = 0, [], 0
    for number, file in enumerate(files):
        data = file.read_bytes()
        size += len(data)
        # 每个文件都用项目里最常用的写法之一，另加一种随机写法。
        batch += [(rng.choice([0, 1, 24]), data), (rng.randrange(8) | rng.randrange(5) << 3, data)]
        if size > 50_000_000 or number == len(files) - 1:
            differ += compare_docs(f"文件（到第 {number + 1} 个，{size / 1e6:.0f} MB）", batch)
            batch, size = [], 0
    return differ


if PATHS:
    bad = compare_files()
else:
    style = lambda: rng.randrange(8) | rng.randrange(6) << 3
    bad = compare_floats() + compare_numbers()
    bad += compare_docs("随机文档", [(style(), random_document()) for _ in range(COUNT // 10)])
    bad += compare_docs("坏输入", [(style(), malformed()) for _ in range(COUNT // 10)])
sys.exit(bool(bad))
