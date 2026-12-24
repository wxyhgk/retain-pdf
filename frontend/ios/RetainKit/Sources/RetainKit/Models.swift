import Foundation

/// 原文 / 译文。
public enum Pane: String, Codable, Sendable, CaseIterable {
    case source, translated
}

/// 一本书（契约 library-documents.v1 的 DocumentRecord，只取用得到的）。
public struct Book: Codable, Identifiable, Hashable, Sendable {
    public var id: String
    public var title: String
    public var pageCount: Int
    public var bytes: Int
    public var activeJobID: String?
    public var readingStatus: String
    public var hasTranslation: Bool
    public var addedAt: String

    enum CodingKeys: String, CodingKey {
        case id = "document_id", title, pageCount = "page_count", bytes, activeJobID = "active_job_id"
        case readingStatus = "reading_status", hasTranslation = "has_translation", addedAt = "added_at"
    }

    public init(id: String, title: String, pageCount: Int = 0, bytes: Int = 0, activeJobID: String? = nil,
                readingStatus: String = "unread", hasTranslation: Bool = false, addedAt: String = "") {
        self.id = id
        self.title = title
        self.pageCount = pageCount
        self.bytes = bytes
        self.activeJobID = activeJobID
        self.readingStatus = readingStatus
        self.hasTranslation = hasTranslation
        self.addedAt = addedAt
    }
}

public struct BookPage: Decodable, Sendable {
    public var documents: [Book]
    public var total: Int
    public var hasMore: Bool
    enum CodingKeys: String, CodingKey { case documents, total, hasMore = "has_more" }
}

/// 一个任务的活态（契约 job-status.v1 的 JobListItemView）。
public struct Job: Decodable, Identifiable, Hashable, Sendable {
    public struct Progress: Decodable, Hashable, Sendable {
        public var current: Int?
        public var total: Int?
        public var percent: Double?
        public var unit: String?
    }
    public struct Stage: Decodable, Hashable, Sendable {
        public var displayStage: String?
        public var progress: Progress
        enum CodingKeys: String, CodingKey { case displayStage = "display_stage", progress }
    }
    public struct Failure: Decodable, Hashable, Sendable {
        public var summary: String
        public var suggestion: String?
    }

    public var id: String
    public var status: String
    public var workflow: String
    public var stage: Stage?
    public var failure: Failure?
    enum CodingKeys: String, CodingKey { case id = "job_id", status, workflow, stage = "stage_snapshot", failure }

    public var isActive: Bool { status == "queued" || status == "running" }

    /// 0–1；说不准的是 nil。
    public var fraction: Double? {
        guard let progress = stage?.progress else { return nil }
        if let percent = progress.percent { return min(max(percent / 100, 0), 1) }
        guard let current = progress.current, let total = progress.total, total > 0 else { return nil }
        return min(max(Double(current) / Double(total), 0), 1)
    }

    public var label: String {
        switch status {
        case "queued": return "排队中"
        case "running":
            switch stage?.displayStage {
            case let name? where name.contains("ocr"): return "识别中"
            case let name? where name.contains("render"): return "排版中"
            case let name? where name.contains("translat"): return "翻译中"
            default: return "处理中"
            }
        case "failed": return "没翻成"
        case "canceled": return "已取消"
        default: return ""
        }
    }
}

struct JobPage: Decodable { var items: [Job] }

/// 打开哪个任务的译文（DocumentReadingView）。
public struct Reading: Codable, Equatable, Sendable {
    public var jobID: String?
    public var versionID: String?
    enum CodingKeys: String, CodingKey { case jobID = "job_id", versionID = "version_id" }
}

struct Versions: Decodable {
    struct Version: Decodable {
        var id: String
        var jobIDs: [String]
        enum CodingKeys: String, CodingKey { case id = "version_id", jobIDs = "job_ids" }
    }
    var current: String?
    var versions: [Version]
    enum CodingKeys: String, CodingKey { case current = "current_version_id", versions }
}

public struct Upload: Decodable, Sendable {
    public var documentID: String
    public var filename: String
    public var pageCount: Int
    enum CodingKeys: String, CodingKey { case documentID = "document_id", filename, pageCount = "page_count" }
}

/// 页上的一个框：这一页宽高的比例（0–1），原点在左上角。
public struct PageRect: Codable, Hashable, Sendable {
    public var x, y, w, h: Double
    public init(x: Double, y: Double, w: Double, h: Double) {
        self.x = x
        self.y = y
        self.w = w
        self.h = h
    }

    /// 收进 0–1；后端对越界的框整条拒收。没有面积的是 nil。
    public var clamped: PageRect? {
        let left = min(max(x, 0), 1), top = min(max(y, 0), 1)
        let right = min(max(x + w, 0), 1), bottom = min(max(y + h, 0), 1)
        guard right > left, bottom > top else { return nil }
        return PageRect(x: left, y: top, w: right - left, h: bottom - top)
    }
}

public struct PagePoint: Codable, Hashable, Sendable {
    public var x, y: Double
    public init(x: Double, y: Double) {
        self.x = x
        self.y = y
    }
}

/// 一条高亮（契约 reader-highlights.v1）。
public struct Highlight: Codable, Identifiable, Hashable, Sendable {
    public var id: String
    public var pane: Pane
    public var page: Int
    public var versionID: String?
    public var itemID: String?
    public var rects: [PageRect]
    public var text: String
    public var color: String
    public var createdAt: String
    enum CodingKeys: String, CodingKey {
        case id = "highlight_id", pane, page, versionID = "translation_version_id", itemID = "item_id", rects, text, color, createdAt = "created_at"
    }

    public init(id: String, pane: Pane, page: Int, versionID: String? = nil, itemID: String? = nil, rects: [PageRect],
                text: String, color: String = "yellow", createdAt: String = "") {
        self.id = id
        self.pane = pane
        self.page = page
        self.versionID = versionID
        self.itemID = itemID
        self.rects = rects
        self.text = text
        self.color = color
        self.createdAt = createdAt
    }
}

/// 一条笔记（契约 reader-notes.v1）。高亮上的批注也是笔记，见 Annotations.swift。
public struct Note: Codable, Identifiable, Hashable, Sendable {
    public var id: String
    public var pane: Pane
    public var page: Int
    public var versionID: String?
    public var itemID: String?
    public var point: PagePoint?
    public var selectedText: String
    public var body: String
    public var conversationID: String?
    public var messageID: String?
    public var createdAt: String
    enum CodingKeys: String, CodingKey {
        case id = "note_id", pane, page, versionID = "translation_version_id", itemID = "item_id", point
        case selectedText = "selected_text", body, conversationID = "conversation_id", messageID = "message_id", createdAt = "created_at"
    }

    public init(id: String, pane: Pane, page: Int, versionID: String? = nil, itemID: String? = nil, point: PagePoint? = nil,
                selectedText: String = "", body: String, conversationID: String? = nil, messageID: String? = nil, createdAt: String = "") {
        self.id = id
        self.pane = pane
        self.page = page
        self.versionID = versionID
        self.itemID = itemID
        self.point = point
        self.selectedText = selectedText
        self.body = body
        self.conversationID = conversationID
        self.messageID = messageID
        self.createdAt = createdAt
    }
}
