"""提示词放在 Rust 包里（后端用的是那份），打 wheel 时照原来的位置放进来，不在仓库里留两份。"""
from pathlib import Path
from shutil import copy2

from setuptools import setup
from setuptools.command.build_py import build_py

PROMPTS = Path(__file__).resolve().parents[1] / "packages/retainpdf-translation-core/prompts"


class BuildWithPrompts(build_py):
    def run(self) -> None:
        super().run()
        if self.editable_mode:
            return
        prompts = sorted(PROMPTS.glob("*.txt"))
        if not prompts:
            raise FileNotFoundError(f"没有提示词：{PROMPTS}")
        target = Path(self.build_lib) / "retainpdf_translation" / "prompts"
        target.mkdir(parents=True, exist_ok=True)
        for prompt in prompts:
            copy2(prompt, target)


setup(cmdclass={"build_py": BuildWithPrompts})
