import Foundation

/// 正在写的一稿。打开写字的那张时照当时的样子记下来，之后不再看单子里的那条：它随时可能被同步换掉、删掉。
public struct NoteDraft: Identifiable, Hashable, Sendable {
    public let id = UUID()
    /// 打开时的字，「取消」回到它。
    public let original: String
    /// 写在哪段字上；单独的笔记可能没有。
    public let quote: String
    public let page: Int
    /// 写在高亮上的（清空等于删掉批注）；单独的笔记不是。
    let onHighlight: Bool
    /// 这条没了、或者还没建过：照它记一条。
    let template: Note
    /// 存在哪一条里（不跟着换的那个编号）。
    var noteID: String?
    /// 上次存进去的字。
    var known: String

    /// 写一条已有的（高亮上的批注、单独的笔记）。
    @MainActor public init(_ entry: Annotation, in store: AnnotationStore) {
        original = entry.body.trimmingCharacters(in: .whitespacesAndNewlines)
        known = original
        quote = entry.quote
        page = entry.page
        onHighlight = entry.highlight != nil
        noteID = entry.note.map { store.stable($0.id) }
        if let highlight = entry.highlight {
            template = Note(id: "", pane: highlight.pane, page: highlight.page, versionID: highlight.versionID, itemID: highlight.itemID,
                            point: highlight.rects.first.map { PagePoint(x: $0.x, y: $0.y) }, selectedText: highlight.text, body: "")
        } else {
            template = entry.note ?? Note(id: "", pane: entry.pane, page: entry.page, body: "")
        }
    }

    /// 给这一页新记一条。
    public init(pane: Pane, page: Int, versionID: String?) {
        original = ""
        known = ""
        quote = ""
        self.page = page
        onHighlight = false
        template = Note(id: "", pane: pane, page: page, versionID: pane == .translated ? versionID : nil, body: "")
    }
}
