"""找出后端 Python 包里实际用到的正则（测试除外），写成 JSON：[{pattern, flags, func, where, repl}]。

用法：python extract_patterns.py <backend 目录> <输出.json>
模式串能静态算出来的（常量、拼接、f-string、模块里的常量、join、循环遍历的常量表）都算；拼进来的运行时文字用 `x1` 代替
（条目标 sample）；整个模式都是运行时给的，在 stderr 列出来。
"""
import ast
import json
import re
import sys
from pathlib import Path

PACKAGES = [
    "pipeline/retainpdf_pipeline", "translation", "translation-classic", "translation-agent", "ask-agent",
    "toc-agent", "table-agent", "layout-agent", "base", "math",
]
FUNCS = {"compile", "match", "fullmatch", "search", "sub", "subn", "split", "findall", "finditer"}
SAFE = {"join": str.join, "format": str.format, "replace": str.replace, "strip": str.strip, "lower": str.lower,
        "upper": str.upper}


class Unknown(Exception):
    pass


SAMPLE = {"on": False, "used": False}


def value(node, env):
    """静态求值；SAMPLE 打开时，拼接和 f-string 里算不出来的部分用 x1 代替。"""
    try:
        return evaluate(node, env)
    except Exception:
        if not SAMPLE["on"] or isinstance(node, (ast.BinOp, ast.JoinedStr)):
            raise
        SAMPLE["used"] = True
        return "x1"


def evaluate(node, env):
    if isinstance(node, ast.Constant):
        return node.value
    if isinstance(node, ast.Name) and node.id in env:
        found = env[node.id]
        return value(found, {k: v for k, v in env.items() if k != node.id}) if isinstance(found, ast.AST) else found
    if isinstance(node, ast.Attribute):
        if isinstance(node.value, ast.Name) and node.value.id in ("re", "_re") and hasattr(re, node.attr):
            return getattr(re, node.attr)
        if ast.unparse(node.value) == "__import__('re')":
            return getattr(re, node.attr)
        if node.attr == "pattern":
            return value(node.value, env)
    if isinstance(node, ast.BinOp):
        left, right = value(node.left, env), value(node.right, env)
        if isinstance(node.op, ast.Add):
            return left + right
        if isinstance(node.op, ast.BitOr):
            return left | right
        if isinstance(node.op, ast.Mod):
            return left % right
        if isinstance(node.op, ast.Sub):
            return left - right
        if isinstance(node.op, ast.Mult):
            return left * right
    if isinstance(node, ast.JoinedStr):
        return "".join(str(value(v.value if isinstance(v, ast.FormattedValue) else v, env)) for v in node.values)
    if isinstance(node, (ast.Tuple, ast.List, ast.Set)):
        out = []
        for item in node.elts:
            out.extend(value(item.value, env) if isinstance(item, ast.Starred) else [value(item, env)])
        return out
    if isinstance(node, ast.Dict):
        return {value(k, env): value(v, env) for k, v in zip(node.keys, node.values)}
    if isinstance(node, (ast.GeneratorExp, ast.ListComp)) and len(node.generators) == 1:
        gen = node.generators[0]
        if not gen.ifs:
            return [value(node.elt, {**env, **bind(gen.target, x)}) for x in evaluate(gen.iter, env)]
    if isinstance(node, ast.Call):
        args = [value(a, env) for a in node.args]
        name = node.func.id if isinstance(node.func, ast.Name) else getattr(node.func, "attr", "")
        if name in ("sorted", "tuple", "list", "set", "frozenset", "str", "len", "chr", "ord"):
            kwargs = {k.arg: value(k.value, env) if not (isinstance(k.value, ast.Name) and k.value.id == "len") else len
                      for k in node.keywords}
            return getattr(__import__("builtins"), name)(*args, **kwargs)
        if name == "escape":
            return re.escape(*args)
        if name == "compile" and args:
            return args[0]
        if name in ("items", "values", "keys"):
            return list(getattr(evaluate(node.func.value, env), name)())
        if isinstance(node.func, ast.Attribute) and name in SAFE:
            return SAFE[name](value(node.func.value, env), *args)
    raise Unknown(ast.unparse(node))


def bind(target, item):
    if isinstance(target, ast.Name):
        return {target.id: item}
    if isinstance(target, (ast.Tuple, ast.List)):
        out = {}
        for part, sub in zip(target.elts, item):
            out.update(bind(part, sub))
        return out
    return {}


def candidates(node, env, loops):
    """一个模式参数可能取的所有值，先精确算，再展开循环变量，最后用 x1 代替运行时文字。"""
    SAMPLE.update(on=False, used=False)
    try:
        return [value(node, env)], False
    except Exception:
        pass
    names = {n.id for n in ast.walk(node) if isinstance(n, ast.Name)}
    out = []
    for target, source in loops:
        if names & {n.id for n in ast.walk(target) if isinstance(n, ast.Name)}:
            try:
                out.extend(value(node, {**env, **bind(target, item)}) for item in value(source, env))
            except Exception:
                continue
    if out:
        return out, False
    SAMPLE.update(on=True, used=False)
    try:
        return [evaluate(node, env)], True
    finally:
        SAMPLE["on"] = False


def main():
    root, out = Path(sys.argv[1]), Path(sys.argv[2])
    files = [p for pkg in PACKAGES for p in sorted((root / pkg).rglob("*.py"))
             if not any(part in ("tests", "test") or part.startswith(("test_", ".")) for part in p.relative_to(root).parts)]
    trees = {}
    shared, clash = {}, set()
    for path in files:
        tree = trees[path] = ast.parse(path.read_text("utf-8"))
        for node in tree.body:
            targets = node.targets if isinstance(node, ast.Assign) else [node.target] if isinstance(node, ast.AnnAssign) else []
            for target in targets:
                if isinstance(target, ast.Name) and node.value is not None:
                    if target.id in shared and ast.dump(shared[target.id]) != ast.dump(node.value):
                        clash.add(target.id)
                    shared[target.id] = node.value
    for name in clash:
        shared.pop(name, None)
    found, unknown, used = {}, [], {}
    for path, tree in trees.items():
        aliases, direct = {"re"}, {}
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                aliases |= {a.asname or a.name for a in node.names if a.name == "re"}
            elif isinstance(node, ast.ImportFrom) and node.module == "re":
                direct.update({a.asname or a.name: a.name for a in node.names})
        env, compiled = dict(shared), {}
        for node in ast.walk(tree):
            if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
                if node in tree.body or node.targets[0].id not in env:
                    env[node.targets[0].id] = node.value
        loops = [(n.target, n.iter) for n in ast.walk(tree) if isinstance(n, (ast.For, ast.comprehension))]
        for node in ast.walk(tree):
            if not isinstance(node, ast.Call):
                continue
            func = node.func
            is_re = isinstance(func, ast.Attribute) and isinstance(func.value, ast.Name) and func.value.id in aliases
            name = func.attr if isinstance(func, ast.Attribute) else direct.get(getattr(func, "id", ""), "")
            if isinstance(func, ast.Attribute) and name in ("lastindex", "lastgroup", "scanner"):
                used[name] = used.get(name, 0) + 1
            if not (is_re or isinstance(func, ast.Name) and func.id in direct) or name not in FUNCS or not node.args:
                # 已编译模式的 sub：把替换模板记下来
                if isinstance(func, ast.Attribute) and name in ("sub", "subn") and node.args:
                    try:
                        repl = value(node.args[0], env)
                        pattern = value(func.value, env)
                        if isinstance(repl, str) and isinstance(pattern, str):
                            found.setdefault(("repl", pattern, repl), {"pattern": pattern, "repl": repl})
                    except Exception:
                        pass
                continue
            where = f"{path.relative_to(root)}:{node.lineno}"
            position = {"sub": 4, "subn": 4, "split": 3}.get(name, 1 if name == "compile" else 2)
            flag_node = next((k.value for k in node.keywords if k.arg == "flags"),
                             node.args[position] if len(node.args) > position else None)
            try:
                flags = int(value(flag_node, env)) if flag_node is not None else 0
            except Exception:
                flags = int(re.IGNORECASE)  # 运行时决定的，按更难的那种测
            try:
                patterns, sample = candidates(node.args[0], env, loops)
                patterns = [p for p in patterns if isinstance(p, str)]
                if not patterns:
                    raise Unknown("不是 str")
            except Exception as error:
                unknown.append(f"{where}: {ast.unparse(node.args[0])[:150]}  ({type(error).__name__}: {error})"[:300])
                continue
            for pattern in patterns:
                entry = found.setdefault((pattern, flags), {"pattern": pattern, "flags": flags, "func": [], "where": []})
                entry["func"].append(name)
                entry["where"].append(where)
                if sample:
                    entry["sample"] = True
            if name in ("sub", "subn") and len(node.args) > 1:
                try:
                    repl = value(node.args[1], env)
                    if isinstance(repl, str):
                        entry.setdefault("repl", []).append(repl)
                except Exception:
                    pass
    repls = [v for k, v in found.items() if k[0] == "repl"]
    entries = [v for k, v in found.items() if k[0] != "repl"]
    for item in repls:
        for entry in entries:
            if entry["pattern"] == item["pattern"]:
                entry.setdefault("repl", []).append(item["repl"])
    out.write_text(json.dumps(entries, ensure_ascii=False, indent=1), "utf-8")
    print(f"{len(files)} 个文件，{len(entries)} 个不同的（模式，标志），{len(unknown)} 处算不出来", used, file=sys.stderr)
    print("\n".join(unknown), file=sys.stderr)


main()
