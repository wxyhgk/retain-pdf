"""桌面端构建步骤（build-desktop-packages.yml）里与耗时相关的约束。"""
from pathlib import Path
import re


WORKFLOWS = Path(__file__).resolve().parents[2] / "workflows"


def _job(name: str) -> str:
    source = (WORKFLOWS / "build-desktop-packages.yml").read_text(encoding="utf-8")
    match = re.search(rf"^  {re.escape(name)}:\n(.*?)(?=^  [\w-]+:|\Z)", source, re.M | re.S)
    assert match is not None, f"missing {name}"
    return match.group(1)


def test_desktop_packages_never_assemble_or_ship_python():
    """后端不用 Python 了（2026-12-29）：三个平台都不再往安装包里装 Python，打完由校验脚本确认里面没有。"""
    for name in ("build-windows-release", "build-linux-release", "build-macos-release"):
        job = _job(name)
        assert "bundled Python" not in job, name
        assert "runtime/windows/python" not in job and "runtime/linux/python" not in job and "runtime/mac/python" not in job, name
        assert "requirements-desktop" not in job, name
        assert "validate_desktop_bundle.py" in job, name
    assert "brew install" not in _job("build-macos-release")


def _bundle(tmp_path, **manifest):
    root = tmp_path / "backend"
    (root / "bin").mkdir(parents=True)
    return root, {"pythonBundled": False, **manifest}


def test_bundle_validator_rejects_any_python(tmp_path):
    import pytest

    from validate_desktop_bundle import validate_no_python

    root, payload = _bundle(tmp_path)
    validate_no_python(root, payload)
    with pytest.raises(RuntimeError):
        validate_no_python(root, {**payload, "pythonBundled": True})
    with pytest.raises(RuntimeError):
        validate_no_python(root, {})
    (root / "bin/tool.py").write_text("", encoding="utf-8")
    with pytest.raises(RuntimeError):
        validate_no_python(root, payload)
    (root / "bin/tool.py").unlink()
    (root / "python").mkdir()
    with pytest.raises(RuntimeError):
        validate_no_python(root, payload)


def test_each_desktop_build_smokes_frontend_bundle_once_before_manifest_validation():
    for name in ("build-windows-release", "build-linux-release", "build-macos-release"):
        build = _job(name)
        assert build.count("run smoke:frontend-bundle") == 1, name
        assert build.index("run smoke:frontend-bundle") < build.index("validate_desktop_bundle.py"), name


MAC_SIGNING_SECRETS = {"MAC_CSC_LINK", "MAC_CSC_KEY_PASSWORD", "APPLE_API_KEY", "APPLE_API_KEY_ID", "APPLE_API_ISSUER"}


def test_mac_signing_lives_in_its_own_workflow_with_only_the_signing_secrets():
    """Developer ID 签名和公证（2026-11-22）：打包和测试并行跑、不碰密钥，签名放在单独的 sign-macos.yml，
    只用这 5 个密钥；调用方显式一个个传，不 secrets: inherit。"""
    import re

    sign = (WORKFLOWS / "sign-macos.yml").read_text(encoding="utf-8")
    assert set(re.findall(r"secrets\.(\w+)", sign)) == MAC_SIGNING_SECRETS
    for step in ("scripts/sign-mac.mjs", "codesign --verify --deep --strict", "xcrun stapler validate",
                 "spctl --assess", "--prepackaged", "security delete-keychain"):
        assert step in sign, step
    assert "if: always()" in sign  # 钥匙串一定删
    assert "desktop-macos-app-" in (WORKFLOWS / "build-desktop-packages.yml").read_text(encoding="utf-8")
    trial = (WORKFLOWS / "mac-sign-trial.yml").read_text(encoding="utf-8")
    assert "secrets: inherit" not in trial
    assert set(re.findall(r"secrets\.(\w+)", trial)) == MAC_SIGNING_SECRETS
    assert "platforms: macos" in trial  # 也可以带上 windows，验 latest.yml 和自动更新配置
    assert '"trial/mac-sign"' in trial


def test_every_desktop_dist_script_never_publishes_by_itself():
    """package.json 有 GitHub publish 配置（生成 latest*.yml 用）后，electron-builder 在 CI 上会自己尝试发布、
    找不到 GH_TOKEN 就失败（2026-11-22 试验 44996344026 的 Windows）。发版只走 publish-desktop-release。"""
    import json

    scripts = json.loads((WORKFLOWS.parents[1] / "frontend/desktop/package.json").read_text(encoding="utf-8"))["scripts"]
    dist = {name: command for name, command in scripts.items() if name.startswith("dist:")}
    assert dist
    for name, command in dist.items():
        assert "--publish never" in command, name
