# 学习版的词库

`words.tsv.xz` 从 [ECDICT](https://github.com/skywind3000/ECDICT)（MIT，许可见 `LICENSE-ECDICT`）整理出来，不手改。

- 来源：`ecdict.csv`，提交 `9c46923fb81a2eb6c264a3a1689562ea7bc56b6a`，66,009,548 字节，
  sha256 `d1ecbdf9ee2b920afb6f430ca6b6bb9f559588cf0dff86e04bd255f9390843cc`。
- 生成：`python -I backend/pipeline/devtools/build_study_dictionary.py <ecdict.csv>`，每种词怎么取写在脚本开头。
