#!/bin/sh
# 取扫描件找字、认字用的两个小模型（PP-OCRv6 small，共约 31 MB），放到 <目录>。
#
#   sh ops/deployment/fetch-ocr-models.sh <目录>
#
# 从 PyPI 上 rapidocr 3.10.0 的 wheel（27 MB，就是个 zip）里取，不装 Python；许可证（Apache-2.0）一起放进去。
# 文件已经在、校验对得上就不下载。
# 国内慢可以换镜像：RETAINPDF_OCR_MODELS_URL=https://mirrors.aliyun.com/pypi/packages/59/07/…（路径和下面的一样）。
# 要 curl、unzip。校验值和 backend/packages/retainpdf-ocr-model/src/lib.rs 里的是同一份，换版本两边一起改。
set -eu

URL="${RETAINPDF_OCR_MODELS_URL:-https://files.pythonhosted.org/packages/59/07/203065283bba0c5e9c10af3602dc25ab3e59ee54dc2d1d22c8faeabf5ed8/rapidocr-3.10.0-py3-none-any.whl}"
MODELS="090f04abcd9d9a7498bc4ebf677e4cb9bdce1fe4197ddb7e529f1ef44e1ff94f  PP-OCRv6_det_small.onnx
6f327246b50388f3c176ae304bd95767ea6dc0c9ae92153ef8cbe210b3c14884  PP-OCRv6_rec_small.onnx"

check() {
  if command -v sha256sum >/dev/null; then
    (cd "$1" && printf '%s\n' "$MODELS" | sha256sum -c -)
  else
    (cd "$1" && printf '%s\n' "$MODELS" | shasum -a 256 -c -)
  fi
}

dir="${1:?用法：fetch-ocr-models.sh <目录>}"
mkdir -p "$dir"
if check "$dir" >/dev/null 2>&1; then
  exit 0
fi

# 下到旁边的临时目录，校验过了再搬过去：中途断了不会留下半个文件
work="$(mktemp -d "$dir/.fetch.XXXXXX")"
trap 'rm -rf "$work"' EXIT
curl -fsSL --retry 3 --connect-timeout 15 --max-time 600 "$URL" -o "$work/models.zip"
unzip -q -j "$work/models.zip" 'rapidocr/models/PP-OCRv6_*_small.onnx' '*.dist-info/licenses/*' -d "$work"
check "$work" >/dev/null || { echo "OCR 模型的 sha256 对不上：$URL" >&2; exit 1; }
rm "$work/models.zip"
chmod 644 "$work"/*
mv "$work"/* "$dir"/
