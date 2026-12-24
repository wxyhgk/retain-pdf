import Foundation
import Observation
import RetainKit

@Observable
final class AppModel {
    enum Connection: Equatable { case fine, unreachable, unauthorized }

    let shelf = LocalShelf.standard
    private(set) var link: ServerLink?
    private(set) var client: APIClient?
    private(set) var connection = Connection.fine

    private(set) var books: [Book] = []
    private(set) var found: [Book]?
    private(set) var jobs: [String: Job] = [:]
    private(set) var hasMore = false
    private(set) var loading = false
    /// 正在传上去的文件名。
    private(set) var uploading: [String] = []
    /// 弹出来说的一句。
    var notice: String?

    private var stores: [String: AnnotationStore] = [:]
    private var polling: Task<Void, Never>?
    /// 点了翻译、还没拿到结果的：同一次点击重发用同一个 key，不会建两个任务。
    private var translateKeys: [String: String] = [:]
    private(set) var submitting: Set<String> = []

    init() {
        #if DEBUG
        // 界面测试用：直接给地址，并从空白开始。
        if let text = ProcessInfo.processInfo.environment["RETAINPDF_LINK"] {
            if ProcessInfo.processInfo.environment["RETAINPDF_KEEP"] == nil { try? FileManager.default.removeItem(at: shelf.root) }
            if let link = ServerLink(text: text) { use(link) }
            return
        }
        #endif
        if let link = TokenVault.load() { use(link) }
    }

    private func use(_ link: ServerLink) {
        self.link = link
        client = APIClient(link: link)
        connection = .fine
        books = shelf.cachedBooks()
    }

    // MARK: 连电脑

    /// 先试通再存。第一次会弹「允许访问本地网络」，弹着的时候请求是失败的，所以多试几次。
    func connect(_ link: ServerLink) async throws {
        let client = APIClient(link: link)
        let deadline = Date.now.addingTimeInterval(12)
        while true {
            do {
                _ = try await client.books(limit: 1)
                break
            } catch APIError.unreachable where Date.now < deadline {
                try await Task.sleep(for: .seconds(1.5))
            }
        }
        TokenVault.save(link)
        use(link)
        await wake()
    }

    /// 断开：书和批注留在这台设备上，重新连上接着传。
    func disconnect() {
        polling?.cancel()
        polling = nil
        TokenVault.clear()
        link = nil
        client = nil
        found = nil
        jobs = [:]
    }

    private func note(_ error: any Error) {
        switch error {
        case APIError.unreachable: connection = .unreachable
        case APIError.unauthorized: connection = .unauthorized
        case is CancellationError: break
        default: notice = error.localizedDescription
        }
    }

    func wake() async {
        guard client != nil else { return }
        await refresh()
        await syncPending()
    }

    // MARK: 书架

    func refresh() async {
        guard let client, !loading else { return }
        loading = true
        defer { loading = false }
        do {
            // 翻到第几页就刷新到第几页，免得往下看着看着缩回去。
            let wanted = max(60, books.count)
            var fresh: [Book] = [], more = true
            while more, fresh.count < wanted {
                let page = try await client.books(offset: fresh.count, limit: 60)
                fresh += page.documents
                more = page.hasMore && !page.documents.isEmpty
            }
            guard self.client?.link == client.link else { return }
            books = unique(fresh)
            hasMore = more
            connection = .fine
            shelf.keep(books: books)
            await refreshJobs(all: true)
        } catch {
            note(error)
        }
    }

    func loadMore() async {
        guard let client, hasMore, !loading, found == nil else { return }
        loading = true
        defer { loading = false }
        do {
            let page = try await client.books(offset: books.count, limit: 60)
            books = unique(books + page.documents)
            hasMore = page.hasMore && !page.documents.isEmpty
            shelf.keep(books: books)
            await refreshJobs(all: true)
        } catch {
            note(error)
        }
    }

    private func unique(_ list: [Book]) -> [Book] {
        var seen = Set<String>()
        return list.filter { seen.insert($0.id).inserted }
    }

    func search(_ text: String) async {
        let text = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else {
            found = nil
            return
        }
        // 先给本机认得的，电脑上的结果到了再换。
        found = books.filter { $0.title.localizedCaseInsensitiveContains(text) }
        guard (try? await Task.sleep(for: .milliseconds(300))) != nil, let client else { return }
        do {
            let page = try await client.books(query: text)
            if !Task.isCancelled { found = page.documents }
        } catch {
            note(error)
        }
    }

    func reload(_ id: String) async {
        guard let client, let book = try? await client.book(id) else { return }
        replace(book)
    }

    private func replace(_ book: Book) {
        if let index = books.firstIndex(where: { $0.id == book.id }) { books[index] = book }
        if let index = found?.firstIndex(where: { $0.id == book.id }) { found?[index] = book }
        shelf.keep(books: books)
    }

    func current(_ book: Book) -> Book { books.first { $0.id == book.id } ?? found?.first { $0.id == book.id } ?? book }

    func setStatus(_ status: String, of book: Book) async {
        guard let client else { return }
        do { replace(try await client.setReadingStatus(status, of: book.id)) } catch { note(error) }
    }

    // MARK: 任务

    func job(of book: Book) -> Job? { book.activeJobID.flatMap { jobs[$0] } }

    private func refreshJobs(all: Bool = false) async {
        guard let client else { return }
        let ids = all ? books.compactMap(\.activeJobID) : jobs.values.filter(\.isActive).map(\.id)
        do {
            var fresh: [Job] = []
            for start in stride(from: 0, to: ids.count, by: 200) {
                fresh += try await client.jobs(Array(ids[start..<min(start + 200, ids.count)]))
            }
            let finished = fresh.filter { !$0.isActive && jobs[$0.id]?.isActive == true }
            for job in fresh { jobs[job.id] = job }
            for job in finished {
                if let book = books.first(where: { $0.activeJobID == job.id }) { await reload(book.id) }
            }
            connection = .fine
        } catch {
            note(error)
        }
        poll()
    }

    /// 有任务在跑才问，三秒一次；连不上慢一点。
    private func poll() {
        guard polling == nil, jobs.values.contains(where: \.isActive) else { return }
        polling = Task { [weak self] in
            let pause = self?.connection == .fine ? 3.0 : 15.0
            try? await Task.sleep(for: .seconds(pause))
            guard !Task.isCancelled, let self else { return }
            self.polling = nil
            await self.refreshJobs()
        }
    }

    func translate(_ book: Book) async {
        guard let client, submitting.insert(book.id).inserted else { return }
        defer { submitting.remove(book.id) }
        let key = translateKeys[book.id] ?? UUID().uuidString
        translateKeys[book.id] = key
        do {
            try await client.translate(book.id, key: key)
            translateKeys[book.id] = nil
            await reload(book.id)
            await refreshJobs(all: true)
        } catch {
            // 没等到回音的留着 key，再点一次还是同一单；电脑明确回了错的换新的。
            if error as? APIError != .unreachable { translateKeys[book.id] = nil }
            if error as? APIError == .unreachable { notice = APIError.unreachable.localizedDescription }
            note(error)
        }
    }

    func cancel(_ job: Job) async {
        guard let client else { return }
        do {
            try await client.cancel(job: job.id)
            await refreshJobs(all: true)
        } catch {
            note(error)
        }
    }

    // MARK: 加书

    func receive(_ files: [URL]) async {
        guard let client else {
            notice = "先连上电脑，再把 PDF 发过来。"
            return
        }
        for file in files {
            let name = file.lastPathComponent
            uploading.append(name)
            defer { if let index = uploading.firstIndex(of: name) { uploading.remove(at: index) } }
            let scoped = file.startAccessingSecurityScopedResource()
            defer {
                if scoped { file.stopAccessingSecurityScopedResource() }
                // 别的 App「打开方式」发来的，系统会复制一份到 Inbox，传完就删。
                if file.path(percentEncoded: false).contains("/Documents/Inbox/") { try? FileManager.default.removeItem(at: file) }
            }
            do {
                let upload = try await client.upload(file, name: name)
                let book = try await client.book(upload.documentID)
                books.removeAll { $0.id == book.id }
                books.insert(book, at: 0)
                shelf.keep(books: books)
            } catch {
                if error as? APIError == .unreachable { notice = "《\(name)》没传上去：连不上电脑。" }
                note(error)
            }
        }
    }

    // MARK: 批注

    /// 一本书只开一个，两处同时写才不会互相盖掉。
    func annotations(of id: String) -> AnnotationStore {
        if let store = stores[id] { return store }
        let store = AnnotationStore(bookID: id, directory: shelf.annotationFolder(id))
        stores[id] = store
        return store
    }

    func sync(_ store: AnnotationStore) {
        guard let client else { return }
        Task { await store.sync(with: client) }
    }

    var pendingAnnotations: Int { stores.values.reduce(0) { $0 + $1.pendingCount } }

    func syncPending() async {
        guard let client else { return }
        for id in shelf.annotatedBooks() {
            let store = annotations(of: id)
            if store.pendingCount > 0 { await store.sync(with: client) }
        }
    }
}
