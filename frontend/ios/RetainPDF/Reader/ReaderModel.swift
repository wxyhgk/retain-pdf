import Foundation
import Observation
import PDFKit
import RetainKit
import UIKit

@Observable
final class ReaderModel {
    enum Mode: String, CaseIterable {
        case source, translated, compare
        var title: String {
            switch self {
            case .source: "原文"
            case .translated: "译文"
            case .compare: "对照"
            }
        }
        var panes: [Pane] {
            switch self {
            case .source: [.source]
            case .translated: [.translated]
            case .compare: [.source, .translated]
            }
        }
    }

    enum Content {
        case loading
        case ready(PaneDocument)
        case untranslated
        case failed(String)
    }

    /// 在写哪一条：已有的一条，或者给某一页新记的。
    enum Target: Identifiable, Hashable {
        case entry(String)
        case page(Pane, Int, String?)
        var id: Self { self }
    }

    let book: Book
    let notes: AnnotationStore
    private let app: AppModel
    private(set) var contents: [Pane: Content] = [.source: .loading, .translated: .loading]
    var mode: Mode { didSet { remember() } }
    var writing: Target?
    private(set) var page: Int
    @ObservationIgnored private(set) var position: LocalShelf.Position
    @ObservationIgnored private var views: [Pane: Weak] = [:]
    @ObservationIgnored private var remembering: Task<Void, Never>?
    private struct Weak { weak var view: ReaderPDFView? }

    init(book: Book, app: AppModel) {
        self.book = book
        self.app = app
        notes = app.annotations(of: book.id)
        let record = app.shelf.record(of: book.id)
        position = record.position ?? LocalShelf.Position(page: 1, y: 0)
        page = position.page
        mode = record.mode.flatMap(Mode.init) ?? (book.hasTranslation ? .translated : .source)
        for pane in Pane.allCases { openLocal(pane) }
    }

    // MARK: 文件

    @discardableResult
    private func openLocal(_ pane: Pane) -> Bool {
        guard let url = app.shelf.pdf(pane, of: book.id),
              let content = PaneDocument(url: url, versionID: pane == .translated ? app.shelf.record(of: book.id).versionID : nil) else { return false }
        contents[pane] = .ready(content)
        return true
    }

    /// 本机有的先看，再问电脑有没有新的；先要眼前这一栏，另一栏接着下，出了门两栏都能看。
    func load() async {
        app.sync(notes)
        let first = mode.panes
        for pane in first + Pane.allCases.filter({ !first.contains($0) }) { await load(pane) }
    }

    func load(_ pane: Pane) async {
        guard let client = app.client else { return }
        let have = if case .ready = contents[pane] { true } else { false }
        if !have { contents[pane] = .loading }
        do {
            if try await app.shelf.refresh(pane, of: book.id, with: client) || !have, !openLocal(pane) {
                contents[pane] = .failed("这份 PDF 打不开。")
            }
        } catch is LocalShelf.NoTranslation {
            if !have { contents[pane] = .untranslated }
        } catch is CancellationError {
            // 关掉了阅读页。
        } catch {
            // 本机有一份就接着看，不打扰。
            if !have { contents[pane] = .failed(error.localizedDescription) }
        }
    }

    var versionID: String? {
        if case let .ready(content) = contents[.translated] { content.versionID } else { nil }
    }

    var pageCount: Int {
        for pane in mode.panes { if case let .ready(content) = contents[pane] { return content.document.pageCount } }
        return book.pageCount
    }

    // MARK: 位置

    func attach(_ view: ReaderPDFView) { views[view.pane] = Weak(view: view) }

    func moved(_ view: ReaderPDFView, _ position: LocalShelf.Position, byHand: Bool) {
        // 对照时另一栏是跟着动的，它报的位置不算。
        guard byHand || mode != .compare || view.pane == .source else { return }
        self.position = position
        if page != position.page { page = position.page }
        if byHand, mode == .compare { for (pane, other) in views where pane != view.pane { other.view?.go(to: position) } }
        remember()
    }

    func go(to position: LocalShelf.Position) {
        self.position = position
        page = position.page
        for (pane, entry) in views where mode.panes.contains(pane) { entry.view?.go(to: position) }
        remember()
    }

    func jump(to entry: Annotation) {
        if !mode.panes.contains(entry.pane) { mode = entry.pane == .source ? .source : .translated }
        go(to: LocalShelf.Position(page: entry.page, y: max(entry.y - 0.08, 0)))
    }

    private func remember() {
        remembering?.cancel()
        remembering = Task {
            guard (try? await Task.sleep(for: .milliseconds(600))) != nil else { return }
            save()
        }
    }

    func save() {
        try? app.shelf.update(book.id) {
            $0.position = position
            $0.mode = mode.rawValue
        }
    }

    // MARK: 批注

    func highlights(_ pane: Pane) -> [Highlight] { notes.highlights(pane: pane, versionID: pane == .translated ? versionID : nil) }

    func selected(_ action: ReaderPDFView.SelectionAction, _ parts: [Selected], pane: Pane) {
        let entries = parts.compactMap { notes.add(pane: pane, page: $0.page, rects: $0.rects, text: $0.text, versionID: versionID) }
        changed()
        if action == .comment, let first = entries.first { writing = .entry(first.id) }
    }

    func tapped(_ action: ReaderPDFView.HighlightAction, _ highlight: Highlight) {
        // 菜单开着的时候可能刚传完、编号换了，按内容再找一次。
        guard let entry = notes.annotation(highlightID: highlight.id)
            ?? notes.annotations.first(where: { $0.highlight?.rects == highlight.rects && $0.page == highlight.page && $0.pane == highlight.pane }) else { return }
        switch action {
        case .comment: writing = .entry(entry.id)
        case .copy: UIPasteboard.general.string = highlight.text
        case .delete: remove(entry)
        }
    }

    func remove(_ entry: Annotation) {
        notes.remove(entry.id)
        changed()
    }

    func undo() {
        notes.undo()
        changed()
    }

    func jotHere() { writing = .page(mode.panes[0], page, mode.panes[0] == .translated ? versionID : nil) }

    func changed() { app.sync(notes) }

    // MARK: 翻译

    var job: Job? { app.job(of: app.current(book)) }
    var submitting: Bool { app.submitting.contains(book.id) }
    func translate() async { await app.translate(app.current(book)) }
}
