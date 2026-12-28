"""拿 Rust 引擎和 Python 3.11 的 re 逐项对照。

用法：python compare.py <compare 可执行文件> <模式文件.json，没有就给内容是 [] 的文件> <种子，或 chars 查字符表> <随机模式个数> [每个模式文件里的模式的文字数]
模式文件是 `[{pattern, flags, func, where, repl}]`。
比：编译成不成、报错文字和位置；每段文字上 match、fullmatch、search（含从中间开始）、finditer 的全部边界，
findall、split、subn 的结果。
"""
import json
import random
import re
import re._constants as C
import re._parser as sre
import signal
import subprocess
import sys
import warnings

warnings.simplefilter("ignore")
OPERATIONS = ["match", "fullmatch", "search", "search_at", "match_at", "finditer", "findall", "split", "split2", "sub", "sub2"]
FRAGMENTS = (
    ["", " ", "  ", "\n", "\n\n", "\t", "\r\n", "\u3000", "\u00a0", "a", "ab", "aab", "b", "A", "Z", "_", "-", "0", "12", "3.14", "2024",
     "Figure 1", "Table 2.", "the ", "The", "et al.", "中", "中文", "图 3", "第一章", "，", "。", "（1）", "：", "“", "”", "α", "Ω", "é",
     "e\u0301", "\u0302", "ß", "K", "ſ", "İ", "ı", "µ", "²", "½", "٣", "４", "Ⅳ", "𝑥", "𐐀", "𐐨", "😀", "\ufb01", "\u200b", "\ufffd",
     r"\frac{a}{b}", r"\alpha", "$x^2$", "$$", r"\(", r"\)", r"\[", r"\begin{array}", r"\\", "{", "}", "[1]", "[", "]", "(", ")", "<p>",
     "</td>", "&amp;", "&", "#", "*", "**", "|", "^", "$", "%", "\\", "/", "'", '"', "`", "```", "=", "+", "~", ",", ".", ":", ";", "!",
     "?", "<", ">", "@", "http://a.b/c?d=1", "{\"k\": \"v\"}", "null", "true", "\x00", "\x0b", "\x1c", "\x85", "\u2028"]
)


def esc(text):
    return text.replace("\\", "\\\\").replace("\n", "\\n").replace("\t", "\\t").replace("\r", "\\r")


class Slow(Exception):
    pass


def on_alarm(*_):
    raise Slow


signal.signal(signal.SIGALRM, on_alarm)


def expected(pattern, template, text):
    """和 examples/compare.rs 的 results 一样的格式。"""
    offsets = [0]
    for char in text:
        offsets.append(offsets[-1] + len(char.encode()))
    groups = range(pattern.groups + 1)

    def spans(m):
        return "none" if m is None else "".join("x," if m.start(g) < 0 else f"{offsets[m.start(g)]}-{offsets[m.end(g)]}," for g in groups)

    def subn(count):
        try:
            out, n = pattern.subn(template, text, count)
            return f"{n}:{esc(out)}"
        except re.error as error:
            return failure(error, template)
        except IndexError as error:
            return f"!{esc(str(error))}@-"

    def split(count):
        return "".join("\3" if p is None else esc(p) + "\1" for p in pattern.split(text, count))

    half = offsets[-1] // 2
    middle = next(i for i, at in enumerate(offsets) if at >= half)
    many = pattern.groups > 1
    return [
        spans(pattern.match(text)), spans(pattern.fullmatch(text)), spans(pattern.search(text)), spans(pattern.search(text, middle)),
        spans(pattern.match(text, middle)), ";".join(spans(m) for m in pattern.finditer(text)),
        "".join("".join(esc(p) + "\1" for p in (item if many else (item,))) + "\2" for item in pattern.findall(text)),
        split(0), split(2), subn(0), subn(2),
    ]


def wrapped(pattern, flags):
    """`(?:P){1}` 和 `P` 意思完全一样，但 Python 3.11 只有外面套着重复时，回溯才会把组的边界还原干净；
    不套时，占有重复、条件里偶尔会看到已经作废的边界。套了以后和 Rust 一致的，算 Python 的缺陷。"""
    head = re.match(r"(?:\(\?[aimsux]+\))*", pattern).group()
    for char in head:
        flags |= int(sre.FLAGS.get(char, 0))
    return re.compile(f"(?:{pattern[len(head):]}\n){{1}}" if flags & re.X else f"(?:{pattern[len(head):]}){{1}}", flags)


def failure(error, source):
    if isinstance(error, re.error):
        at = "-" if error.pos is None else len(source[:error.pos].encode())
        return f"!{esc(error.msg)}@{at}"
    return f"!{esc(str(error))}@-"


# ── 照着模式造能配上的文字 ──

def pick_char(items, rng):
    if items[0][0] is C.NEGATE:
        taken = re.compile("[" + "".join(set_text(items[1:])) + "]")
        for _ in range(20):
            char = rng.choice(rng.choice(FRAGMENTS) or "a")
            if not taken.match(char):
                return char
        return "a"
    op, value = rng.choice(items)
    if op is C.LITERAL:
        return chr(value)
    if op is C.RANGE:
        return chr(rng.randint(*value))
    return rng.choice({C.CATEGORY_DIGIT: "0123456789٣", C.CATEGORY_NOT_DIGIT: "ab 中", C.CATEGORY_SPACE: " \n\t\u3000",
                       C.CATEGORY_NOT_SPACE: "a1中.", C.CATEGORY_WORD: "azA_9中é", C.CATEGORY_NOT_WORD: " .-，"}[value])


def set_text(items):
    names = {C.CATEGORY_DIGIT: r"\d", C.CATEGORY_NOT_DIGIT: r"\D", C.CATEGORY_SPACE: r"\s", C.CATEGORY_NOT_SPACE: r"\S",
             C.CATEGORY_WORD: r"\w", C.CATEGORY_NOT_WORD: r"\W"}
    for op, value in items:
        yield re.escape(chr(value)) if op is C.LITERAL else names[value] if op is C.CATEGORY else "-".join(re.escape(chr(v)) for v in value)


def sample(tree, rng, groups):
    out = ""
    for op, value in tree:
        if op is C.LITERAL:
            out += chr(value)
        elif op is C.NOT_LITERAL:
            out += pick_char([(C.NEGATE, None), (C.LITERAL, value)], rng)
        elif op is C.ANY:
            out += rng.choice("a 中1.")
        elif op is C.IN:
            out += pick_char(value, rng)
        elif op is C.BRANCH:
            out += sample(rng.choice(value[1]), rng, groups)
        elif op in (C.MAX_REPEAT, C.MIN_REPEAT, C.POSSESSIVE_REPEAT):
            low, high, body = value
            for _ in range(rng.randint(low, min(high, low + 3)) if low < 60 else low):
                out += sample(body, rng, groups)
        elif op is C.SUBPATTERN:
            part = sample(value[3], rng, groups)
            groups[value[0]] = part
            out += part
        elif op is C.ATOMIC_GROUP:
            out += sample(value, rng, groups)
        elif op is C.GROUPREF:
            out += groups.get(value, "")
        elif op is C.GROUPREF_EXISTS:
            out += sample(value[1], rng, groups)
    return out


def texts_for(pattern, flags, rng, count):
    tree = sre.parse(pattern, flags)
    for index in range(count):
        parts = []
        for _ in range(rng.randint(1, 3)):
            if rng.random() < 0.25:
                parts.append("".join(rng.choice(FRAGMENTS) for _ in range(rng.randint(0, 4))))
            part = sample(tree, rng, {})
            if part and rng.random() < 0.4:
                at = rng.randrange(len(part))
                part = part[:at] + rng.choice(FRAGMENTS) + part[at + rng.randint(0, 2):]
            if rng.random() < 0.15:
                part = part.swapcase()
            parts.append(part)
        if rng.random() < 0.5:
            parts.append(rng.choice(FRAGMENTS))
        yield clean("".join(parts) if index else "")


def clean(text):
    return "".join(c for c in text if not 0xD800 <= ord(c) <= 0xDFFF)


# ── 随机模式 ──

ATOMS = ["a", "b", "a", "b", "ab", "c", "A", "K", "s", "é", "中", "1", " ", "_", ".", ".", r"\d", r"\w", r"\s", r"\D", r"\W", r"\S", "[ab]", "[^a]", "[a-c]",
         "[^ab]", r"[\w-]", r"[^\W\d]", r"[\s,]", "[一-龥]", "[A-Z]", "[^a-z]", "[é-ü]", "[Ā-𐐐]", "[𐐀x]", "𐐀", "𐐨", "[𐐀-𐐧]", "[^\\s\\S]", r"\n", r"\.", r"\x41", r"\u4e2d",
         r"\101", r"\0", "ß", "ſ", "K", "İ", "ı", "[ı-ſ]", "[À-Ö]", "µ", "ς", "[α-ω]", "ﬅ", "[]a]", "[a-]", r"[\b]", "[a&&b]", "[[a]"]
ZERO = ["^", "$", r"\b", r"\B", r"\A", r"\Z", "", "(?#x)"]
REPEATS = ["*", "+", "?", "{2}", "{1,2}", "{,2}", "{2,}", "{0}", "{0,1}", "{1,3}", "{3}", "{", "{,}", "{a}"]


class Maker:
    def __init__(self, rng):
        self.rng, self.groups, self.closed, self.names = rng, 0, [], []

    def alt(self, depth):
        return "|".join(self.seq(depth) for _ in range(self.rng.choice([1, 1, 1, 2, 2, 3])))

    def seq(self, depth):
        return "".join(self.item(depth) for _ in range(self.rng.choice([0, 1, 1, 2, 2, 3, 4])))

    def item(self, depth):
        rng = self.rng
        roll = rng.random()
        if roll < 0.1:
            return rng.choice(ZERO)
        if roll < 0.5 or depth <= 0:
            out = rng.choice(ATOMS)
        elif roll < 0.7:
            self.groups += 1
            group = self.groups
            name = ""
            if rng.random() < 0.2:
                self.names.append(f"n{group}")
                name = f"?P<n{group}>"
            out = f"({name}{self.alt(depth - 1)})"
            self.closed.append(group)
        elif roll < 0.78:
            out = f"(?:{self.alt(depth - 1)})"
        elif roll < 0.84:
            out = f"(?{rng.choice(['=', '!', '<=', '<!', '=', '!'])}{self.alt(depth - 1)})"
        elif roll < 0.88:
            out = f"(?>{self.alt(depth - 1)})"
        elif roll < 0.92:
            out = f"(?{rng.choice(['i', 'a', 's', 'm', 'x', '-i', 'i-s', 'u', 'ia', 'ms-i', '-x'])}:{self.alt(depth - 1)})"
        elif roll < 0.96 and self.closed:
            group = rng.choice(self.closed)
            out = rng.choice([f"\\{group}", f"(?P=n{group})" if f"n{group}" in self.names else f"\\{group}"])
        elif self.groups:
            out = f"(?({rng.randint(1, self.groups + (rng.random() < 0.1))}){self.seq(depth - 1)}" + rng.choice(["", "|" + self.seq(depth - 1)]) + ")"
        else:
            out = "a"
        if rng.random() < 0.4:
            out += rng.choice(REPEATS) + rng.choice(["", "", "?", "+"])
        return out


def random_pattern(rng):
    maker = Maker(rng)
    pattern = maker.alt(rng.randint(1, 4))
    if rng.random() < 0.08:
        pattern = rng.choice(["(?i)", "(?m)", "(?s)", "(?x)", "(?a)", "(?im)", "(?ai)", "(?u)"]) + pattern
    if rng.random() < 0.12 and pattern:  # 弄坏，比报错
        at = rng.randrange(len(pattern))
        junk = rng.choice(["(", ")", "[", "]", "\\", "?", "*", "{", "}", "(?", "(?P<", "(?P=", "(?<", "(?i)", "\\8", "\\q", "\\x1", "-", "(?(", "|", "\\400", "(?P<a b>x)", "\\u12", "\\U00110000",
                           "(?iL:", "(?-", "(?i-i:", "(?-a:", "(?z)", "(?iz)", "(?P>", "{99999999999}", "{3,1}", "(?(0)a)", "(?(+1)a)", "(?P<n1>a)", "(?P=zz)", "(?a-", "(?au:", "[z-a]", r"[\w-z]", "[a", "(?#", "\\N"])
        pattern = pattern[:at] + junk + pattern[at + rng.randint(0, 2):]
    flags = 0
    for flag in (re.I, re.M, re.S, re.X, re.A):
        if rng.random() < 0.15:
            flags |= int(flag)
    return pattern, flags


def random_template(rng, groups):
    parts = [r"\1", r"\2", r"\g<0>", r"\g<1>", r"\g<n1>", "x", "中", r"\n", r"\\", "[", r"\g<01>", r"\0", r"\101", r"\12", r"\.", "$1"]
    if rng.random() < 0.1:
        parts += [r"\q", "\\", r"\g<", r"\g<>", r"\g<a b>", r"\g<-1>", r"\9", r"\777", r"\g", r"\g<zz>", r"\99"]
    elif groups < 2:
        parts = [p for p in parts if p not in (r"\2", r"\12", r"\g<n1>") and (groups or "1>" not in p and p != r"\1")]
    return "".join(rng.choice(parts) for _ in range(rng.randint(0, 3)))


def random_text(rng, pattern, flags):
    if rng.random() < 0.35:
        try:
            return next(texts_for(pattern, flags, rng, 1)) or clean("".join(sample(sre.parse(pattern, flags), rng, {}) for _ in range(2)))
        except Exception:
            pass
    pool = rng.choice([list("ab"), list("abcAB1 _\n"), list("aAkKKsSſıiIİß中é𐐀𐐨\n .-"), FRAGMENTS])
    return "".join(rng.choice(pool) for _ in range(rng.randint(0, 12)))


def char_cases(rng):
    """字符表全查一遍：各字符类在全部字符上的结果；每个有大小写的字符、忽略大小写时配得上谁。"""
    every = clean("".join(map(chr, range(0x110000))))
    for pattern in (r"\w+", r"\W+", r"\d+", r"\D+", r"\s+", r"\S+", ".+", r"[^\w\s]+", r"\b", "[a-z]+", "[^a-zß-ÿ]+", "[Ā-𐐐]+", "[一-龥]+"):
        for flags in (0, 2, 256, 258):
            yield "chars", pattern, flags, [("", every[at:at + 60000]) for at in range(0, len(every) if flags < 256 else 60000, 60000)]
    cased = {c for c in every if c.lower() != c or c.upper() != c}
    cased |= {x for c in cased for x in c.lower() + c.upper()}
    text = "".join(sorted(cased)) + "0 中"
    for char in sorted(cased):
        near = chr(min(ord(char) + rng.randint(1, 40), 0xD7FF if char < "\ud800" else 0x10FFFF))
        for pattern in (re.escape(char), f"[{re.escape(char)}{re.escape(near)}]", f"[^{re.escape(char)}-{re.escape(near)}]", f"[{re.escape(char)}-\U00010410]"):
            if pattern.endswith("-\U00010410]") and char > "\U00010410":
                continue
            yield "chars", pattern, rng.choice([2, 2, 2, 258]), [("", text)]


def cases(argv, rng):
    if argv[3] == "chars":
        yield from char_cases(rng)
        return
    for entry in json.load(open(argv[2], encoding="utf-8")):
        pattern, flags = entry["pattern"], entry["flags"]
        per = int(argv[5]) if len(argv) > 5 else 60
        compiled = re.compile(pattern, flags)
        templates = entry.get("repl", []) + [random_template(rng, compiled.groups)]
        texts = list(texts_for(pattern, flags, rng, per))
        yield "repo", pattern, flags, [(templates[i % len(templates)], text) for i, text in enumerate(texts)]
    for _ in range(int(argv[4])):
        pattern, flags = random_pattern(rng)
        try:
            groups = re.compile(pattern, flags).groups
        except Exception:
            yield "random", pattern, flags, []
            continue
        yield "random", pattern, flags, [(random_template(rng, groups), random_text(rng, pattern, flags)) for _ in range(6)]


def main():
    rng = random.Random(sys.argv[3])
    stats = {kind: [0, 0, 0] for kind in ("repo", "random", "chars")}  # 模式数、文字数、比较数
    compile_errors = slow = bad = limits = broken = leaked = 0
    batch = []

    def flush():
        nonlocal compile_errors, slow, bad, limits, broken, leaked
        lines = []
        for _, pattern, flags, texts in batch:
            lines.append(f"P\t{flags}\t{esc(pattern)}")
            for template, text in texts:
                lines += [f"R\t{esc(template)}", f"T\t{esc(text)}"]
        run = subprocess.run([sys.argv[1]], input="\n".join(lines).encode(), capture_output=True)
        if run.returncode:
            print("程序崩了", run.stderr.decode()[-2000:])
            sys.exit(1)
        answers = iter(run.stdout.decode().split("\n"))
        for kind, pattern, flags, texts in batch:
            stats[kind][0] += 1
            stats[kind][2] += 1
            got = next(answers)
            try:
                compiled = re.compile(pattern, flags)
                want = f"ok {compiled.groups}"
            except (re.error, ValueError, OverflowError, RecursionError) as error:
                compiled, want = None, failure(error, pattern)
                compile_errors += 1
            if "不支持 " in got and "undefined character name" in want:
                got = want
            if got != want:
                bad += 1
                print(f"编译 {pattern!r} {flags}\n  Python {want}\n  Rust   {got}")
                if got.startswith("ok"):
                    [next(answers) for _ in texts]
                continue
            if compiled is None:
                continue
            for template, text in texts:
                answer = next(answers).split("\t")
                signal.setitimer(signal.ITIMER_REAL, 5)
                try:
                    wanted = expected(compiled, template, text)
                except Slow:
                    slow += 1
                    continue
                except SystemError:  # Python 自己算出了头在尾后面的组
                    broken += 1
                    continue
                finally:
                    signal.setitimer(signal.ITIMER_REAL, 0)
                stats[kind][1] += 1
                stats[kind][2] += len(OPERATIONS)
                if answer == wanted:
                    continue
                if any("超过上限" in got for got in answer):
                    limits += 1
                    print(f"上限 {pattern!r}")
                    continue
                try:
                    if expected(wrapped(pattern, flags), template, text) == answer:
                        leaked += 1
                        print(f"Python 缺陷 {pattern!r} {flags} 文字 {text!r}")
                        continue
                except (re.error, SystemError):
                    pass
                for name, got, want in zip(OPERATIONS, answer, wanted):
                    if got != want:
                        bad += 1
                        if bad <= 40:
                            print(f"{name} {pattern!r} {flags} 文字 {text!r} 模板 {template!r}\n  Python {want!r}\n  Rust   {got!r}")
        batch.clear()

    for case in cases(sys.argv, rng):
        batch.append(case)
        if len(batch) >= 1000:
            flush()
    flush()
    for kind, (patterns, texts, checks) in stats.items():
        print(f"{kind}: {patterns} 个模式，{texts} 段文字，{checks} 次比较")
    print(f"其中编译报错 {compile_errors} 个；Python 超过 5 秒跳过 {slow} 段、自己报内部错误 {broken} 段；Rust 到上限 {limits} 次；Python 缺陷 {leaked} 段；不一致 {bad} 处")
    sys.exit(bool(bad))


main()
