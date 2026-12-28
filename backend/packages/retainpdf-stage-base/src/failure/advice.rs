//! 失败码 → 大类、给用户的建议。

pub fn category(code: &str, stage: &str) -> &'static str {
    match code {
        // 和上游、文档都无关，是这台机器的事。
        "out_of_memory" | "runtime_environment_broken" | "path_too_long" | "local_permission_denied"
        | "render_engine_unavailable" => "environment",
        // 都要去设置里改，前端按 auth 给「去设置」。
        "auth_failed" | "upstream_model_unavailable" | "upstream_region_unsupported" => "auth",
        "upstream_quota_exhausted" => "billing",
        "dns_resolution_failed" | "tls_certificate_untrusted" | "tls_handshake_failed" | "proxy_failed"
        | "connection_refused" | "network_unreachable" | "connection_reset" => "network",
        "upstream_timeout" => "timeout",
        "upstream_rate_limited" => "rate_limit",
        "ocr_provider_failed" => "provider",
        "ocr_file_rejected" | "upstream_bad_request" | "source_pdf_missing" | "source_pdf_open_failed" => "input",
        "json_decode_failed" | "document_schema_validation_failed" => "normalization",
        _ if stage == "normalization" => "normalization",
        "typst_dependency_download_failed" | "render_failed" | "render_engine_failed" => "render",
        _ if stage == "render" => "render",
        "placeholder_unstable" | "translation_protocol_shell" => "translation",
        _ if stage == "translation" => "translation",
        _ => "internal",
    }
}

const UNTRUSTED_ISSUER: &str = "这台机器不认这个服务的 HTTPS 证书，原样重试没用。常见原因：公司网络、代理、VPN 或杀毒软件拦截了 HTTPS（换成了它们自己的证书），\
或者自建的服务用的是自签证书。可以先关掉代理 / VPN 或换个网络再试；自建服务请换成受信任的证书。\
桌面版 2026.11.23 及更早的版本在 macOS 上用 agent 翻译时会误报这个错，升级到新版即可。";

/// 证书验证失败按原因给说法；`lowered` 是小写的全文。
pub fn tls_certificate(lowered: &str) -> &'static str {
    // 「certificate has expired」也在里面。
    if lowered.contains("expired") && lowered.contains("certificate") {
        return "证书过期了：先确认这台机器的日期和时间是否正确（时间不对会把有效证书当成过期）；时间没问题就是服务商的证书过期了，联系服务商或稍后再试。";
    }
    let mismatch = ["hostname mismatch", "notvalidforname", "certificate is not valid for", "doesn't match"];
    if mismatch.iter().any(|token| lowered.contains(token)) {
        return "证书上的域名和接口地址对不上：检查接口地址（base_url）有没有写错，或者是不是被代理改写了。";
    }
    UNTRUSTED_ISSUER
}

pub fn suggestion(code: &str, category: &str, provider: &str) -> String {
    let label = if provider.is_empty() { "上游服务" } else { provider };
    let text = match code {
        "auth_failed" => return format!("检查 {label} 凭据、模型 API Key 或相关访问令牌是否有效。"),
        "upstream_rate_limited" => return format!("{label} 当前限流，请稍后重试或降低并发。"),
        "upstream_quota_exhausted" => "上游账户余额不足或欠费，请充值或检查账户额度后重试。",
        "dns_resolution_failed" => "查不到服务地址里的域名：检查网络是否连上、接口地址（base_url）里的域名有没有拼错；开着代理、VPN 或改过 DNS 的，换一下再重试。",
        "upstream_timeout" => "检查网络质量、上游服务负载或适当增大超时后再重试。",
        "tls_certificate_untrusted" => UNTRUSTED_ISSUER,
        "tls_handshake_failed" => {
            "和服务建立加密连接时失败，多半是网络不稳或代理、VPN 干扰，可以直接重试；报 wrong version number 的，多半是接口地址的 http / https 写反了，或者代理端口不对。"
        }
        "proxy_failed" => "代理连不上或拒绝转发：检查系统或 RetainPDF 里设置的代理地址、端口和账号；不需要代理就关掉再重试。",
        "connection_refused" => {
            "对方地址上没有服务在监听：检查接口地址（base_url）和端口是否写对；用本机模型服务（Ollama、vLLM、LM Studio 等）的，确认服务已经启动、监听的地址和端口对得上。"
        }
        "network_unreachable" => "这台机器现在连不上网络：检查网线、Wi-Fi、VPN 是否连着，网络恢复后重试。",
        "connection_reset" => "连接被中途断开，多半是网络不稳、代理或 VPN 断线、服务端重启，可以直接重试；反复出现请换个网络或检查代理。",
        "upstream_bad_request" => "检查请求参数、输入文件和上游接口约束，修正后再重试。",
        "upstream_model_unavailable" => {
            "模型名写错、这个 API Key 没开通该模型，或接口地址（base_url）写错：在设置里改好模型名（或去服务商控制台开通该模型）、核对接口地址后，从翻译阶段续跑。"
        }
        "upstream_region_unsupported" => "服务商不向当前网络出口所在的国家或地区提供服务，换 API Key 没用：请换网络（出口地区）或换一个翻译服务商后，从翻译阶段续跑。",
        "placeholder_unstable" => "检查公式占位符保护链和当前批次输入，必要时缩小批次或切换保守模式。",
        "translation_protocol_shell" => "检查翻译提示词与模型返回；该错误通常表示模型输出了 JSON/协议外壳而不是纯译文。",
        "typst_dependency_download_failed" => "检查 Typst 依赖源网络连通性，必要时预热依赖或重试。",
        "render_failed" => "检查渲染输入和字体，修正后重新渲染。",
        "render_engine_unavailable" => {
            "译文还在，不用重翻。安装包请升级到最新版或重新安装（Docker 请拉取最新镜像）；从源码运行的，装好 Node 22.8 以上，再在 backend/rendering-engine 下运行 npm ci --omit=dev。装好以后重新渲染，不会重复花钱。"
        }
        "render_engine_failed" => "译文还在，不用重翻，可以直接重新渲染，不会重复花钱。反复失败的话，把失败详情发给我们。",
        "json_decode_failed" => "检查 OCR 原始结果是否完整有效，必要时重新拉取或重新生成。",
        "document_schema_validation_failed" => "检查标准化输出是否满足 document.v1 契约，再重新执行后续阶段。",
        "source_pdf_missing" => "检查任务工作目录和源 PDF 路径，确认文件存在且可访问。",
        "source_pdf_open_failed" => "检查源 PDF 是否损坏或不可读，替换输入文件后重试。",
        "out_of_memory" => "处理这份文档时内存不够用：关掉其他占内存的程序后重试，或把 PDF 拆成页数更少的几份分别翻译。",
        "runtime_environment_broken" => "安装包缺文件或依赖库加载失败，重试不会好转：请升级到最新版或重新安装（Docker 请拉取最新镜像）。",
        "path_too_long" => "文件路径超过了系统允许的长度：把 PDF 改个短一点的文件名、或放到层级浅的目录后重新上传；Windows 上也可以开启长路径支持（LongPathsEnabled）。",
        "local_permission_denied" => {
            "检查杀毒或安全软件是否拦截了 RetainPDF（可加入白名单）、文件是否被其他程序占用、安装目录和数据目录是否可写；Windows 上可以试试以管理员身份运行。"
        }
        "ocr_file_rejected" => "OCR 服务商拒收了这份文件，原样重试没用：换一个文件，或把 PDF 压缩、拆分后再上传。",
        "ocr_provider_failed" => "OCR 服务商这次没处理成功，稍后重试；反复出现可以换用其他 OCR。",
        "phone_layout_model_no_vision" => "手机版要对着原书的页图排，换一个能看图的模型，再从书里做一次。",
        "phone_layout_no_result" => "少选几页，或换一个强一点的模型，再从书里做一次；这次用掉的不退，再做会重新花钱。",
        "phone_layout_interrupted" => "上次做到一半断了，可能已经花了钱。要的话从书里再做一次，会重新花钱。",
        _ => match category {
            "auth" => return format!("检查 {label} 鉴权配置和权限范围。"),
            "provider" => return format!("检查 {label} 返回的错误码与原始响应。"),
            "network" => "检查网络、代理和 DNS 配置后再重试。",
            "timeout" => "检查上游服务响应时间或增大超时后再试。",
            "rate_limit" => "降低并发、等待限流窗口恢复后再重试。",
            "input" => "检查输入内容、文件路径和请求参数。",
            "normalization" => "检查 OCR 输出和标准化输入契约。",
            "translation" => "检查翻译阶段输入、批次划分和模型返回。",
            "render" => "检查渲染输入、字体和编译环境。",
            "internal" => "查看 traceback 与任务日志，定位未分类的内部异常。",
            _ => "查看 traceback 与任务日志，定位失败根因。",
        },
    };
    text.into()
}
