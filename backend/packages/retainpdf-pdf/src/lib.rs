//! 自己写的 PDF 引擎，零第三方依赖、全是安全 Rust（2026-12-28 用户定：「不用网上的任何包，做到极致的体积」）。
//!
//! 分层，只往下依赖：
//! - `object`、`lexer`：对象和语法；
//! - `filters`、`crypt`：流过滤器、解密（压缩在 `retainpdf-flate`）；
//! - `document`：打开（交叉引用、对象流、损坏修复）、页面树；`write`：写出；
//! - `info`：书名、页码标签；
//! - `graft`、`dedupe`：跨文档搬对象、合并相同的资源；
//! - `content`、`cmap`、`fonts`、`interpret`：执行内容流；`text`：按行、按块取文字；`shapes`：画了什么、在哪；
//! - `raster`、`canvas`、`color`、`function`、`shading`、`picture`、`paint`：把页面画成像素；
//! - `merge`、`place`、`select`：成品功能（整本合并、双栏对照、水印、取几页另成一份）；`draw`：往页面上画字、画色块；`strip`：删掉页面某些区域里的字。
//!
//! 输入是用户给的任意文件：解析不许 panic，嵌套、解压大小都有上限。
#![forbid(unsafe_code)]

mod canvas;
mod cmap;
mod color;
mod content;
mod crypt;
mod crypt_tables;
mod dedupe;
mod document;
mod draw;
mod filters;
mod fonts;
mod function;
mod graft;
mod info;
mod interpret;
mod lexer;
mod links;
mod merge;
mod object;
mod outline;
mod outward;
mod paint;
mod picture;
mod place;
mod raster;
mod select;
mod shading;
mod shapes;
mod strip;
mod text;
mod tidy;
mod write;

pub use crypt::sha256;
pub use document::Document;
pub use draw::{Sheet, Text};
pub use links::{Link, MovedLink};
pub use merge::{merge_pages, PageSource};
pub use object::{Bytes, Dict, Object, Ref, Stream};
pub use fonts::PdfFont;
pub use paint::{Picturing, Substitute};
pub use place::{overlay, restore_regions, Region, side_by_side, watermark};
pub use shapes::{Drawing, Shape, ShapeKind};
pub use strip::{Erase, StripAreas, Stripped};
pub use text::{Block, Char, Line, Run, Span, TextPage, Word};

/// 出错原因，给人看的一句话。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Error(pub String);

impl Error {
    pub(crate) fn new(message: impl Into<String>) -> Self {
        Self(message.into())
    }
}

impl std::fmt::Display for Error {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(&self.0)
    }
}

impl std::error::Error for Error {}

impl From<std::io::Error> for Error {
    fn from(error: std::io::Error) -> Self {
        Self(error.to_string())
    }
}

pub type Result<T> = std::result::Result<T, Error>;
