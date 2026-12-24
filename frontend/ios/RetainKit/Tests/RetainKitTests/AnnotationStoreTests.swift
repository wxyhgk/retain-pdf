import Foundation
import Testing
@testable import RetainKit

/// 假电脑：能断网、能「存上了但回音丢了」、能卡住等着。
@MainActor final class FakeDesktop: AnnotationRemote {
    var highlightList: [Highlight] = []
    var noteList: [Note] = []
    var offline = false
    var loseReply = 0
    var refuse: APIError?
    var during: (() -> Void)?
    private var count = 0
    var calls: [String] = []

    private func enter(_ name: String) async throws {
        calls.append(name)
        await Task.yield()
        if offline { throw APIError.unreachable }
        if let hook = during { during = nil; hook() }
    }
    private func reply() throws {
        if loseReply > 0 { loseReply -= 1; throw APIError.unreachable }
    }
    func highlights(of id: String) async throws -> [Highlight] { try await enter("listH"); return highlightList }
    func notes(of id: String) async throws -> [Note] { try await enter("listN"); return noteList }
    func create(_ highlight: Highlight, in id: String) async throws -> Highlight {
        try await enter("createH")
        if let refuse { throw refuse }
        count += 1
        var saved = highlight
        saved.id = "hl-\(count)"
        highlightList.append(saved)
        try reply()
        return saved
    }
    func create(_ note: Note, in id: String) async throws -> Note {
        try await enter("createN")
        if let refuse { throw refuse }
        count += 1
        var saved = note
        saved.id = "note-\(count)"
        noteList.append(saved)
        try reply()
        return saved
    }
    func update(note noteID: String, body: String, in id: String) async throws -> Note {
        try await enter("update")
        guard let index = noteList.firstIndex(where: { $0.id == noteID }) else { throw APIError.server(status: 404, reason: nil, message: "gone") }
        noteList[index].body = body
        try reply()
        return noteList[index]
    }
    func delete(highlight highlightID: String, in id: String) async throws {
        try await enter("deleteH")
        guard highlightList.contains(where: { $0.id == highlightID }) else { throw APIError.server(status: 404, reason: nil, message: "gone") }
        highlightList.removeAll { $0.id == highlightID }
    }
    func delete(note noteID: String, in id: String) async throws {
        try await enter("deleteN")
        guard noteList.contains(where: { $0.id == noteID }) else { throw APIError.server(status: 404, reason: nil, message: "gone") }
        noteList.removeAll { $0.id == noteID }
    }
}

@MainActor struct AnnotationStoreTests {
    let folder = FileManager.default.temporaryDirectory.appending(path: "retainkit-\(UUID().uuidString)")
    let desktop = FakeDesktop()
    let rect = PageRect(x: 0.1, y: 0.2, w: 0.3, h: 0.02)

    func open() -> AnnotationStore { AnnotationStore(bookID: "book", directory: folder) }
    func mark(_ store: AnnotationStore, _ text: String, page: Int = 1) -> Annotation {
        store.add(pane: .source, page: page, rects: [rect], text: text, versionID: nil)!
    }

    @Test func 离线划的写的_重开还在_连上就传() async {
        desktop.offline = true
        let store = open()
        let entry = mark(store, "离子")
        store.write("要核对", on: entry.id)
        store.jot("略读", pane: .source, page: 3, versionID: nil)
        await store.sync(with: desktop)
        #expect(store.problem != nil)
        let reopened = open()
        #expect(reopened.annotations.map(\.body) == ["要核对", "略读"])
        #expect(reopened.pendingCount == 3)
        desktop.offline = false
        await reopened.sync(with: desktop)
        #expect(reopened.pendingCount == 0)
        #expect(reopened.problem == nil)
        #expect(desktop.noteList.map(\.body) == ["要核对", "略读"])
        #expect(desktop.noteList[0].selectedText == "离子")
        #expect(reopened.annotations.count == 2)
        #expect(reopened.annotations[0].id == entry.id, "传上去以后单子里还是同一条")
    }

    @Test func 回音丢了_再传不建第二份() async {
        let store = open()
        let entry = mark(store, "离子")
        desktop.loseReply = 1
        await store.sync(with: desktop)
        store.write("批注", on: entry.id)
        desktop.loseReply = 1
        await open().sync(with: desktop)
        await open().sync(with: desktop)
        let last = open()
        await last.sync(with: desktop)
        #expect(desktop.highlightList.count == 1)
        #expect(desktop.noteList.count == 1)
        #expect(last.annotations.count == 1)
        #expect(last.pendingCount == 0)
    }

    @Test func 回音丢了_接着改字_存成最后那一版() async {
        let store = open()
        store.jot("第一版", pane: .source, page: 1, versionID: nil)
        desktop.loseReply = 1
        await store.sync(with: desktop)
        store.write("第二版", on: store.annotations[0].id)
        await store.sync(with: desktop)
        #expect(desktop.noteList.map(\.body) == ["第二版"])
        #expect(store.annotations.map(\.body) == ["第二版"])
    }

    @Test func 回音丢了_接着删掉_不会又冒出来() async {
        let store = open()
        let entry = mark(store, "离子")
        desktop.loseReply = 1
        await store.sync(with: desktop)
        store.remove(entry.id)
        await store.sync(with: desktop)
        #expect(desktop.highlightList.isEmpty)
        #expect(store.annotations.isEmpty)
        #expect(store.pendingCount == 0)
    }

    @Test func 没传过就删_不打扰电脑() async {
        let store = open()
        let entry = mark(store, "离子")
        store.write("批注", on: entry.id)
        store.remove(entry.id)
        #expect(store.pendingCount == 0)
        await store.sync(with: desktop)
        #expect(!desktop.calls.contains { $0.hasPrefix("create") || $0.hasPrefix("delete") })
    }

    @Test func 正在传的时候接着写_正在传的时候删() async {
        let store = open()
        store.jot("先写", pane: .source, page: 1, versionID: nil)
        let id = store.annotations[0].id
        desktop.during = { store.write("先写，再写", on: id) }
        await store.sync(with: desktop)
        #expect(desktop.noteList.map(\.body) == ["先写，再写"])
        #expect(store.annotations.map(\.body) == ["先写，再写"])

        store.write("改一次", on: id)
        desktop.during = { store.write("改两次", on: id) }
        await store.sync(with: desktop)
        #expect(desktop.noteList.map(\.body) == ["改两次"])

        let entry = mark(store, "离子")
        desktop.during = { store.remove(entry.id) }
        await store.sync(with: desktop)
        #expect(desktop.highlightList.isEmpty)
        #expect(store.pendingCount == 0)
    }

    @Test func 两边都改了_都留着() async {
        let store = open()
        store.jot("原来", pane: .source, page: 1, versionID: nil)
        await store.sync(with: desktop)
        store.write("平板写的", on: store.annotations[0].id)
        desktop.noteList[0].body = "电脑写的"
        await store.sync(with: desktop)
        #expect(desktop.noteList.map(\.body) == ["电脑写的\n\n平板写的"])
        #expect(store.annotations.map(\.body) == ["电脑写的\n\n平板写的"])
    }

    @Test func 电脑上删了_这边改了字_字不丢() async {
        let store = open()
        store.jot("原来", pane: .source, page: 1, versionID: nil)
        await store.sync(with: desktop)
        store.write("改过", on: store.annotations[0].id)
        desktop.noteList = []
        await store.sync(with: desktop)
        #expect(desktop.noteList.map(\.body) == ["改过"])
        #expect(store.pendingCount == 0)
    }

    @Test func 电脑上加的删的_同步下来() async {
        let store = open()
        _ = mark(store, "离子")
        await store.sync(with: desktop)
        desktop.highlightList = [Highlight(id: "hl-9", pane: .source, page: 2, rects: [rect], text: "电脑划的")]
        await store.sync(with: desktop)
        #expect(store.annotations.map(\.quote) == ["电脑划的"])
    }

    @Test func 电脑不收的_留着说原因_别的照传() async {
        let store = open()
        _ = mark(store, "离子")
        desktop.refuse = .server(status: 409, reason: "highlight_limit", message: "limit")
        await store.sync(with: desktop)
        #expect(store.pendingCount == 1)
        #expect(store.problem?.contains("满 5000 条") == true)
        #expect(store.annotations.count == 1)
        desktop.refuse = nil
        await store.sync(with: desktop)
        #expect(store.pendingCount == 0)
        #expect(store.problem == nil)
    }

    @Test func 删带批注的高亮_撤销两样都回来() async {
        let store = open()
        let entry = mark(store, "离子")
        store.write("批注", on: entry.id)
        await store.sync(with: desktop)
        store.remove(entry.id)
        await store.sync(with: desktop)
        #expect(desktop.highlightList.isEmpty && desktop.noteList.isEmpty)
        store.undo()
        await store.sync(with: desktop)
        #expect(desktop.highlightList.count == 1)
        #expect(store.annotations.map(\.body) == ["批注"])
    }

    @Test func 清空批注只删批注_高亮留着_单独的笔记清空不算() async {
        let store = open()
        let entry = mark(store, "离子")
        store.write("批注", on: entry.id)
        store.write("  ", on: entry.id)
        #expect(store.annotations.map(\.body) == [""])
        store.jot("笔记", pane: .source, page: 2, versionID: nil)
        store.write("", on: store.annotations[1].id)
        #expect(store.annotations[1].body == "笔记")
    }

    @Test func 本机文件坏了_不盖掉_挪到一边() throws {
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        try Data("坏的".utf8).write(to: folder.appending(path: "annotations.json"))
        #expect(open().annotations.isEmpty)
        let names = try FileManager.default.contentsOfDirectory(atPath: folder.path(percentEncoded: false))
        #expect(names.contains { $0.hasPrefix("annotations-damaged") })
    }

    /// 随便来：随机划、写、删、断网、丢回音，最后连上，两边一样、写的字一个不少。
    @Test(arguments: 0..<20) func 随机乱来_最后两边一致(seed: UInt64) async {
        var random = Seeded(state: seed &+ 1)
        var store = open()
        var expected: [String: String] = [:]
        for step in 0..<60 {
            desktop.offline = Int.random(in: 0..<3, using: &random) == 0
            if Int.random(in: 0..<5, using: &random) == 0 { desktop.loseReply = 1 }
            let list = store.annotations
            switch Int.random(in: 0..<6, using: &random) {
            case 0, 1: let entry = mark(store, "字\(step)", page: 1 + step % 4); expected[entry.id] = ""
            case 2: if let entry = list.randomElement(using: &random) { store.write("批注\(step)", on: entry.id); expected[entry.id] = "批注\(step)" }
            case 3: if let entry = list.randomElement(using: &random) { store.remove(entry.id); expected[entry.id] = nil }
            case 4: store = open()
            default: await store.sync(with: desktop)
            }
            // 重开以后编号可能换过（换过的在文件里记着），按现在的单子对一遍。
            #expect(Dictionary(uniqueKeysWithValues: store.annotations.map { ($0.id, $0.body) }) == expected)
        }
        desktop.offline = false
        desktop.loseReply = 0
        await store.sync(with: desktop)
        #expect(store.pendingCount == 0)
        #expect(Dictionary(uniqueKeysWithValues: store.annotations.map { ($0.id, $0.body) }) == expected)
        let theirs = buildAnnotations(highlights: desktop.highlightList, notes: desktop.noteList)
        #expect(theirs.map(\.body).sorted() == expected.values.sorted())
    }
}

struct Seeded: RandomNumberGenerator {
    var state: UInt64
    mutating func next() -> UInt64 {
        state &+= 0x9E37_79B9_7F4A_7C15
        var z = state
        z = (z ^ (z >> 30)) &* 0xBF58_476D_1CE4_E5B9
        z = (z ^ (z >> 27)) &* 0x94D0_49BB_1331_11EB
        return z ^ (z >> 31)
    }
}
