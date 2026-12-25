import CryptoKit
import Foundation

public enum APIError: Error, Equatable, LocalizedError {
    /// 连不上电脑（不在同一个 Wi‑Fi、电脑关了、局域网共享关了）。
    case unreachable
    /// 访问码不对或被重置了。
    case unauthorized
    case server(status: Int, reason: String?, message: String)
    case badResponse
    /// 文件没下全。
    case incomplete

    public var errorDescription: String? {
        switch self {
        case .unreachable: "连不上电脑。确认在同一个 Wi‑Fi，电脑上的 RetainPDF 开着、「局域网共享」也开着。"
        case .unauthorized: "访问码失效了，请到电脑上重新扫码。"
        case .server(_, _, let message): message
        case .incomplete: "这份 PDF 没下完整，再试一次。"
        case .badResponse: "电脑回的内容读不懂，请把电脑上的 RetainPDF 更新到最新版。"
        }
    }
}

/// 经局域网共享调电脑上的后端。只用网关放行的接口；密钥由网关在电脑上换，这里拿不到。
public struct APIClient: Sendable {
    public let link: ServerLink
    private let session: URLSession

    public init(link: ServerLink, session: URLSession? = nil) {
        self.link = link
        if let session {
            self.session = session
        } else {
            let config = URLSessionConfiguration.ephemeral
            config.httpShouldSetCookies = false
            config.timeoutIntervalForRequest = 15
            config.timeoutIntervalForResource = 900
            // 只在局域网里用，不走系统代理：代理多半到不了内网地址。
            config.connectionProxyDictionary = [:]
            self.session = URLSession(configuration: config)
        }
    }

    // MARK: 书

    public func books(offset: Int = 0, limit: Int = 60, query: String = "", status: String = "") async throws -> BookPage {
        var items = [URLQueryItem(name: "limit", value: "\(limit)"), URLQueryItem(name: "offset", value: "\(offset)")]
        if !query.isEmpty { items.append(URLQueryItem(name: "q", value: query)) }
        if !status.isEmpty { items.append(URLQueryItem(name: "reading_status", value: status)) }
        return try await get("documents", items)
    }

    public func book(_ id: String) async throws -> Book { try await get("documents/\(id)") }

    public func setReadingStatus(_ status: String, of id: String) async throws -> Book {
        try await send("PATCH", "documents/\(id)", ["reading_status": status])
    }

    public func jobs(_ ids: [String]) async throws -> [Job] {
        guard !ids.isEmpty else { return [] }
        let page: JobPage = try await get("jobs", [
            URLQueryItem(name: "job_ids", value: ids.joined(separator: ",")),
            URLQueryItem(name: "limit", value: "\(ids.count)"),
            URLQueryItem(name: "include_live_stage", value: "true"),
        ])
        return page.items
    }

    public func cancel(job id: String) async throws {
        _ = try await data(for: request("POST", "jobs/\(id)/actions/cancel"))
    }

    /// 该读哪个任务的译文，以及它是哪一版（高亮、笔记要记在那一版上；和网页的 readingVersionOf 一样）。
    public func reading(of id: String) async throws -> Reading {
        var reading: Reading = try await get("documents/\(id)/reading")
        guard let job = reading.jobID, reading.versionID == nil else { return reading }
        let versions: Versions = try await get("documents/\(id)/translation-versions")
        reading.versionID = versions.versions.first { $0.jobIDs.contains(job) }?.id ?? versions.current
        return reading
    }

    // MARK: 文件

    public func thumbnail(of id: String) async throws -> Data {
        try await data(for: request("GET", "documents/\(id)/files/thumbnail.jpg"))
    }

    public enum Fetched: Sendable {
        case unchanged
        case file(URL, etag: String?)
    }

    public func pdf(_ pane: Pane, of id: String, jobID: String?, etag: String? = nil) async throws -> Fetched {
        var call: URLRequest
        switch pane {
        case .source: call = request("GET", "documents/\(id)/files/source.pdf")
        case .translated:
            guard let jobID else { throw APIError.badResponse }
            // 不带水印的那份，和网页阅读页一样。
            call = request("GET", "jobs/\(jobID)/files/output/translated.pdf", [URLQueryItem(name: "watermark", value: "0")])
        }
        if let etag { call.setValue(etag, forHTTPHeaderField: "If-None-Match") }
        call.timeoutInterval = 120
        do {
            let (file, response) = try await session.download(for: call)
            guard let http = response as? HTTPURLResponse else { throw APIError.badResponse }
            if http.statusCode == 304 { return .unchanged }
            guard http.statusCode == 200 else { throw Self.error(http.statusCode, (try? Data(contentsOf: file)) ?? Data()) }
            // 网关去掉了长度，断在半路也可能算成功：头尾不对的不收，免得把好的那份盖掉。
            // 原文的编号就是它的 sha256，直接对；译文是流水线写的，结尾一定有 %%EOF。
            let whole = pane == .source ? try Self.sha256(file) == id || Self.isWholePDF(file) : Self.isWholePDF(file)
            guard whole else { throw APIError.incomplete }
            return .file(file, etag: http.value(forHTTPHeaderField: "ETag"))
        } catch let error as URLError {
            throw Self.map(error)
        }
    }

    static func sha256(_ file: URL) throws -> String {
        let handle = try FileHandle(forReadingFrom: file)
        defer { try? handle.close() }
        var hash = SHA256()
        // 读一块放一块：不放的话几百兆的书会整个堆在内存里。
        while try autoreleasepool(invoking: {
            guard let chunk = try handle.read(upToCount: 1 << 20), !chunk.isEmpty else { return false }
            hash.update(data: chunk)
            return true
        }) {}
        return hash.finalize().map { String(format: "%02x", $0) }.joined()
    }

    static func isWholePDF(_ file: URL) -> Bool {
        guard let handle = try? FileHandle(forReadingFrom: file), let head = try? handle.read(upToCount: 1024),
              head.range(of: Data("%PDF-".utf8)) != nil, let size = try? handle.seekToEnd() else { return false }
        try? handle.seek(toOffset: size > 2048 ? size - 2048 : 0)
        guard let tail = try? handle.readToEnd() else { return false }
        return tail.range(of: Data("%%EOF".utf8)) != nil
    }

    // MARK: 高亮、笔记

    private struct HighlightList: Decodable { var highlights: [Highlight] }
    private struct NoteList: Decodable { var notes: [Note] }

    public func highlights(of id: String) async throws -> [Highlight] {
        let list: HighlightList = try await get("documents/\(id)/highlights")
        return list.highlights
    }

    public func notes(of id: String) async throws -> [Note] {
        let list: NoteList = try await get("documents/\(id)/notes")
        return list.notes
    }

    public func create(_ highlight: Highlight, in id: String) async throws -> Highlight {
        try await send("POST", "documents/\(id)/highlights", [
            "pane": highlight.pane.rawValue, "page": highlight.page, "text": highlight.text, "color": highlight.color,
            "rects": highlight.rects.map { ["x": $0.x, "y": $0.y, "w": $0.w, "h": $0.h] },
            "translation_version_id": highlight.versionID ?? NSNull(), "item_id": highlight.itemID ?? NSNull(),
        ])
    }

    public func create(_ note: Note, in id: String) async throws -> Note {
        try await send("POST", "documents/\(id)/notes", [
            "pane": note.pane.rawValue, "page": note.page, "body": note.body, "selected_text": note.selectedText,
            "translation_version_id": note.versionID ?? NSNull(), "item_id": note.itemID ?? NSNull(),
            "point": note.point.map { ["x": $0.x, "y": $0.y] as Any } ?? NSNull(),
            "conversation_id": note.conversationID ?? NSNull(), "message_id": note.messageID ?? NSNull(),
        ])
    }

    public func update(note noteID: String, body: String, in id: String) async throws -> Note {
        try await send("PATCH", "documents/\(id)/notes/\(noteID)", ["body": body])
    }

    public func delete(highlight highlightID: String, in id: String) async throws {
        _ = try await data(for: request("DELETE", "documents/\(id)/highlights/\(highlightID)"))
    }

    public func delete(note noteID: String, in id: String) async throws {
        _ = try await data(for: request("DELETE", "documents/\(id)/notes/\(noteID)"))
    }

    // MARK: 上传、翻译

    public func upload(_ file: URL, name: String) async throws -> Upload {
        let boundary = "retain-\(UUID().uuidString)"
        let body = FileManager.default.temporaryDirectory.appending(path: "\(boundary).upload")
        defer { try? FileManager.default.removeItem(at: body) }
        // 落到文件再传：几百兆的书不整个读进内存。
        try Self.writeMultipart(file, name: name, boundary: boundary, to: body)
        var call = request("POST", "uploads")
        call.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")
        call.timeoutInterval = 300
        do {
            let (data, response) = try await session.upload(for: call, fromFile: body)
            return try Self.decode(try Self.check(data, response))
        } catch let error as URLError {
            throw Self.map(error)
        }
    }

    static func writeMultipart(_ file: URL, name: String, boundary: String, to target: URL) throws {
        let safe = name.replacingOccurrences(of: "[\"\\r\\n\\\\]", with: "_", options: .regularExpression)
        FileManager.default.createFile(atPath: target.path(percentEncoded: false), contents: nil)
        let output = try FileHandle(forWritingTo: target)
        defer { try? output.close() }
        try output.write(contentsOf: Data("--\(boundary)\r\nContent-Disposition: form-data; name=\"file\"; filename=\"\(safe)\"\r\nContent-Type: application/pdf\r\n\r\n".utf8))
        let input = try FileHandle(forReadingFrom: file)
        defer { try? input.close() }
        while try autoreleasepool(invoking: {
            guard let chunk = try input.read(upToCount: 1 << 20), !chunk.isEmpty else { return false }
            try output.write(contentsOf: chunk)
            return true
        }) {}
        try output.write(contentsOf: Data("\r\n--\(boundary)--\r\n".utf8))
    }

    /// 翻译整本，用电脑上设置好的模型和 Key。`order` 见 TranslationOrder：重发必须一字不差，后端才认得出是同一单。
    public func translate(_ id: String, _ order: TranslationOrder) async throws {
        var call = request("POST", "documents/\(id)/translate")
        call.setValue(order.key, forHTTPHeaderField: "Idempotency-Key")
        call.setValue("application/json", forHTTPHeaderField: "Content-Type")
        call.httpBody = order.body
        _ = try await data(for: call)
    }

    /// 电脑上的设置写在网页首页里，密钥是占位符（@desktop:…），原样发回去，网关在电脑上换成真的。
    public func desktopSettings() async throws -> DesktopSettings {
        var call = URLRequest(url: link.baseURL.appending(path: "index.html"))
        call.setValue(link.cookie, forHTTPHeaderField: "Cookie")
        guard let settings = DesktopSettings(html: String(decoding: try await data(for: call), as: UTF8.self)) else { throw APIError.badResponse }
        return settings
    }

    // MARK: 发请求

    private func request(_ method: String, _ path: String, _ query: [URLQueryItem] = []) -> URLRequest {
        var url = link.baseURL.appending(path: "api/v1/\(path)")
        if !query.isEmpty { url.append(queryItems: query) }
        var call = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData)
        call.httpMethod = method
        call.setValue(link.cookie, forHTTPHeaderField: "Cookie")
        return call
    }

    private func get<T: Decodable>(_ path: String, _ query: [URLQueryItem] = []) async throws -> T {
        try Self.decode(try await data(for: request("GET", path, query)))
    }

    private func send<T: Decodable>(_ method: String, _ path: String, _ body: [String: Any]) async throws -> T {
        var call = request(method, path)
        call.setValue("application/json", forHTTPHeaderField: "Content-Type")
        call.httpBody = try JSONSerialization.data(withJSONObject: body)
        return try Self.decode(try await data(for: call))
    }

    private func data(for call: URLRequest) async throws -> Data {
        do {
            let (data, response) = try await session.data(for: call)
            return try Self.check(data, response)
        } catch let error as URLError {
            throw Self.map(error)
        }
    }

    private static func map(_ error: URLError) -> Error {
        error.code == .cancelled ? CancellationError() : APIError.unreachable
    }

    private static func check(_ data: Data, _ response: URLResponse) throws -> Data {
        guard let http = response as? HTTPURLResponse else { throw APIError.badResponse }
        guard (200..<300).contains(http.statusCode) else { throw error(http.statusCode, data) }
        return data
    }

    private struct Envelope<T: Decodable>: Decodable { var data: T }
    private struct Failure: Decodable {
        struct Inner: Decodable {
            struct Details: Decodable { var reason: String? }
            var details: Details?
        }
        var message: String?
        var error: Inner?
    }

    private static func decode<T: Decodable>(_ data: Data) throws -> T {
        do { return try JSONDecoder().decode(Envelope<T>.self, from: data).data } catch { throw APIError.badResponse }
    }

    static func error(_ status: Int, _ data: Data) -> APIError {
        if status == 401 { return .unauthorized }
        // 网关连不上它后面的后端：对这边来说一样是电脑还没好。
        if status == 502 || status == 503, (try? JSONDecoder().decode(Failure.self, from: data))?.error == nil { return .unreachable }
        let failure = try? JSONDecoder().decode(Failure.self, from: data)
        return .server(status: status, reason: failure?.error?.details?.reason, message: failure?.message ?? "电脑回了错误 \(status)")
    }
}
