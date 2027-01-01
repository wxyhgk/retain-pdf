//! 常用 TeX 控制词对应的 Unicode 字符。未识别的命令返回错误，交给保留原文流程。
use std::{collections::HashMap, sync::LazyLock};

pub(super) fn symbol(name: &str) -> Option<char> {
    static TABLE: LazyLock<HashMap<&str, char>> = LazyLock::new(|| {
        let mut map = HashMap::new();
        for entry in include_str!("symbols.txt").split_whitespace() {
            let mut chars = entry.chars();
            let symbol = chars.next().unwrap();
            for alias in chars.as_str().split('|') {
                assert!(
                    map.insert(alias, symbol).is_none(),
                    "duplicate TeX command {alias}"
                );
            }
        }
        map
    });
    TABLE.get(name).copied()
}
