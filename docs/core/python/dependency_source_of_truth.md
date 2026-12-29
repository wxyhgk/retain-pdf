# Python 依赖单一事实来源

后端运行时、Docker 镜像、桌面安装包都不用 Python（2026-12-29），仓库里也没有 Python 包了。剩下的 Python 只有开发工具、测试、CI 和运维脚本，
它们的依赖写在 [`backend/pyproject.toml`](../../../backend/pyproject.toml)，锁在 `backend/uv.lock`：

- `pytest`：各处脚本自己的测试
- `PyMuPDF`：评测工具做样本、数页，水印素材
- `requests`：性能工具 `tests/performance/pipeline`
- `Pillow`：重排 agent 的对照脚本比图

改了依赖以后跑 `uv lock --project backend`；CI 用 `uv sync --project backend --locked` 装，锁文件没跟上会红。
以前按包生成的 `requirements-*.txt` 和同步脚本都删了。

## 桌面安装包里没有 Python

2026-12-29 起三个平台的安装包都不带 Python：后端运行时全是 Rust 和 Node。以前装包、检查用的 `desktop_python_bundle.py`、
`desktop_python_check.py`、`relocate_linux_python_runpath.py`、`desktop-python-bundle.yml` 都删了。
`.github/scripts/validate_desktop_bundle.py` 打完包就查：`pythonBundled` 是 `false`，后端目录里没有 `python/`、`pipeline/` 和任何 `.py`。

### Linux 安装包的 glibc 基线（2026-11-23，issue #162）

- Rust（`rust_api`、`retain-jobsd`、`retainpdf`）用 `cargo zigbuild --target x86_64-unknown-linux-gnu.2.28` 按 glibc 2.28
  链接，构建机是哪一代系统都一样；预热 workflow 的命令逐字相同。typst 用的是 musl 静态版，不要 glibc。
- 打完包解开 `.deb` 跑 `.github/scripts/check_linux_glibc_baseline.py`：每个 ELF 要的 glibc 不许超过
  `LINUX_GLIBC_BASELINE`（2.28，Debian 10 / RHEL 8 / Ubuntu 20.04 起；Electron 44 自己要 2.25）；`backend/bin` 下的程序
  只许依赖 glibc 自己的库和 `libgcc_s` / `libstdc++` / `libz`。有人改回在构建机上编，会在这一步红。
- 要真装一次：手动跑 `linux-package-trial.yml`，在 Ubuntu 20.04–26.04、Debian 12 的容器里装上、起一遍。
