import Foundation

/// 批注单子里的一条：高亮（带不带批注）或者单独的笔记。
///
/// 规则和网页阅读页一样（frontend/packages/reader/src/shared/content/reader-annotations.ts），两边要一起改：
/// 后端的高亮没有写字的地方，高亮上的批注是一条同页、同栏、选中的字一样、不是从对话存下来的笔记。
public struct Annotation: Identifiable, Hashable, Sendable {
    public var highlight: Highlight?
    public var note: Note?

    /// 一条批注从写到传上去编号会换，单子里认它用的编号不跟着换：由 AnnotationStore 给。
    public var id: String
    public var page: Int { highlight?.page ?? note?.page ?? 1 }
    public var pane: Pane { highlight?.pane ?? note?.pane ?? .source }
    public var y: Double { highlight?.rects.first?.y ?? note?.point?.y ?? 0 }
    public var quote: String { compact(highlight?.text ?? note?.selectedText ?? "") }
    public var body: String { note?.body ?? "" }
}

func compact(_ text: String) -> String {
    text.split(whereSeparator: \.isWhitespace).joined(separator: " ")
}

public func comments(_ note: Note, on highlight: Highlight) -> Bool {
    let quote = compact(note.selectedText)
    guard note.conversationID == nil, note.messageID == nil, !quote.isEmpty, note.page == highlight.page, note.pane == highlight.pane,
          quote == compact(highlight.text) else { return false }
    if let a = note.versionID, let b = highlight.versionID, a != b { return false }
    return true
}

public func buildAnnotations(highlights: [Highlight], notes: [Note], stableID: (String) -> String = { $0 }) -> [Annotation] {
    var taken = Set<String>()
    var list = highlights.map { highlight in
        let note = notes.first { !taken.contains($0.id) && comments($0, on: highlight) }
        if let note { taken.insert(note.id) }
        return Annotation(highlight: highlight, note: note, id: stableID(highlight.id))
    }
    list += notes.filter { !taken.contains($0.id) }.map { Annotation(highlight: nil, note: $0, id: stableID($0.id)) }
    func at(_ entry: Annotation) -> String { entry.highlight?.createdAt ?? entry.note?.createdAt ?? "" }
    return list.sorted { ($0.page, $0.y, at($0), $0.id) < ($1.page, $1.y, at($1), $1.id) }
}

/// 书上的字和自己写的都搜，不分大小写；空格隔开的几个词都要有。
public func filterAnnotations(_ list: [Annotation], query: String) -> [Annotation] {
    let words = query.lowercased().split(whereSeparator: \.isWhitespace)
    guard !words.isEmpty else { return list }
    return list.filter { entry in
        let text = "\(entry.quote)\n\(entry.body)".lowercased()
        return words.allSatisfy { text.contains($0) }
    }
}

public func groupByPage(_ list: [Annotation]) -> [(page: Int, items: [Annotation])] {
    var groups: [(page: Int, items: [Annotation])] = []
    for entry in list {
        if groups.last?.page == entry.page { groups[groups.count - 1].items.append(entry) }
        else { groups.append((entry.page, [entry])) }
    }
    return groups
}

/// 去掉 AI 回答带来的出处记号 [[段号#句号]]，出了阅读页没有用。
public func withoutCitations(_ body: String) -> String {
    body.replacingOccurrences(of: #"\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]"#, with: "", options: .regularExpression)
        .trimmingCharacters(in: .whitespacesAndNewlines)
}

public func annotationsMarkdown(_ list: [Annotation], title: String) -> String {
    guard !list.isEmpty else { return "" }
    var parts = title.isEmpty ? [] : ["# \(title)"]
    for group in groupByPage(list) {
        parts.append("## 第 \(group.page) 页")
        for entry in group.items {
            if !entry.quote.isEmpty { parts.append("> \(entry.quote)\(entry.pane == .translated ? "（译文）" : "")") }
            let body = withoutCitations(entry.body)
            if !body.isEmpty { parts.append(body) }
        }
    }
    return parts.joined(separator: "\n\n") + "\n"
}
