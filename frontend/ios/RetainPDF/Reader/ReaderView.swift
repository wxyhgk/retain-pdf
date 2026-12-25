import RetainKit
import SwiftUI

struct ReaderView: View {
    @Environment(AppModel.self) private var app
    let book: Book
    @State private var model: ReaderModel?

    var body: some View {
        ZStack {
            if let model { ReaderScreen(model: model) }
        }
        .navigationBarTitleDisplayMode(.inline)
        .task {
            let model = self.model ?? ReaderModel(book: app.current(book), app: app)
            self.model = model
            await model.load()
        }
    }
}

private struct ReaderScreen: View {
    @Environment(AppModel.self) private var app
    @Environment(\.horizontalSizeClass) private var width
    @Environment(\.verticalSizeClass) private var height
    @Environment(\.scenePhase) private var phase
    @Bindable var model: ReaderModel
    @AppStorage("reader.twoUp") private var twoUp = false
    @State private var listing = false
    @State private var asking = false
    @State private var pageText = ""

    /// 够宽才放得下两栏：平板，或者横过来的手机。
    private var wide: Bool { width == .regular || height == .compact }
    private var mode: ReaderModel.Mode { model.shown }
    private var canTwoUp: Bool { wide && mode != .compare }

    var body: some View {
        HStack(spacing: 1) {
            ForEach(mode.panes, id: \.self) { pane in
                PaneView(model: model, pane: pane, twoUp: twoUp && canTwoUp).id(pane)
            }
            // 不用系统的 inspector：它放在导航里的页面上会把整页弹回书架（iOS 18.3 实测）。
            if listing, width == .regular {
                AnnotationsPanel(model: model) {}.frame(width: 320)
            }
        }
        .background(Color(.separator), ignoresSafeAreaEdges: [])
        .navigationTitle(model.book.title)
        .toolbar {
            ToolbarItem(placement: .principal) {
                Picker("看哪份", selection: Binding { mode } set: { model.mode = $0 }) {
                    ForEach(ReaderModel.Mode.allCases.filter { wide || $0 != .compare }, id: \.self) { Text($0.title) }
                }
                .pickerStyle(.segmented)
                .frame(width: wide ? 220 : 150)
            }
            ToolbarItem(placement: .topBarTrailing) {
                Button("批注", systemImage: "highlighter") { listing.toggle() }
            }
            ToolbarItemGroup(placement: .bottomBar) {
                Button {
                    pageText = ""
                    asking = true
                } label: {
                    Text(verbatim: "\(model.page) / \(model.pageCount)")
                }
                .monospacedDigit()
                .accessibilityIdentifier("page")
                Spacer()
                if width == .regular {
                    Button(twoUp ? "单页" : "双页", systemImage: twoUp ? "rectangle.portrait" : "rectangle.split.2x1") { twoUp.toggle() }
                        .disabled(!canTwoUp)
                }
            }
        }
        .toolbarBackground(.visible, for: .navigationBar, .bottomBar)
        .sheet(isPresented: Binding { listing && width != .regular } set: { listing = $0 }) {
            AnnotationsPanel(model: model) { listing = false }.presentationDetents([.medium, .large])
        }
        .sheet(item: $model.writing) { NoteEditor(model: model, writing: $0) }
        .safeAreaInset(edge: .top, spacing: 0) {
            if let unsaved = model.notes.unsaved {
                Text(unsaved).font(.footnote).padding(12).frame(maxWidth: .infinity, alignment: .leading).background(.bar)
            }
        }
        .onChange(of: wide, initial: true) { _, wide in model.wide = wide }
        .alert("到第几页", isPresented: $asking) {
            TextField(String("1–\(model.pageCount)"), text: $pageText).keyboardType(.numberPad)
            Button("取消", role: .cancel) {}
            Button("去") {
                if let page = Int(pageText) { model.go(to: LocalShelf.Position(page: min(max(page, 1), max(model.pageCount, 1)), y: 0)) }
            }
        }
        .onChange(of: phase) { _, phase in if phase != .active { model.save() } }
        .onDisappear {
            model.save()
            model.notes.forgetRemoved()
        }
        // 翻完了，自己把译文拿下来。
        .onChange(of: app.current(model.book).hasTranslation) { _, ready in
            if ready { Task { await model.load(.translated) } }
        }
    }
}

private struct PaneView: View {
    let model: ReaderModel
    let pane: Pane
    let twoUp: Bool

    var body: some View {
        ZStack {
            Color(.secondarySystemBackground)
            switch model.contents[pane] ?? .loading {
            case .loading:
                ProgressView()
            case let .ready(content):
                PDFPane(model: model, pane: pane, content: content, highlights: model.highlights(pane), twoUp: twoUp)
            case .untranslated:
                untranslated
            case let .failed(reason):
                ContentUnavailableView {
                    Label("没拿到\(pane == .source ? "原文" : "译文")", systemImage: "doc")
                } description: {
                    Text(reason)
                } actions: {
                    Button("再试一次") { Task { await model.load(pane) } }
                }
            }
        }
    }

    @ViewBuilder private var untranslated: some View {
        if model.submitting {
            ProgressView("正在提交")
        } else if let job = model.job, job.isActive {
            if let fraction = job.fraction {
                ProgressView(value: fraction) { Text(job.label) }.frame(width: 200)
            } else {
                ProgressView(job.label)
            }
        } else {
            ContentUnavailableView {
                Label(model.job?.status == "failed" ? "没翻成" : "还没翻译", systemImage: "character.book.closed")
            } description: {
                if let failure = model.job?.failure {
                    Text([failure.summary, failure.suggestion].compactMap(\.self).joined(separator: "\n"))
                }
            } actions: {
                Button(model.job?.status == "failed" ? "重新翻译" : "翻译") { Task { await model.translate() } }
            }
        }
    }
}
