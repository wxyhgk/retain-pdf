//! 要模型按这个形状回答，都是 [`crate::Call::format`] 能直接用的。
use retainpdf_json::{parse, Value};
use std::sync::LazyLock;

static SCHEMAS: LazyLock<Value> = LazyLock::new(|| parse(include_str!("../assets/schemas.json")).expect("schemas.json 写坏了"));

macro_rules! schemas {
    ($($(#[$doc:meta])* $name:ident,)*) => {
        $($(#[$doc])* pub fn $name() -> &'static Value {
            &SCHEMAS[stringify!($name)]
        })*
    };
}

schemas! {
    /// 领域识别
    domain_context_response,
    /// 两块是不是同一句话断开的
    continuation_review_response,
    /// 乱码段落重新拼出来
    garbled_reconstruction_response,
    /// 单块：翻不翻、译文
    translation_single_decision_response,
    /// 公式之间的几段文字
    formula_segment_response,
}
