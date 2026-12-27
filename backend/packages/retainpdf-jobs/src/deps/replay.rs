use std::path::Path;

/// 单块重翻与修订要调 Python 的那几样，都走 `retainpdf-pipeline` 子命令
/// (`translation-replay`、`translation-revise`):安装包只带这个包,不带 devtools/。
#[derive(Clone)]
pub struct ReplayDeps<'a> {
    pub(crate) project_root: &'a Path,
    pub(crate) pipeline_command: &'a str,
    pub(crate) data_root: &'a Path,
    /// 用量台账按 `output_root/<任务>` 找（和用量报表同一处），重放调模型也要记进去。
    pub(crate) output_root: &'a Path,
}

impl<'a> ReplayDeps<'a> {
    pub fn new(
        project_root: &'a Path,
        pipeline_command: &'a str,
        data_root: &'a Path,
        output_root: &'a Path,
    ) -> Self {
        Self {
            project_root,
            pipeline_command,
            data_root,
            output_root,
        }
    }
}
