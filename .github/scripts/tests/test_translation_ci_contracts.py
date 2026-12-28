"""Keep the daily offline gate and optional order check distinct from live evals."""
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[3]
ENTRY = '$RETAIN_PDF_SERVICES_ROOT/pipeline/devtools/run_translation_tests.py'


TYPST_SETUP = "uses: ./.github/actions/setup-test-typst"


def _job(workflow: str, name: str) -> str:
    """工作流里一个 job 的那一段：从它的名字到下一个同级的名字。"""
    body = workflow.split(f"\n  {name}:\n", 1)[1]
    return re.split(r"\n  [\w-]+:\n", body, maxsplit=1)[0]


def test_daily_gate_runs_only_benchmarks_after_the_full_devtools_suite():
    workflow = (ROOT / ".github/workflows/tests.yml").read_text()
    assert f'python "{ENTRY}" --suite benchmarks' in workflow
    assert f'python "{ENTRY}"\n' not in workflow
    assert "pipeline/devtools/tests/translation/test_" not in workflow
    assert workflow.count('"$RETAIN_PDF_SERVICES_ROOT/pipeline/devtools/tests" -q') == 1


def test_rust_tests_run_with_typst_installed():
    """有一条 Rust 接口测试真起流水线做手机版，要机器上有 typst。"""
    rust = _job((ROOT / ".github/workflows/tests.yml").read_text(), "rust-workspace")
    assert rust.index(TYPST_SETUP) < rust.index("cargo test --locked --workspace")


def test_order_check_is_manual_and_never_starts_live_evaluation():
    workflow = (ROOT / ".github/workflows/translation-offline.yml").read_text()
    assert "workflow_dispatch: {}" in workflow
    assert "pull_request:" not in workflow
    assert "schedule:" not in workflow
    assert f'python "{ENTRY}" --reverse' in workflow
    for live_marker in ("secrets.", "promptfoo", "live_smoke", "--run", "translation-replay"):
        assert live_marker not in workflow
    assert "--locked --all-extras" in workflow


def test_ci_typst_matches_the_version_users_get():
    """手机版用 typst 排，CI 装的和后端按需下载的是同一版。"""
    action = (ROOT / ".github/actions/setup-test-typst/action.yml").read_text()
    assets = json.loads((ROOT / "backend/config/runtime_assets.json").read_text())
    assert f"/download/v{assets['assets']['typst']['version']}/" in action
    assert "curl --fail" in action
    assert '"$GITHUB_ENV"' in action
    assert "TYPST_BIN=" in action


def test_rust_architecture_is_only_invoked_through_tests():
    workflow = (ROOT / ".github/workflows/rust-api-architecture.yml").read_text()
    tests = (ROOT / ".github/workflows/tests.yml").read_text()
    assert "workflow_call: {}" in workflow
    assert "pull_request:" not in workflow
    assert "push:" not in workflow
    assert "pull_request:" in tests and "push:" in tests
    assert "uses: ./.github/workflows/rust-api-architecture.yml" in tests


def test_backend_cargo_commands_use_aggregate_source_root():
    for relative in ("tests.yml", "build-desktop-packages.yml"):
        workflow = (ROOT / ".github/workflows" / relative).read_text()
        cargo_lines = [line for line in workflow.splitlines() if "cargo " in line and "--manifest-path" in line]
        assert cargo_lines
        assert all("RETAIN_PDF_SOURCE_ROOT/Cargo.toml" in line for line in cargo_lines)


def test_docker_backend_build_uses_aggregate_source_context():
    workflow = (ROOT / ".github/workflows/build-docker-images.yml").read_text()
    assert 'context=${{ steps.backend.outputs.source_root }}' in workflow
    assert 'file=${{ steps.backend.outputs.source_root }}/ops/deployment/docker/backend/Dockerfile.app' in workflow
