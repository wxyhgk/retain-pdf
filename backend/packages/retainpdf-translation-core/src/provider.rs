//! 用的是哪家的模型。两个问题不一样，别混用。
use retainpdf_py::strip;

/// DeepSeek 官方端点：扛得住高并发、按官方的前缀缓存计价。自建的兼容端点不算。
pub fn is_deepseek_official_endpoint(base_url: &str) -> bool {
    strip(base_url).to_lowercase().contains("api.deepseek.com")
}

/// DeepSeek 系的模型，自建端点也算：能直接用任务自己的 key 和模型。`base_url` 要先补成默认端点。
pub fn is_deepseek_family_provider(model: &str, base_url: &str) -> bool {
    model.to_lowercase().contains("deepseek") || base_url.to_lowercase().contains("deepseek.com")
}
