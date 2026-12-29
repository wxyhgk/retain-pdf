# 本地密钥

这个目录只放本机开发时使用的密钥文件（后端源码运行时的默认位置）。

当前约定（`RETAIN_PDF_ENV_DIR` 可以指到别处；以前放在 `backend/pipeline/.env/` 的照旧认）：

- `mineru.env`
  文件中写入 `RETAIN_MINERU_API_TOKEN=...`（旧名 `MINERU_API_TOKEN` 照旧认）

说明：

- 目录里的真实 `*.env` 文件已经被 Git 忽略
- 这里只用于本地开发，不用于对外交付
- 如果命令行传了 `--token`，仍然以命令行参数为准
