import PDFKit
import RetainKit
import SwiftUI

/// 打开着的一份 PDF 和画在上面的高亮。高亮只画在内存里，不写进文件。
final class PaneDocument {
    let document: PDFDocument
    let versionID: String?
    private var drawn: [String: (highlight: Highlight, mark: PDFAnnotation, page: PDFPage)] = [:]

    init?(url: URL, versionID: String?) {
        guard let document = PDFDocument(url: url), document.pageCount > 0 else { return nil }
        self.document = document
        self.versionID = versionID
    }

    static func geometry(_ page: PDFPage) -> PageGeometry { PageGeometry(cropBox: page.bounds(for: .cropBox), rotation: page.rotation) }

    func page(_ number: Int) -> PDFPage? {
        document.page(at: min(max(number, 1), document.pageCount) - 1)
    }

    func draw(_ highlights: [Highlight]) {
        let wanted = Dictionary(highlights.map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
        for (id, entry) in drawn where wanted[id]?.rects != entry.highlight.rects {
            entry.page.removeAnnotation(entry.mark)
            drawn[id] = nil
        }
        for highlight in highlights where drawn[highlight.id] == nil {
            guard highlight.page <= document.pageCount, let page = page(highlight.page) else { continue }
            let geometry = Self.geometry(page)
            let rects = highlight.rects.map { geometry.page($0) }
            guard var bounds = rects.first else { continue }
            for rect in rects { bounds = bounds.union(rect) }
            let mark = PDFAnnotation(bounds: bounds, forType: .highlight, withProperties: nil)
            mark.color = UIColor(red: 1, green: 0.84, blue: 0.2, alpha: 0.55)
            mark.quadrilateralPoints = rects.flatMap { rect in
                [CGPoint(x: rect.minX, y: rect.maxY), CGPoint(x: rect.maxX, y: rect.maxY), CGPoint(x: rect.minX, y: rect.minY), CGPoint(x: rect.maxX, y: rect.minY)]
                    .map { NSValue(cgPoint: CGPoint(x: $0.x - bounds.minX, y: $0.y - bounds.minY)) }
            }
            page.addAnnotation(mark)
            drawn[highlight.id] = (highlight, mark, page)
        }
    }

    /// 点在哪条高亮上；后划的盖在上面，先找它。
    func highlight(at point: PagePoint, page number: Int) -> Highlight? {
        let slack = 0.004
        return drawn.values.map(\.highlight).filter { highlight in
            highlight.page == number && highlight.rects.contains {
                point.x >= $0.x - slack && point.x <= $0.x + $0.w + slack && point.y >= $0.y - slack && point.y <= $0.y + $0.h + slack
            }
        }.max { $0.createdAt < $1.createdAt }
    }
}

/// 选中的字在某一页上的那部分。
struct Selected {
    var page: Int
    var rects: [PageRect]
    var text: String
}

final class ReaderPDFView: PDFView, UIEditMenuInteractionDelegate {
    enum SelectionAction { case highlight, comment }
    enum HighlightAction { case comment, copy, delete }

    var pane = Pane.source
    var content: PaneDocument?
    var onSelection: ((SelectionAction, [Selected]) -> Void)?
    var onHighlight: ((HighlightAction, Highlight) -> Void)?
    /// 屏幕上沿对着哪；第二个参数是不是手指推的（不是的话别去带另一栏）。
    var onMove: ((LocalShelf.Position, Bool) -> Void)?
    var place = LocalShelf.Position(page: 1, y: 0)

    private var watching: NSKeyValueObservation?
    private var laidOut = CGSize.zero
    /// 排好版、回到该在的地方之后才认滚动；排版过程中的跳动不是读的人动的。
    private var steady = false
    private var waiting = false
    private var tapped: Highlight?
    private lazy var highlightMenu = UIEditMenuInteraction(delegate: self)

    private var scroller: UIScrollView? { subviews.compactMap { $0 as? UIScrollView }.first }

    func prepare() {
        displayDirection = .vertical
        displaysPageBreaks = true
        backgroundColor = .secondarySystemBackground
        pageShadowsEnabled = false
        let tap = UITapGestureRecognizer(target: self, action: #selector(tap(_:)))
        tap.cancelsTouchesInView = false
        tap.delegate = self
        addGestureRecognizer(tap)
        addInteraction(highlightMenu)
    }

    func show(_ content: PaneDocument, at position: LocalShelf.Position) {
        steady = false
        self.content = content
        place = position
        document = content.document
        watching = scroller?.observe(\.contentOffset) { [weak self] scroller, _ in
            MainActor.assumeIsolated { self?.moved(scroller) }
        }
        settle()
    }

    func spread(_ two: Bool) {
        let mode: PDFDisplayMode = two ? .twoUpContinuous : .singlePageContinuous
        guard displayMode != mode else { return }
        steady = false
        displayMode = mode
        settle()
    }

    override func layoutSubviews() {
        let resized = bounds.size != laidOut
        if resized { steady = false }
        super.layoutSubviews()
        if resized { settle() }
    }

    /// 转屏、分屏、换单双页：重新占满宽，回到原来读的地方。
    private func settle() {
        steady = false
        guard !waiting, bounds.width > 0 else { return }
        waiting = true
        DispatchQueue.main.async { [self] in
            waiting = false
            laidOut = bounds.size
            layoutDocumentView()
            let fit = scaleFactorForSizeToFit
            if fit > 0 {
                minScaleFactor = fit
                maxScaleFactor = fit * 6
                scaleFactor = fit
            }
            layoutIfNeeded()
            go(to: place)
            steady = true
            onMove?(place, false)
        }
    }

    // MARK: 位置

    private var top: CGFloat { scroller?.adjustedContentInset.top ?? 0 }

    private func moved(_ scroller: UIScrollView) {
        guard steady, let now = currentPlace() else { return }
        place = now
        onMove?(now, scroller.isTracking || scroller.isDecelerating || scroller.isZooming)
    }

    private func currentPlace() -> LocalShelf.Position? {
        let point = CGPoint(x: bounds.midX - 1, y: top + 1)
        guard let document, let page = page(for: point, nearest: true) else { return nil }
        let y = PaneDocument.geometry(page).fraction(convert(point, to: page)).y
        return LocalShelf.Position(page: document.index(for: page) + 1, y: min(max(y, 0), 1))
    }

    func go(to position: LocalShelf.Position) {
        place = position
        guard let scroller, let page = content?.page(position.page) else { return }
        let point = convert(PaneDocument.geometry(page).page(PagePoint(x: 0, y: position.y)), from: page)
        let lowest = max(-scroller.adjustedContentInset.top, scroller.contentSize.height - scroller.bounds.height + scroller.adjustedContentInset.bottom)
        let y = min(max(scroller.contentOffset.y + point.y - top, -scroller.adjustedContentInset.top), lowest)
        scroller.setContentOffset(CGPoint(x: scroller.contentOffset.x, y: y), animated: false)
    }

    // MARK: 选字

    override func buildMenu(with builder: any UIMenuBuilder) {
        super.buildMenu(with: builder)
        guard currentSelection?.pages.isEmpty == false else { return }
        let own = UIMenu(options: .displayInline, children: [
            UIAction(title: "高亮") { [weak self] _ in self?.act(.highlight) },
            UIAction(title: "批注") { [weak self] _ in self?.act(.comment) },
        ])
        builder.insertChild(own, atStartOfMenu: .root)
    }

    private func act(_ action: SelectionAction) {
        guard let document, let selection = currentSelection else { return }
        let lines = selection.selectionsByLine()
        let parts = selection.pages.compactMap { page -> Selected? in
            let geometry = PaneDocument.geometry(page)
            let mine = lines.filter { $0.pages.contains(page) }
            let rects = mine.compactMap { geometry.fraction($0.bounds(for: page)).clamped }
            let text = mine.compactMap(\.string).joined(separator: "\n")
            return rects.isEmpty || text.isEmpty ? nil : Selected(page: document.index(for: page) + 1, rects: rects, text: text)
        }
        clearSelection()
        if !parts.isEmpty { onSelection?(action, parts) }
    }

    // MARK: 点高亮

    @objc private func tap(_ gesture: UITapGestureRecognizer) {
        let point = gesture.location(in: self)
        guard currentSelection == nil, let document, let page = page(for: point, nearest: false),
              let hit = content?.highlight(at: PaneDocument.geometry(page).fraction(convert(point, to: page)), page: document.index(for: page) + 1)
        else { return }
        tapped = hit
        highlightMenu.presentEditMenu(with: UIEditMenuConfiguration(identifier: nil, sourcePoint: point))
    }

    override func gestureRecognizer(_ gesture: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool { true }

    func editMenuInteraction(_ interaction: UIEditMenuInteraction, menuFor configuration: UIEditMenuConfiguration, suggestedActions: [UIMenuElement]) -> UIMenu? {
        guard let tapped else { return nil }
        func item(_ title: String, _ action: HighlightAction, _ attributes: UIMenuElement.Attributes = []) -> UIAction {
            UIAction(title: title, attributes: attributes) { [weak self] _ in self?.onHighlight?(action, tapped) }
        }
        return UIMenu(children: [item("批注", .comment), item("复制", .copy), item("删除", .delete, .destructive)])
    }
}

struct PDFPane: UIViewRepresentable {
    let model: ReaderModel
    let pane: Pane
    let content: PaneDocument
    let highlights: [Highlight]
    let twoUp: Bool

    func makeUIView(context: Context) -> ReaderPDFView {
        let view = ReaderPDFView()
        view.pane = pane
        view.accessibilityIdentifier = "pdf-\(pane.rawValue)"
        view.prepare()
        view.onSelection = { [weak model] in model?.selected($0, $1, pane: pane) }
        view.onHighlight = { [weak model] in model?.tapped($0, $1) }
        view.onMove = { [weak model, weak view] position, byHand in
            if let view { model?.moved(view, position, byHand: byHand) }
        }
        view.displayMode = twoUp ? .twoUpContinuous : .singlePageContinuous
        content.draw(highlights)
        view.show(content, at: model.position)
        model.attach(view)
        return view
    }

    func updateUIView(_ view: ReaderPDFView, context: Context) {
        content.draw(highlights)
        if view.content !== content { view.show(content, at: view.place) }
        view.spread(twoUp)
    }

    static func dismantleUIView(_ view: ReaderPDFView, coordinator: ()) { view.onMove = nil }
}
