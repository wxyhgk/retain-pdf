import CryptoKit
import Foundation

/// 存在这台设备上的东西，一台电脑一份：书的编号是文件的 sha256，两台电脑上同一本书编号一样，混着放会把给这台的批注传到那台。
/// - `files/<书>/`：PDF、封面。能重新下载，不进 iCloud 备份，「清除下载」清的就是它。
/// - `annotations/<书>/`：批注（可能还没传给电脑）、读到哪，要备份，清下载时不动。
public struct LocalShelf: Sendable {
    /// 读到哪：第几页（从 1 起）、这一页的多高处（0–1）对着屏幕上沿。
    public struct Position: Codable, Equatable, Sendable {
        public var page: Int
        public var y: Double
        public init(page: Int, y: Double) {
            self.page = page
            self.y = y
        }
    }

    public struct Record: Codable, Equatable, Sendable {
        public var sourceTag: String?
        public var translatedTag: String?
        /// 存着的那份译文是哪个任务、哪一版的；高亮要记在这一版上。
        public var jobID: String?
        public var versionID: String?
        public init() {}
    }

    /// 读到哪、怎么看的。
    public struct Reading: Codable, Equatable, Sendable {
        public var position: Position
        public var mode: String
        public init(position: Position, mode: String) {
            self.position = position
            self.mode = mode
        }
    }

    public let root: URL
    public init(root: URL) { self.root = root }

    public static var home: URL { URL.applicationSupportDirectory.appending(path: "RetainPDF") }

    /// 这台电脑的那一份。旧版桌面没有编号，先按访问码分；桌面升级后有了编号（访问码没变，肯定是同一台），把以前那份接过来。
    public static func of(_ link: ServerLink, computer: String?, home: URL = LocalShelf.home) -> LocalShelf {
        let digest = SHA256.hash(data: Data(link.token.utf8)).prefix(8).map { String(format: "%02x", $0) }.joined()
        let old = home.appending(path: "token-\(digest)")
        guard let computer, !computer.isEmpty, computer.allSatisfy({ $0.isASCII && ($0.isLetter || $0.isNumber || $0 == "-") }) else { return LocalShelf(root: old) }
        let own = home.appending(path: "computer-\(computer)")
        if !FileManager.default.fileExists(atPath: own.path(percentEncoded: false)) { try? FileManager.default.moveItem(at: old, to: own) }
        return LocalShelf(root: own)
    }

    /// 连过的每台电脑各一份。
    public static func all(home: URL = LocalShelf.home) -> [LocalShelf] {
        ((try? FileManager.default.contentsOfDirectory(at: home, includingPropertiesForKeys: nil)) ?? []).map(LocalShelf.init)
    }

    private var files: URL { root.appending(path: "files") }
    private func folder(_ id: String) -> URL { files.appending(path: id) }
    public func annotationFolder(_ id: String) -> URL { root.appending(path: "annotations").appending(path: id) }
    private func pdfURL(_ pane: Pane, _ id: String) -> URL { folder(id).appending(path: "\(pane.rawValue).pdf") }
    private var libraryURL: URL { root.appending(path: "library.json") }

    private func prepare(_ id: String) throws {
        try FileManager.default.createDirectory(at: folder(id), withIntermediateDirectories: true)
        var url = files
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        try url.setResourceValues(values)
    }

    public func pdf(_ pane: Pane, of id: String) -> URL? {
        let url = pdfURL(pane, id)
        return FileManager.default.fileExists(atPath: url.path(percentEncoded: false)) ? url : nil
    }

    public func record(of id: String) -> Record {
        (try? JSONDecoder().decode(Record.self, from: Data(contentsOf: folder(id).appending(path: "record.json")))) ?? Record()
    }

    public func update(_ id: String, _ change: (inout Record) -> Void) throws {
        try Self.lock.withLock {
            var record = record(of: id)
            change(&record)
            try prepare(id)
            try JSONEncoder().encode(record).write(to: folder(id).appending(path: "record.json"), options: .atomic)
        }
    }
    private static let lock = NSLock()

    public func reading(of id: String) -> Reading? {
        try? JSONDecoder().decode(Reading.self, from: Data(contentsOf: annotationFolder(id).appending(path: "reading.json")))
    }
    public func keep(_ reading: Reading, of id: String) {
        try? FileManager.default.createDirectory(at: annotationFolder(id), withIntermediateDirectories: true)
        try? JSONEncoder().encode(reading).write(to: annotationFolder(id).appending(path: "reading.json"), options: .atomic)
    }

    public func thumbnail(of id: String) -> Data? { try? Data(contentsOf: folder(id).appending(path: "thumbnail.jpg")) }
    public func keep(thumbnail: Data, of id: String) {
        guard (try? prepare(id)) != nil else { return }
        try? thumbnail.write(to: folder(id).appending(path: "thumbnail.jpg"), options: .atomic)
    }

    private func adopt(_ file: URL, as target: URL, _ id: String) throws {
        try prepare(id)
        if FileManager.default.fileExists(atPath: target.path(percentEncoded: false)) {
            _ = try FileManager.default.replaceItemAt(target, withItemAt: file)
        } else {
            try FileManager.default.moveItem(at: file, to: target)
        }
    }

    /// 把一栏的 PDF 更新到电脑上的那份。返回有没有换新；这本书还没有译文时抛 `NoTranslation`。
    @discardableResult
    public func refresh(_ pane: Pane, of id: String, with client: APIClient) async throws -> Bool {
        switch pane {
        case .source:
            let tag = pdf(.source, of: id) == nil ? nil : record(of: id).sourceTag
            guard case let .file(file, etag) = try await client.pdf(.source, of: id, jobID: nil, etag: tag) else { return false }
            try adopt(file, as: pdfURL(.source, id), id)
            try update(id) { $0.sourceTag = etag }
            return true
        case .translated:
            var reading = try await client.reading(of: id)
            for attempt in 0..<2 {
                guard let job = reading.jobID else { throw NoTranslation() }
                let old = record(of: id)
                let tag = pdf(.translated, of: id) != nil && old.jobID == job ? old.translatedTag : nil
                do {
                    guard case let .file(file, etag) = try await client.pdf(.translated, of: id, jobID: job, etag: tag) else { return false }
                    try adopt(file, as: pdfURL(.translated, id), id)
                    try update(id) {
                        $0.translatedTag = etag
                        $0.jobID = job
                        $0.versionID = reading.versionID
                    }
                    return true
                } catch let APIError.server(404, reason, _) where attempt == 0 && reason == "merged_reading_expired" {
                    // 合并出来的那份过期了，再问一次就有新的。
                    reading = try await client.reading(of: id)
                } catch let APIError.server(404, reason, _) where reason == "not_ready" {
                    throw NoTranslation()
                }
            }
            throw NoTranslation()
        }
    }

    public struct NoTranslation: Error {}

    // MARK: 书单

    public func cachedBooks() -> [Book] { (try? JSONDecoder().decode([Book].self, from: Data(contentsOf: libraryURL))) ?? [] }
    public func keep(books: [Book]) {
        try? FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        try? JSONEncoder().encode(books).write(to: libraryURL, options: .atomic)
    }

    // MARK: 占地方

    public func downloadedBytes() -> Int {
        guard let walk = FileManager.default.enumerator(at: files, includingPropertiesForKeys: [.fileSizeKey]) else { return 0 }
        return walk.reduce(0) { $0 + ((try? ($1 as? URL)?.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0) }
    }

    public func removeDownloads(of id: String) { for pane in Pane.allCases { try? FileManager.default.removeItem(at: pdfURL(pane, id)) } }
    public func removeAllDownloads() { try? FileManager.default.removeItem(at: files) }

    /// 存过批注的书。
    public func annotatedBooks() -> [String] {
        (try? FileManager.default.contentsOfDirectory(atPath: root.appending(path: "annotations").path(percentEncoded: false)))?.filter {
            FileManager.default.fileExists(atPath: annotationFolder($0).appending(path: "annotations.json").path(percentEncoded: false))
        } ?? []
    }
}
