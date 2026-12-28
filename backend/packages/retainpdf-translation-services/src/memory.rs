//! 边翻边记的术语、保留原文的写法。记什么、怎么挑归普通翻译引擎；这里只定接口，给写回结果、拼提示词的用。
use retainpdf_json::{Object, Value};
use retainpdf_py::Result;

pub trait TranslationMemory: Sync {
    /// 记下的全部，写进提示词。
    fn summary(&self) -> Result<String>;

    /// 只挑和这几块有关的。
    fn summary_for(&self, batch: &[Value]) -> Result<String>;

    /// 从几批译文里学，每批是（送去翻的块，块号 → 结果）。返回新记了几条。
    fn learn(&self, batches: &[(&[Value], &Object)]) -> Result<usize>;

    /// 存盘。
    fn flush(&self) -> Result<()>;
}
