import RetainKit
import SwiftUI
import UniformTypeIdentifiers

struct LibraryView: View {
    @Environment(AppModel.self) private var model
    @State private var query = ""
    @State private var path: [Book] = []
    @State private var importing = false
    @State private var settings = false
    @State private var reconnecting = false

    private var shown: [Book] { model.found ?? model.books }

    var body: some View {
        @Bindable var model = model
        NavigationStack(path: $path) {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    banner
                    ForEach(model.uploading, id: \.self) { name in
                        HStack(spacing: 10) {
                            ProgressView()
                            Text("正在传《\(name)》").lineLimit(1)
                        }
                        .font(.callout)
                        .foregroundStyle(.secondary)
                    }
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 104, maximum: 170), spacing: 20, alignment: .top)], spacing: 24) {
                        ForEach(shown) { book in
                            BookCard(book: book) { path.append(book) }
                                .onAppear { if book.id == model.books.last?.id { Task { await model.loadMore() } } }
                        }
                    }
                }
                .padding(.horizontal, 20)
                .padding(.vertical, 12)
            }
            .overlay { if shown.isEmpty { empty } }
            .refreshable { await model.wake() }
            .navigationTitle("书库")
            .searchable(text: $query, prompt: "搜书名")
            .task(id: query) { await model.search(query) }
            .toolbar {
                ToolbarItemGroup(placement: .topBarTrailing) {
                    Button("加 PDF", systemImage: "plus") { importing = true }
                    Button("设置", systemImage: "gearshape") { settings = true }
                }
            }
            .navigationDestination(for: Book.self) { ReaderView(book: $0) }
        }
        .fileImporter(isPresented: $importing, allowedContentTypes: [.pdf], allowsMultipleSelection: true) { result in
            if case let .success(files) = result { Task { await model.receive(files) } }
        }
        .sheet(isPresented: $settings) { SettingsView() }
        .sheet(isPresented: $reconnecting) { ConnectView(reconnecting: true) }
        .alert(model.notice ?? "", isPresented: Binding { model.notice != nil } set: { if !$0 { model.notice = nil } }) {
            Button("好") {}
        }
    }

    @ViewBuilder private var banner: some View {
        switch model.connection {
        case .fine: EmptyView()
        case .unreachable:
            Label("连不上电脑，能看存在这台设备上的书", systemImage: "wifi.slash").font(.callout).foregroundStyle(.secondary)
        case .unauthorized:
            Button { reconnecting = true } label: {
                Label("访问码失效了，重新连一次", systemImage: "qrcode").font(.callout.weight(.medium))
            }
        }
    }

    @ViewBuilder private var empty: some View {
        if model.found != nil {
            ContentUnavailableView.search(text: query)
        } else if model.loading {
            ProgressView()
        } else if model.connection == .fine {
            ContentUnavailableView("还没有书", systemImage: "books.vertical", description: Text("点右上角的加号，把 PDF 传到电脑。"))
        }
    }
}

private struct BookCard: View {
    @Environment(AppModel.self) private var model
    let book: Book
    let open: () -> Void

    private var job: Job? { model.job(of: book) }

    var body: some View {
        Button(action: open) {
            VStack(alignment: .leading, spacing: 6) {
                Cover(id: book.id)
                Text(book.title).font(.footnote).lineLimit(2).multilineTextAlignment(.leading)
                status.font(.caption2).foregroundStyle(.secondary)
            }
        }
        .buttonStyle(.plain)
        .contextMenu {
            if let job, job.isActive {
                Button("取消翻译", systemImage: "stop.circle") { Task { await model.cancel(job) } }
            } else if !book.hasTranslation {
                Button("翻译", systemImage: "character.book.closed") { Task { await model.translate(book) } }
                    .disabled(model.submitting.contains(book.id))
            }
            if book.readingStatus == "done" {
                Button("标为没读完", systemImage: "circle") { Task { await model.setStatus("reading", of: book) } }
            } else {
                Button("标为读完", systemImage: "checkmark.circle") { Task { await model.setStatus("done", of: book) } }
            }
        }
        .accessibilityIdentifier("book")
    }

    @ViewBuilder private var status: some View {
        if model.submitting.contains(book.id) {
            Text("正在提交")
        } else if let job, job.isActive {
            HStack(spacing: 4) {
                Text(job.label)
                if let fraction = job.fraction { Text(fraction, format: .percent.precision(.fractionLength(0))).monospacedDigit() }
            }
        } else if let job, job.status == "failed", !book.hasTranslation {
            Text(job.label)
        } else if book.readingStatus == "done" {
            Text("读完")
        } else if !book.hasTranslation {
            Text("没翻译")
        }
    }
}

private struct Cover: View {
    @Environment(AppModel.self) private var model
    let id: String
    @State private var image: UIImage?

    var body: some View {
        Color(.secondarySystemBackground)
            .aspectRatio(1 / 1.414, contentMode: .fit)
            .overlay { if let image { Image(uiImage: image).resizable().scaledToFill() } }
            .clipShape(.rect(cornerRadius: 4))
            .overlay { RoundedRectangle(cornerRadius: 4).strokeBorder(Color(.separator), lineWidth: 0.5) }
            .task(id: id) {
                if let data = model.shelf.thumbnail(of: id) {
                    image = UIImage(data: data)
                } else if let data = try? await model.client?.thumbnail(of: id), let fresh = UIImage(data: data) {
                    model.shelf.keep(thumbnail: data, of: id)
                    image = fresh
                }
            }
    }
}

struct SettingsView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    @State private var bytes = 0

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    LabeledContent("电脑", value: model.link?.displayName ?? "")
                    Button("断开") {
                        dismiss()
                        model.disconnect()
                    }
                } footer: {
                    if model.pendingAnnotations > 0 { Text("有 \(model.pendingAnnotations) 条批注还没传到电脑，断开后留在这台设备上，重新连上接着传。") }
                }
                Section {
                    LabeledContent("存在这台设备上的书", value: Int64(bytes).formatted(.byteCount(style: .file)))
                    Button("清掉") {
                        // 以前连过的别的电脑，留下的书也一起清。
                        LocalShelf.all().forEach { $0.removeAllDownloads() }
                        bytes = 0
                    }
                    .disabled(bytes == 0)
                } footer: {
                    Text("批注不会清掉，书打开时会重新下载。")
                }
            }
            .navigationTitle("设置")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("完成") { dismiss() } } }
            .task { bytes = LocalShelf.all().reduce(0) { $0 + $1.downloadedBytes() } }
        }
    }
}
