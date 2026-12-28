# Python 依赖单一事实来源

后端运行时、Docker 镜像都不装 Python 了（2026-12-29），下面这些依赖给开发、测试、CI 和还带着 Python 的桌面安装包用。

Python 后端按可部署单元维护依赖：

- Pipeline：[`backend/pipeline/pyproject.toml`](../../../backend/pipeline/pyproject.toml)
- 后端工作区 [`backend/pyproject.toml`](../../../backend/pyproject.toml) 只组合 uv
  workspace，不再重复声明成员的第三方依赖

## 现在怎么维护

- 各服务运行时依赖：对应成员的 `project.dependencies`
- 各服务测试依赖：对应成员的 `project.optional-dependencies.test`
- 可选功能的依赖：成员的其他 extra。现在只有 pipeline 的 `scan-ocr`（`rapidocr`、`onnxruntime`，扫描件的公式编号截图识别，2026-11-26）：
  后端工作区依赖 `retainpdf-pipeline[scan-ocr]`，开发环境、CI 都装；生成的 `requirements-app.txt`、`requirements-test.txt` 带上它（镜像已不用）。桌面安装包不带 Python
- Python 版本：
  `project.requires-python`
- 非 Python 二进制依赖：
  `tool.retain_pdf.external-binaries`

不要再直接手改这些生成产物：

- `ops/deployment/docker/requirements-app.txt`
- `ops/deployment/docker/requirements-test.txt`

## 更新方式

修改成员 `pyproject.toml` 后，执行：

```bash
python backend/pipeline/devtools/sync_python_requirements.py --repo-root .
```

如果只想检查是否漂移：

```bash
python backend/pipeline/devtools/sync_python_requirements.py --repo-root . --check
```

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

## 当前口径

运行时 Python 包：

- `Pillow`
- `PyMuPDF`
- `pikepdf`
- `requests`
- `urllib3`

测试额外包：

- `pytest`

非 Python 二进制依赖：

- `typst`：只有手机版排版要
- `gs`：可选压缩路径依赖

## 为什么这样做

之前 Docker、desktop、CI 各自维护 requirements，容易出现：

- 某个平台漏装包
- 运行时和桌面打包版本漂移
- CI 通过，但本地或发布构建失败

现在的目标是：

- 只改一处
- 多处生成
- CI 用 `--check` 阻止漂移进入主线
