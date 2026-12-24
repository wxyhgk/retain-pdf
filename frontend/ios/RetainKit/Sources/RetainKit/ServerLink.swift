import Foundation

/// 电脑上「局域网共享」给的地址和访问码（frontend/desktop/src/main/lan-share.js）。二维码、复制的链接都是 `http://<地址>:<端口>/?k=<访问码>`。
public struct ServerLink: Codable, Equatable, Sendable {
    public var baseURL: URL
    public var token: String

    public init(baseURL: URL, token: String) {
        self.baseURL = baseURL
        self.token = token
    }

    /// 从扫到的、粘贴的文字里认。前后有别的字也行（从聊天里整段复制）；没有访问码的不算。
    public init?(text: String) {
        for word in text.split(whereSeparator: { $0.isWhitespace || "，。；<>\"“”".contains($0) }) {
            guard let start = word.range(of: "http", options: .caseInsensitive),
                  let parts = URLComponents(string: String(word[start.lowerBound...])),
                  let scheme = parts.scheme?.lowercased(), scheme == "http" || scheme == "https",
                  let host = parts.host, !host.isEmpty,
                  let token = parts.queryItems?.first(where: { $0.name == "k" })?.value, !token.isEmpty,
                  // 访问码要原样放进 Cookie 头，别的字符一律不收。
                  token.allSatisfy({ $0.isASCII && ($0.isLetter || $0.isNumber || $0 == "-" || $0 == "_") })
            else { continue }
            var base = URLComponents()
            base.scheme = scheme
            base.host = host
            base.port = parts.port
            guard let url = base.url else { continue }
            self.init(baseURL: url, token: token)
            return
        }
        return nil
    }

    /// 界面上写的「连着哪台」。
    public var displayName: String {
        let host = baseURL.host() ?? ""
        return baseURL.port.map { "\(host):\($0)" } ?? host
    }

    var cookie: String { "retainpdf_lan=\(token)" }
}
