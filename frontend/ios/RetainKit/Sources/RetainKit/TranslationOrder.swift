import Foundation

/// 一次「翻译」。翻译要花钱：发出去没等到回音时，不能让人再点一下就又付一遍。
///
/// 后端按 `Idempotency-Key` 加请求体的 sha256 认重发，所以整个请求体留底、原样再发；存盘，App 被收掉也还认得。
public struct TranslationOrder: Codable, Equatable, Sendable {
    public let key: String
    public let body: Data
    /// 下单时这本书挂着的任务。换了就说明这一单（或者别处的一单）已经建好。
    public let jobBefore: String?

    public init(settings: DesktopSettings, jobBefore: String?) throws {
        key = UUID().uuidString
        body = try JSONSerialization.data(withJSONObject: settings.translateBody(), options: .sortedKeys)
        self.jobBefore = jobBefore
    }

    /// 出了这个错以后，这一单还算不算数：没等到回音的、电脑说还在处理的，留着原样再发。
    public static func stillOpen(after error: any Error) -> Bool {
        switch error {
        case APIError.unreachable, APIError.badResponse, is CancellationError: true
        case let APIError.server(status, reason, _): reason == "idempotency_key_in_flight" || status >= 500
        default: false
        }
    }
}

extension LocalShelf {
    private var ordersURL: URL { root.appending(path: "orders.json") }
    private func orders() -> [String: TranslationOrder] { (try? JSONDecoder().decode([String: TranslationOrder].self, from: Data(contentsOf: ordersURL))) ?? [:] }

    public func order(of id: String) -> TranslationOrder? { orders()[id] }
    /// 存不下就抛错：没留底不能下单。
    public func keep(_ order: TranslationOrder?, of id: String) throws {
        var all = orders()
        guard all[id] != order else { return }
        all[id] = order
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        try JSONEncoder().encode(all).write(to: ordersURL, options: .atomic)
    }
}
