import Foundation
import Observation

/// 存批注要用到的那几个接口；测试里换成假的。
public protocol AnnotationRemote: Sendable {
    func highlights(of id: String) async throws -> [Highlight]
    func notes(of id: String) async throws -> [Note]
    func create(_ highlight: Highlight, in id: String) async throws -> Highlight
    func create(_ note: Note, in id: String) async throws -> Note
    func update(note noteID: String, body: String, in id: String) async throws -> Note
    func delete(highlight highlightID: String, in id: String) async throws
    func delete(note noteID: String, in id: String) async throws
}

extension APIClient: AnnotationRemote {}

/// 一本书的高亮和笔记。
///
/// 手机、平板多半不在电脑旁边，所以**先改本机、马上落盘，再排队传给电脑**：没连上就攒着，连上了按先后传。
/// 本机新建的先用 `local-…` 编号，传上去换成电脑给的；队里后面几件事跟着换。
@MainActor @Observable
public final class AnnotationStore {
    struct Operation: Codable, Equatable {
        enum Kind: String, Codable { case createHighlight, deleteHighlight, createNote, updateNote, deleteNote }
        var id = UUID()
        var kind: Kind
        var target: String
        /// 建的请求发出去过、没等到回音：发的是什么。可能已经建好了，再发之前先按它在电脑上找一找，免得建出两条；
        /// 本机这时已经删掉的，也靠它找到再删。
        /// 改字也留底：存上了但回音丢了，电脑上的「新」字其实是自己上次写的，不是别处改的。
        var sentHighlight: Highlight?
        var sentNote: Note?
        var sent: Bool { sentHighlight != nil || sentNote != nil }
        /// 改笔记：动笔时电脑上的字。传的时候电脑上已经不是它了，说明别处也改过。
        var base: String?
        /// 电脑明确不收的原因。
        var refusal: String?
    }

    struct State: Codable {
        var highlights: [Highlight] = []
        var notes: [Note] = []
        var queue: [Operation] = []
        /// 编号换过的：新编号 → 本机最早那个，单子里认条目用。
        var aliases: [String: String] = [:]
    }

    public let bookID: String
    private let file: URL
    private var state: State
    private var syncing = false
    private var again = false
    /// 正在传的那一件。
    private var flying: UUID?

    /// 上一次和电脑对的结果；nil 是没问题。
    public private(set) var problem: String?
    /// 没能存到这台设备上的原因。和 problem 分开：同步会改写那个，这个要等真存上了才消。
    public private(set) var unsaved: String?
    /// 最近删的一批，撤销用。
    public private(set) var removed: [Annotation] = []

    public init(bookID: String, directory: URL) {
        self.bookID = bookID
        file = directory.appending(path: "annotations.json")
        if let data = try? Data(contentsOf: file) {
            if let saved = try? JSONDecoder().decode(State.self, from: data) {
                state = saved
            } else {
                // 读不懂的不盖掉，挪到一边：里面可能有没传上去的字。
                try? FileManager.default.moveItem(at: file, to: directory.appending(path: "annotations-damaged-\(Int(Date().timeIntervalSince1970)).json"))
                state = State()
            }
        } else {
            state = State()
        }
    }

    public var annotations: [Annotation] {
        buildAnnotations(highlights: state.highlights, notes: state.notes) { self.state.aliases[$0] ?? $0 }
    }

    /// 还没传给电脑的有几件。
    public var pendingCount: Int { state.queue.count }

    /// 这一页这一栏要画的；译文上的只画正在读的那一版。
    public func highlights(pane: Pane, versionID: String?) -> [Highlight] {
        state.highlights.filter { highlight in
            guard highlight.pane == pane else { return false }
            guard pane == .translated, let own = highlight.versionID, let versionID else { return true }
            return own == versionID
        }
    }

    public func annotation(highlightID: String) -> Annotation? {
        annotations.first { $0.highlight?.id == highlightID }
    }

    // MARK: 改

    /// 划一条；同一处划过就返回那条，不再划一份。
    @discardableResult
    public func add(pane: Pane, page: Int, rects: [PageRect], text: String, versionID: String?) -> Annotation? {
        let text = Self.clipped(text.trimmingCharacters(in: .whitespacesAndNewlines), 4000)
        let rects = Array(rects.compactMap(\.clamped).prefix(200))
        guard !text.isEmpty, !rects.isEmpty else { return nil }
        if let same = highlights(pane: pane, versionID: versionID).first(where: { $0.page == page && $0.text.trimmingCharacters(in: .whitespacesAndNewlines) == text }) {
            return annotation(highlightID: same.id)
        }
        let highlight = Highlight(id: Self.localID(), pane: pane, page: page, versionID: pane == .translated ? versionID : nil,
                                  rects: rects, text: text, createdAt: Self.now())
        state.highlights.append(highlight)
        state.queue.append(Operation(kind: .createHighlight, target: highlight.id))
        save()
        return annotation(highlightID: highlight.id)
    }

    /// 存正在写的这一稿；返回存上了没有（空的、没变的不用存，也算）。
    ///
    /// 写字的那张开着的时候，同步照常在跑：这条可能换了编号、被别处改过、甚至删掉了。写的字一定要有地方去：
    /// 没了就按原来的位置重新记一条；别处改过就两份都留。
    /// `final` 是点了「完成」：高亮上的批注清空就是删掉它；中途替它存的时候空着不动（多半是清了准备重写）。
    public func save(_ text: String, in draft: inout NoteDraft, final: Bool) {
        let body = Self.trimmed(text)
        let index = draft.noteID.flatMap { id in state.notes.firstIndex { stable($0.id) == id } }
        guard !body.isEmpty else {
            guard final, draft.onHighlight, let index else { return }
            drop(note: state.notes[index].id)
            draft.noteID = nil
            save()
            return
        }
        guard body != draft.known else { return }
        if let index {
            let note = state.notes[index]
            var next = body
            if note.body != draft.known, note.body != body {
                next = !draft.known.isEmpty && note.body.hasSuffix(draft.known)
                    ? Self.trimmed(String(note.body.dropLast(draft.known.count)) + body)
                    : Self.trimmed("\(note.body)\n\n\(body)")
            }
            if next != note.body {
                state.notes[index].body = next
                // 还没建、还没改上去的，传的时候读的就是最新的字，不用再排一件。
                let waiting = state.queue.contains { $0.target == note.id && ($0.kind == .createNote || $0.kind == .updateNote) && !isFlying($0) }
                if !waiting { state.queue.append(Operation(kind: .updateNote, target: note.id, base: note.body)) }
                retryRefused(note.id)
            }
        } else {
            var note = draft.template
            note.id = Self.localID()
            note.body = body
            note.createdAt = Self.now()
            append(note)
            draft.noteID = note.id
        }
        draft.known = body
        save()
    }

    /// 点了「取消」：中途替它存过的改回去；一开始没有字的，把替它记的那条删掉。
    public func cancel(_ draft: inout NoteDraft) {
        guard draft.known != draft.original else { return }
        if draft.original.isEmpty {
            if let id = draft.noteID, let note = state.notes.first(where: { stable($0.id) == id }) { drop(note: note.id) }
            draft.noteID = nil
            draft.known = ""
            save()
        } else {
            save(draft.original, in: &draft, final: false)
        }
    }

    func stable(_ id: String) -> String { state.aliases[id] ?? id }

    /// 删一条，高亮上的批注跟着删；`undo` 能放回来。
    public func remove(_ entryID: String) {
        guard let entry = annotations.first(where: { $0.id == entryID }) else { return }
        if let note = entry.note { drop(note: note.id) }
        if let highlight = entry.highlight { drop(highlight: highlight.id) }
        removed.append(entry)
        save()
    }

    public func undo() {
        for entry in removed {
            if var highlight = entry.highlight {
                highlight.id = Self.localID()
                state.highlights.append(highlight)
                state.queue.append(Operation(kind: .createHighlight, target: highlight.id))
            }
            if var note = entry.note {
                note.id = Self.localID()
                append(note)
            }
        }
        removed = []
        save()
    }

    public func forgetRemoved() { removed = [] }

    private func append(_ note: Note) {
        state.notes.append(note)
        state.queue.append(Operation(kind: .createNote, target: note.id))
    }

    private func drop(highlight id: String) {
        state.highlights.removeAll { $0.id == id }
        enqueueDelete(.deleteHighlight, id)
    }

    private func drop(note id: String) {
        state.notes.removeAll { $0.id == id }
        enqueueDelete(.deleteNote, id)
    }

    private func enqueueDelete(_ kind: Operation.Kind, _ id: String) {
        let creating = state.queue.first { $0.target == id && ($0.kind == .createHighlight || $0.kind == .createNote) }
        // 没发出去过的直接当没有；发出去过的（正在发、没等到回音）可能已经建好，留着建完再删。
        let neverSent = creating.map { !$0.sent } ?? false
        state.queue.removeAll { $0.target == id && !isFlying($0) && ($0.kind == .updateNote || neverSent) }
        if !neverSent { state.queue.append(Operation(kind: kind, target: id)) }
    }

    private func isFlying(_ operation: Operation) -> Bool {
        flying == operation.id
    }

    private func retryRefused(_ id: String) {
        for index in state.queue.indices where state.queue[index].target == id { state.queue[index].refusal = nil }
    }

    // MARK: 和电脑对

    /// 把攒着的传上去，再把电脑上的读下来。传的当口又改了，接着再来一遍。
    public func sync(with remote: any AnnotationRemote) async {
        guard !syncing else {
            again = true
            return
        }
        syncing = true
        defer { syncing = false }
        repeat {
            again = false
            do {
                try await push(to: remote)
                try await pull(from: remote)
                problem = state.queue.first(where: { $0.refusal != nil }).flatMap(\.refusal).map { "有 \(state.queue.count) 条没传上去：\($0)" }
            } catch is CancellationError {
                return
            } catch let APIError.server(status, reason, message) {
                problem = Self.explain(status, reason, message)
                return
            } catch {
                problem = error.localizedDescription
                return
            }
        } while again
    }

    private func push(to remote: any AnnotationRemote) async throws {
        // 被拒过的每次对都再试一次，这一轮里只试一次。
        for index in state.queue.indices { state.queue[index].refusal = nil }
        while let index = state.queue.firstIndex(where: { $0.refusal == nil }) {
            let operation = state.queue[index]
            flying = operation.id
            defer { flying = nil }
            do {
                switch operation.kind {
                case .createHighlight: try await pushHighlight(operation, remote)
                case .createNote: try await pushNote(operation, remote)
                case .updateNote: try await pushBody(operation, remote)
                case .deleteHighlight: try await ignoringMissing { try await remote.delete(highlight: operation.target, in: bookID) }
                case .deleteNote: try await ignoringMissing { try await remote.delete(note: operation.target, in: bookID) }
                }
                finish(operation)
            } catch let APIError.server(status, reason, message) where (400..<500).contains(status) && status != 408 && status != 429 {
                // 电脑明确不收（这本书在那边没有、数量到顶）：留着、说原因，别的接着传。
                if let index = place(of: operation) {
                    state.queue[index].refusal = Self.explain(status, reason, message)
                    state.queue[index].sentHighlight = nil
                    state.queue[index].sentNote = nil
                }
                save()
            }
        }
    }

    private func ignoringMissing(_ work: () async throws -> Void) async throws {
        do { try await work() } catch APIError.server(404, _, _) { /* 别处已经删了，本来就是要删它 */ }
    }

    private func place(of operation: Operation) -> Int? {
        state.queue.firstIndex { $0.id == operation.id }
    }

    private func finish(_ operation: Operation) {
        if let index = place(of: operation) { state.queue.remove(at: index) }
        save()
    }

    /// 发之前先把发的内容留底并落盘：发完还没等到回音 App 就没了，下次知道要先找一找。
    private func keepCopy(_ operation: Operation, highlight: Highlight? = nil, note: Note? = nil) {
        guard let index = place(of: operation) else { return }
        state.queue[index].sentHighlight = highlight
        state.queue[index].sentNote = note
        save()
    }

    /// 划的那一版译文电脑上已经没有了（书删了重加过）：不记版本再存，总比永远传不上去好。
    private func withoutLostVersion<T: Sendable>(_ item: T, _ version: WritableKeyPath<T, String?>, _ create: (T) async throws -> T) async throws -> T {
        do {
            return try await create(item)
        } catch APIError.server(_, "translation_version_not_in_document", _) {
            var item = item
            item[keyPath: version] = nil
            return try await create(item)
        }
    }

    private func pushHighlight(_ operation: Operation, _ remote: any AnnotationRemote) async throws {
        let mine = state.highlights.first { $0.id == operation.target }
        var result: Highlight?
        if let sent = operation.sentHighlight {
            let known = Set(state.highlights.map(\.id))
            result = try await remote.highlights(of: bookID).first {
                !known.contains($0.id) && $0.pane == sent.pane && $0.page == sent.page && $0.text == sent.text
            }
        }
        if result == nil {
            // 本机已经删了、电脑上也没有：不用建。
            guard let mine else { return }
            keepCopy(operation, highlight: mine)
            result = try await withoutLostVersion(mine, \.versionID) { try await remote.create($0, in: self.bookID) }
        }
        guard let result else { return }
        if let index = state.highlights.firstIndex(where: { $0.id == operation.target }) { state.highlights[index] = result }
        rename(operation.target, to: result.id)
    }

    private func pushNote(_ operation: Operation, _ remote: any AnnotationRemote) async throws {
        let mine = state.notes.first { $0.id == operation.target }
        var result: Note?
        if let sent = operation.sentNote {
            let known = Set(state.notes.map(\.id))
            result = try await remote.notes(of: bookID).first {
                !known.contains($0.id) && $0.pane == sent.pane && $0.page == sent.page && $0.selectedText == sent.selectedText && $0.body == sent.body
            }
        }
        if result == nil {
            guard let mine else { return }
            keepCopy(operation, note: mine)
            result = try await withoutLostVersion(mine, \.versionID) { try await remote.create($0, in: self.bookID) }
        }
        guard let result else { return }
        if let index = state.notes.firstIndex(where: { $0.id == operation.target }) {
            let body = state.notes[index].body
            state.notes[index] = result
            // 传的当口（或者上次没等到回音之后）又改了几个字：留着新的，再排一件改。
            if body != result.body {
                state.notes[index].body = body
                if !state.queue.contains(where: { $0.kind == .updateNote && $0.target == operation.target }) {
                    state.queue.append(Operation(kind: .updateNote, target: operation.target, base: result.body))
                }
            }
        }
        rename(operation.target, to: result.id)
    }

    private func pushBody(_ operation: Operation, _ remote: any AnnotationRemote) async throws {
        let theirs = try await remote.notes(of: bookID).first { $0.id == operation.target }
        guard let index = state.notes.firstIndex(where: { $0.id == operation.target }) else { return }
        guard let theirs else {
            // 别处把它删了，这边改了字：字要紧，重新建一条。
            state.queue.append(Operation(kind: .createNote, target: operation.target))
            return
        }
        // 两边都改了：都留着，电脑上的在前。先并到本机再发，发完没等到回音也不会并第二次。
        if let base = operation.base, theirs.body != base, theirs.body != state.notes[index].body, theirs.body != operation.sentNote?.body {
            state.notes[index].body = Self.trimmed("\(theirs.body)\n\n\(state.notes[index].body)")
        }
        let mine = state.notes[index]
        if let place = place(of: operation) { state.queue[place].base = theirs.body }
        keepCopy(operation, note: mine)
        let result = try await remote.update(note: mine.id, body: mine.body, in: bookID)
        guard let index = state.notes.firstIndex(where: { $0.id == mine.id }) else { return }
        let now = state.notes[index].body
        state.notes[index] = result
        guard now != mine.body else { return }
        // 传的当口又改了：后排的那一件接着传，底稿换成刚存上的。
        state.notes[index].body = now
        if let next = state.queue.firstIndex(where: { $0.kind == .updateNote && $0.target == mine.id && $0.id != operation.id }) {
            state.queue[next].base = result.body
        }
    }

    static func explain(_ status: Int, _ reason: String?, _ message: String) -> String {
        switch (status, reason) {
        case (_, "note_limit"?): "这本书的笔记满 2000 条了"
        case (_, "highlight_limit"?): "这本书的高亮满 5000 条了"
        case (404, _): "电脑上没有这本书"
        default: message
        }
    }

    private func rename(_ old: String, to new: String) {
        guard old != new else { return }
        for index in state.queue.indices where state.queue[index].target == old { state.queue[index].target = new }
        state.aliases[new] = state.aliases[old] ?? old
        state.aliases[old] = nil
    }

    private func pull(from remote: any AnnotationRemote) async throws {
        async let highlightList = remote.highlights(of: bookID)
        async let noteList = remote.notes(of: bookID)
        let (theirHighlights, theirNotes) = try await (highlightList, noteList)
        // 读的当口本机又动过：没传的以本机为准。
        let deleted = Set(state.queue.filter { $0.kind == .deleteHighlight || $0.kind == .deleteNote }.map(\.target))
        let creating = Set(state.queue.filter { $0.kind == .createHighlight || $0.kind == .createNote }.map(\.target))
        let editing = Set(state.queue.filter { $0.kind == .updateNote }.map(\.target))
        state.highlights = theirHighlights.filter { !deleted.contains($0.id) } + state.highlights.filter { creating.contains($0.id) }
        let mine = Dictionary(state.notes.map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
        state.notes = theirNotes.filter { !deleted.contains($0.id) }.map { editing.contains($0.id) ? mine[$0.id] ?? $0 : $0 }
            + state.notes.filter { note in creating.contains(note.id) || (editing.contains(note.id) && !theirNotes.contains { $0.id == note.id }) }
        let alive = Set(state.highlights.map(\.id) + state.notes.map(\.id))
        state.aliases = state.aliases.filter { alive.contains($0.key) }
        save()
    }

    // MARK: 落盘

    private func save() {
        do {
            try FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
            try JSONEncoder().encode(state).write(to: file, options: .atomic)
            unsaved = nil
        } catch {
            unsaved = "批注没能存到这台设备上：\(error.localizedDescription)"
        }
    }

    private static func localID() -> String { "local-\(UUID().uuidString.lowercased())" }
    private static func now() -> String { Date().ISO8601Format() }
    /// 后端的上限是 2 万字。
    private static func trimmed(_ body: String) -> String { clipped(body.trimmingCharacters(in: .whitespacesAndNewlines), 20000) }
    /// 后端按 Unicode 码位数字数，带组合附标的字一个算好几个，不能按 Swift 的字符截。
    private static func clipped(_ text: String, _ limit: Int) -> String {
        text.unicodeScalars.count <= limit ? text : String(String.UnicodeScalarView(text.unicodeScalars.prefix(limit)))
    }
}
