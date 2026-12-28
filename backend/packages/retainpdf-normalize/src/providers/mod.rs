//! 各家 OCR 的原始结果怎么读成 `document.v1`。
mod common;
mod generic_flat;
mod glm_ocr;
mod mineru;
mod mineru_content_list_v2;
mod paddle;

/// 图片块的标签、图片的引用路径，裁图的一方照着放。
pub use glm_ocr::{image_key as glm_ocr_image_key, is_image as is_glm_ocr_image};

use crate::py::Result;
use retainpdf_json::Value;

/// 搭文档要的东西。
#[derive(Clone, Copy)]
pub(crate) struct Source<'a> {
    pub payload: &'a Value,
    pub document_id: &'a str,
    pub source_json_path: &'a str,
    pub provider_version: &'a str,
}

/// 一家 OCR：名字、怎么认出来、怎么读。
pub(crate) struct Provider {
    pub name: &'static str,
    pub detect: fn(&Value) -> Result<bool>,
    pub build: fn(Source) -> Result<Value>,
}

/// 按这个顺序认，先认上的算数。
pub(crate) const PROVIDERS: [Provider; 5] = [
    Provider { name: generic_flat::NAME, detect: generic_flat::detect, build: generic_flat::build },
    Provider {
        name: mineru_content_list_v2::NAME,
        detect: mineru_content_list_v2::detect,
        build: mineru_content_list_v2::build,
    },
    Provider { name: mineru::NAME, detect: mineru::detect, build: mineru::build },
    Provider { name: paddle::NAME, detect: paddle::detect, build: paddle::build },
    Provider { name: glm_ocr::NAME, detect: glm_ocr::detect, build: glm_ocr::build },
];
