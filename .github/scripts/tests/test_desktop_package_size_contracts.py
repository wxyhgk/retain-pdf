from __future__ import annotations

import json
from pathlib import Path


SCRIPTS_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = SCRIPTS_ROOT.parents[1]


def _text(relative: str) -> str:
    return (REPO_ROOT / relative).read_text(encoding="utf-8")


def test_desktop_package_does_not_duplicate_backend_fonts() -> None:
    package = json.loads(_text("frontend/desktop/package.json"))

    assert "assets/**/*" in package["build"]["files"]
    assert "!assets/fonts/**/*" in package["build"]["files"]


def test_desktop_package_keeps_only_supported_electron_locales() -> None:
    package = json.loads(_text("frontend/desktop/package.json"))
    build = package["build"]

    assert build["mac"]["electronLanguages"] == ["en", "zh_CN", "zh_TW"]
    assert build["win"]["electronLanguages"] == ["en-US", "zh-CN", "zh-TW"]
    assert build["linux"]["electronLanguages"] == ["en-US", "zh-CN", "zh-TW"]


def test_prepare_app_excludes_development_frontend_payloads() -> None:
    prepare = _text("frontend/desktop/scripts/prepare-app.mjs")

    assert "desktopFrontendRuntimeEntries" in prepare
    for entry in [
        '"index.html"',
        '"detail.html"',
        '"reader.html"',
        '"dist"',
        '"src"',
        '"decor"',
        '"vendor"',
    ]:
        assert entry in prepare
    assert 'parts[1] === "assets"' in prepare


def test_prepare_app_never_copies_python() -> None:
    prepare = _text("frontend/desktop/scripts/prepare-app.mjs")

    assert "pythonBundled: false" in prepare
    for gone in ("retainpdf_pipeline", "bundledPython", "canonicalPipelineEntries"):
        assert gone not in prepare


def test_mac_dmg_uses_lzfse_compression() -> None:
    """dmg 默认 UDZO（zlib）生成要 108s；ULFO（lzfse）生成快得多、体积相近，
    要求 macOS 10.11+，而 Electron 44 本身最低就要 macOS 12。"""
    package = json.loads(_text("frontend/desktop/package.json"))

    assert package["build"]["dmg"]["format"] == "ULFO"
