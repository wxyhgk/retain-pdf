"""守住「测试产物不落进仓库」这套隔离本身。

conftest 里那个会话级守卫盯的是结果——仓库 data/ 有没有被写脏。这个文件盯的是机制：每个用例
拿到自己的 OUTPUT_DIR，不然先跑的用例写下的缓存会让后跑的用例跳过那一步（#110 本机绿、CI 红的机制）。
"""
from __future__ import annotations

from pathlib import Path

from retainpdf_base import paths


def test_each_test_gets_its_own_output_root() -> None:
    """OUTPUT_DIR 必须已经被 conftest 指离仓库。

    两个用例拿到不同目录这件事由 _seen_output_roots 跨用例断言。
    """
    repo_data = paths.ROOT_DIR / "data"
    assert paths.OUTPUT_DIR != repo_data
    assert repo_data not in paths.OUTPUT_DIR.parents
    _seen_output_roots.append(paths.OUTPUT_DIR)


_seen_output_roots: list[Path] = []


def test_output_root_is_not_shared_between_tests() -> None:
    _seen_output_roots.append(paths.OUTPUT_DIR)
    assert len(_seen_output_roots) >= 2, "依赖上一条用例先跑"
    assert len(set(_seen_output_roots)) == len(_seen_output_roots), (
        f"多个用例共享了同一个 OUTPUT_ROOT，逐用例隔离已失效：{_seen_output_roots}"
    )
