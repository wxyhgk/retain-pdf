import Foundation

/// 电脑上的设置（网关写进网页的 `__FRONT_RUNTIME_CONFIG__`），用来组装翻译请求。
/// 字段和默认值照网页的 workflow/payload.ts、platform/config/workflow-defaults.ts；那边改了这里跟着改。
public struct DesktopSettings {
    let values: [String: Any]

    init(values: [String: Any]) { self.values = values }

    /// 网关插的那一句：`Object.assign({},window.__FRONT_RUNTIME_CONFIG__||{},{…})`。
    init?(html: String) {
        guard let marker = html.range(of: "Object.assign({},window.__FRONT_RUNTIME_CONFIG__||{},", options: .backwards),
              let end = html.range(of: ");</script>", range: marker.upperBound..<html.endIndex),
              let values = try? JSONSerialization.jsonObject(with: Data(html[marker.upperBound..<end.lowerBound].utf8)) as? [String: Any]
        else { return nil }
        self.values = values
    }

    /// 这台电脑的编号（网关写的 lanId），认是不是同一台。旧版桌面没有。
    public var computer: String? { values["lanId"] as? String }

    public enum Missing: Error, LocalizedError, Equatable {
        case ocr, translation
        public var errorDescription: String? {
            switch self {
            case .ocr: "电脑上还没填 OCR 的 Key，请到电脑上的 RetainPDF 设置里填好。"
            case .translation: "电脑上还没填翻译模型的 Key，请到电脑上的 RetainPDF 设置里填好。"
            }
        }
    }

    private var developer: [String: Any] { values["developerConfig"] as? [String: Any] ?? [:] }

    private func text(_ key: String, in source: [String: Any]? = nil) -> String {
        ((source ?? values)[key] as? String ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
    }

    private func number(_ key: String, _ fallback: Int) -> Int {
        let value = (developer[key] as? NSNumber)?.intValue ?? Int(text(key, in: developer)) ?? 0
        return value > 0 ? value : fallback
    }

    private func pick(_ key: String, _ fallback: String) -> String {
        let own = text(key, in: developer)
        if !own.isEmpty { return own }
        let top = text(key)
        return top.isEmpty ? fallback : top
    }

    private static func isZhipu(_ url: String) -> Bool { URL(string: url)?.host()?.lowercased() == "open.bigmodel.cn" }

    func translateBody() throws -> [String: Any] {
        let baseURL = pick("baseUrl", "https://api.deepseek.com/v1")
        let key = text("modelApiKey"), reference = text("translationCredentialRef")
        guard !key.isEmpty || !reference.isEmpty else { throw Missing.translation }

        var ocr: [String: Any] = ["model_version": "vlm", "language": "ch", "page_ranges": ""]
        let provider = ["mineru", "glm_ocr"].contains(text("ocrProvider")) ? text("ocrProvider") : "paddle"
        ocr["provider"] = provider
        let field = ["paddle": "paddleToken", "mineru": "mineruToken", "glm_ocr": "glmOcrToken"][provider]!
        var token = text(field)
        let ocrReference = text("ocrCredentialRef")
        // GLM-OCR 没单独填 Key、翻译又是智谱：借翻译的那把（网页也这样）。
        if token.isEmpty, ocrReference.isEmpty, provider == "glm_ocr", Self.isZhipu(baseURL) { token = key }
        if !token.isEmpty {
            switch provider {
            case "mineru": ocr["mineru_token"] = token
            case "glm_ocr": ocr["options"] = ["credential": token]
            default: ocr["paddle_token"] = token
            }
        } else if !ocrReference.isEmpty {
            ocr["credential_ref"] = ocrReference
        } else {
            throw Missing.ocr
        }
        if provider == "paddle" {
            let url = text("paddleApiUrl")
            ocr["paddle_api_url"] = url.isEmpty ? "https://paddleocr.aistudio-app.com" : url
        }

        var wire = pick("apiProtocol", "openai_responses").lowercased()
        if !["openai", "openai_responses", "anthropic"].contains(wire) { wire = "openai_responses" }
        if wire == "openai_responses", Self.isZhipu(baseURL) { wire = "openai" }
        var translation: [String: Any] = [
            "mode": "sci", "math_mode": text("mathMode", in: developer) == "placeholder" ? "placeholder" : "direct_typst",
            "model": pick("model", "deepseek-flash"), "base_url": baseURL, "api_protocol": wire,
            "thinking": pick("thinking", "off"),
            "workers": number("workers", 50), "batch_size": number("batchSize", 8), "classify_batch_size": number("classifyBatchSize", 12),
            "rule_profile_name": "general_sci", "custom_rules_text": "", "glossary_id": "", "glossary_entries": [Any](),
            "skip_title_translation": !((developer["translateTitles"] as? Bool) ?? true),
        ]
        if key.isEmpty { translation["credential_ref"] = reference } else { translation["api_key"] = key }
        return ["ocr": ocr, "translation": translation]
    }
}
