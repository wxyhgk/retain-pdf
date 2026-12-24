import RetainKit
import SwiftUI

/// 批注单子：平板停在右边，手机从下面拉上来。
struct AnnotationsPanel: View {
    let model: ReaderModel
    /// 点了一条跳过去之后（手机上要收起来才看得到书）。
    let left: () -> Void
    @State private var query = ""

    var body: some View {
        let all = model.notes.annotations
        let shown = filterAnnotations(all, query: query)
        VStack(spacing: 0) {
            HStack(spacing: 20) {
                TextField("搜批注", text: $query)
                    .autocorrectionDisabled()
                    .submitLabel(.search)
                Button("在这一页记一条", systemImage: "square.and.pencil") {
                    left()
                    model.jotHere()
                }
                ShareLink(item: annotationsMarkdown(all, title: model.book.title)).disabled(all.isEmpty)
            }
            .labelStyle(.iconOnly)
            .padding(.horizontal, 16)
            .frame(height: 52)
            Divider()
            List {
                ForEach(groupByPage(shown), id: \.page) { group in
                    // 边距自己定：iOS 27 的平板上，停在右边的单子默认会贴着边。
                    Section {
                        ForEach(group.items) { entry in row(entry).listRowInsets(EdgeInsets(top: 10, leading: 16, bottom: 10, trailing: 16)) }
                    } header: {
                        Text("第 \(group.page) 页").listRowInsets(EdgeInsets(top: 8, leading: 16, bottom: 8, trailing: 16))
                    }
                }
            }
            .listStyle(.plain)
            .overlay {
                if all.isEmpty {
                    ContentUnavailableView("还没有批注", systemImage: "highlighter", description: Text("长按书上的字，选「高亮」或「批注」。"))
                } else if shown.isEmpty {
                    ContentUnavailableView.search(text: query)
                }
            }
            .safeAreaInset(edge: .bottom) { footer }
        }
        .background(Color(.systemBackground))
    }

    /// 手机上单子是抽屉，先收起来再打开写字的那张，两张不能同时弹。
    private func write(_ entry: Annotation) {
        left()
        model.writing = .entry(entry.id)
    }

    private func row(_ entry: Annotation) -> some View {
        Button {
            model.jump(to: entry)
            left()
        } label: {
            VStack(alignment: .leading, spacing: 6) {
                if !entry.quote.isEmpty {
                    Text(entry.quote).font(.callout).foregroundStyle(.secondary).lineLimit(4)
                        .padding(.leading, 10)
                        .overlay(alignment: .leading) {
                            if entry.highlight != nil { Capsule().fill(Color(red: 1, green: 0.8, blue: 0.2)).frame(width: 3) }
                        }
                }
                if !entry.body.isEmpty { Text(withoutCitations(entry.body)).font(.callout) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("annotation")
        .swipeActions {
            Button("删除", role: .destructive) { model.remove(entry) }
            Button("写") { write(entry) }
        }
        .contextMenu {
            Button(entry.body.isEmpty ? "写批注" : "改", systemImage: "pencil") { write(entry) }
            Button("复制", systemImage: "doc.on.doc") {
                UIPasteboard.general.string = [entry.quote, withoutCitations(entry.body)].filter { !$0.isEmpty }.joined(separator: "\n\n")
            }
            Button("删除", systemImage: "trash", role: .destructive) { model.remove(entry) }
        }
    }

    @ViewBuilder private var footer: some View {
        let removed = model.notes.removed.count
        if removed > 0 {
            HStack {
                Text("删了 \(removed) 条")
                Spacer()
                Button("撤销") { model.undo() }.fontWeight(.semibold)
            }
            .font(.callout)
            .padding()
            .background(.bar)
            .task(id: removed) {
                guard (try? await Task.sleep(for: .seconds(8))) != nil else { return }
                model.notes.forgetRemoved()
            }
        } else if let problem = model.notes.problem, model.notes.pendingCount > 0 {
            Text(problem).font(.footnote).foregroundStyle(.secondary).padding().frame(maxWidth: .infinity, alignment: .leading).background(.bar)
        }
    }
}

/// 写一条。切到别的 App 就先存一次，系统把 App 收掉也不丢字；点「取消」恢复原样。
struct NoteEditor: View {
    let model: ReaderModel
    @State private var target: ReaderModel.Target
    @State private var text: String
    private let original: String
    private let quote: String
    @Environment(\.dismiss) private var dismiss
    @Environment(\.scenePhase) private var phase
    @FocusState private var focused: Bool

    init(model: ReaderModel, target: ReaderModel.Target) {
        self.model = model
        var entry: Annotation?
        if case let .entry(id) = target { entry = model.notes.annotations.first { $0.id == id } }
        original = entry?.body ?? ""
        quote = entry?.quote ?? ""
        _target = State(initialValue: target)
        _text = State(initialValue: entry?.body ?? "")
    }

    private var title: String { if case let .page(_, page, _) = target { "第 \(page) 页" } else { "批注" } }

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 12) {
                if !quote.isEmpty { Text(quote).font(.callout).foregroundStyle(.secondary).lineLimit(3) }
                TextEditor(text: $text).focused($focused).scrollContentBackground(.hidden).accessibilityIdentifier("note")
            }
            .padding()
            .navigationTitle(title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("取消") {
                        restore()
                        dismiss()
                    }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("完成") {
                        keep()
                        dismiss()
                    }
                }
            }
        }
        .presentationDetents([.medium, .large])
        .interactiveDismissDisabled(text != original)
        .onAppear { focused = true }
        .onChange(of: phase) { _, phase in if phase != .active { keep() } }
    }

    private func keep() {
        switch target {
        case let .entry(id): model.notes.write(text, on: id)
        case let .page(pane, page, version):
            if let id = model.notes.jot(text, pane: pane, page: page, versionID: version) { target = .entry(id) }
        }
        model.changed()
    }

    private func restore() {
        guard case let .entry(id) = target else { return }
        if original.isEmpty, quote.isEmpty {
            // 新记的一条，中途切出去时替它存过：取消就不留。
            if let entry = model.notes.annotations.first(where: { $0.id == id }) {
                model.remove(entry)
                model.notes.forgetRemoved()
            }
        } else {
            model.notes.write(original, on: id)
            model.changed()
        }
    }
}
