import Foundation
import Observation
import RetainKit

@Observable
final class AppModel {
    enum Connection: Equatable { case fine, unreachable, unauthorized }

    private(set) var shelf = LocalShelf(root: LocalShelf.home)
    private(set) var link: ServerLink?
    private(set) var client: APIClient?
    private(set) var connection = Connection.fine

    private(set) var books: [Book] = []
    private(set) var found: [Book]?
    /// 不在书单已载入那几页里、但动过的书（搜出来的、点了翻译的）。
    private var others: [String: Book] = [:]
    private(set) var jobs: [String: Job] = [:]
    private(set) var hasMore = false
    private(set) var loading = false
    /// 正在传上去的文件名。
    private(set) var uploading: [String] = []
    /// 弹出来说的一句。
    var notice: String?

    /// 连着的这台的编号；旧版桌面没有。
    private var computer: String?
    private var stores: [String: AnnotationStore] = [:]
    private var polling: Task<Void, Never>?
    private(set) var submitting: Set<String> = []

    init() {
        #if DEBUG
        // 界面测试用：直接给地址，并从空白开始。
        if let text = ProcessInfo.processInfo.environment["RETAINPDF_LINK"] {
            if ProcessInfo.processInfo.environment["RETAINPDF_KEEP"] == nil { try? FileManager.default.removeItem(at: LocalShelf.home) }
            if let link = ServerLink(text: text) { use(link, computer: "uitest") }
            return
        }
        #endif
        if let saved = TokenVault.load() { use(saved.link, computer: saved.computer) }
    }

    private func use(_ link: ServerLink, computer: String?) {
        self.link = link
        self.computer = computer
        client = APIClient(link: link)
        connection = .fine
        loading = false
        let shelf = LocalShelf.of(link, computer: computer)
        if shelf.root != self.shelf.root { stores = [:] }
        self.shelf = shelf
        books = shelf.cachedBooks()
        found = nil
        others = [:]
        jobs = [:]
    }

    /// 等回音的时候可能已经断开、换了一台：那边的结果和错都不算。
    private func isCurrent(_ client: APIClient) -> Bool { self.client?.link == client.link }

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
        let computer = try await client.desktopSettings().computer
        TokenVault.save(.init(link: link, computer: computer))
        use(link, computer: computer)
        await wake()
    }

    /// 断开：书和批注留在这台设备上，重新连上接着传。
    func disconnect() {
        polling?.cancel()
        polling = nil
        TokenVault.clear()
        link = nil
        client = nil
        books = []
        found = nil
        others = [:]
        jobs = [:]
    }

    private func note(_ error: any Error, from client: APIClient) {
        guard isCurrent(client) else { return }
        switch error {
        case APIError.unreachable: connection = .unreachable
        case APIError.unauthorized: connection = .unauthorized
        case is CancellationError: break
        default: notice = error.localizedDescription
        }
    }

    func wake() async {
        guard let client else { return }
        // 桌面升级后才有编号：趁还没打开书，把以前按访问码存的那份接过来。
        if computer == nil, stores.isEmpty, let found = try? await client.desktopSettings().computer, isCurrent(client), stores.isEmpty {
            TokenVault.save(.init(link: client.link, computer: found))
            use(client.link, computer: found)
        }
        await refresh()
        await syncPending()
        await receiveWaiting()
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
            guard isCurrent(client) else { return }
            books = unique(fresh)
            hasMore = more
            connection = .fine
            shelf.keep(books: books)
            await refreshJobs(all: true)
        } catch {
            note(error, from: client)
        }
    }

    func loadMore() async {
        guard let client, hasMore, !loading, found == nil else { return }
        loading = true
        defer { loading = false }
        do {
            let page = try await client.books(offset: books.count, limit: 60)
            guard isCurrent(client) else { return }
            books = unique(books + page.documents)
            hasMore = page.hasMore && !page.documents.isEmpty
            shelf.keep(books: books)
            await refreshJobs(all: true)
        } catch {
            note(error, from: client)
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
            guard !Task.isCancelled, isCurrent(client) else { return }
            found = page.documents
            await refreshJobs(all: true)
        } catch {
            note(error, from: client)
        }
    }

    func reload(_ id: String) async {
        guard let client, let book = try? await client.book(id) else { return }
        replace(book)
    }

    private func replace(_ book: Book) {
        if let index = books.firstIndex(where: { $0.id == book.id }) { books[index] = book } else { others[book.id] = book }
        if let index = found?.firstIndex(where: { $0.id == book.id }) { found?[index] = book }
        shelf.keep(books: books)
    }

    func current(_ book: Book) -> Book { books.first { $0.id == book.id } ?? others[book.id] ?? found?.first { $0.id == book.id } ?? book }

    func setStatus(_ status: String, of book: Book) async {
        guard let client else { return }
        do { replace(try await client.setReadingStatus(status, of: book.id)) } catch { note(error, from: client) }
    }

    // MARK: 任务

    func job(of book: Book) -> Job? { book.activeJobID.flatMap { jobs[$0] } }

    private func refreshJobs(all: Bool = false) async {
        guard let client else { return }
        let known = books + Array(others.values) + (found ?? [])
        let ids = all ? Array(Set(known.compactMap(\.activeJobID))) : jobs.values.filter(\.isActive).map(\.id)
        do {
            var fresh: [Job] = []
            for start in stride(from: 0, to: ids.count, by: 200) {
                fresh += try await client.jobs(Array(ids[start..<min(start + 200, ids.count)]))
            }
            guard isCurrent(client) else { return }
            let finished = fresh.filter { !$0.isActive && jobs[$0.id]?.isActive == true }
            for job in fresh { jobs[job.id] = job }
            for job in finished {
                if let book = known.first(where: { $0.activeJobID == job.id }) { await reload(book.id) }
            }
            connection = .fine
        } catch {
            note(error, from: client)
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

    /// 先看电脑上这本书现在怎么样，再下单：上一单没等到回音、别的设备刚点过，都不能再付一遍。
    func translate(_ book: Book) async {
        guard let client, submitting.insert(book.id).inserted else { return }
        defer { submitting.remove(book.id) }
        do {
            let fresh = try await client.book(book.id)
            replace(fresh)
            await refreshJobs(all: true)
            guard isCurrent(client) else { return }
            let pending = shelf.order(of: book.id)
            if let pending, pending.jobBefore != fresh.activeJobID {
                // 上一单其实建好了：显示它就行。
                try shelf.keep(nil, of: book.id)
                return
            }
            if job(of: fresh)?.isActive == true { return }
            let order = if let pending { pending } else { try TranslationOrder(settings: await client.desktopSettings(), jobBefore: fresh.activeJobID) }
            try shelf.keep(order, of: book.id)
            do {
                try await client.translate(book.id, order)
                try? shelf.keep(nil, of: book.id)
            } catch {
                if !TranslationOrder.stillOpen(after: error) { try? shelf.keep(nil, of: book.id) }
                throw error
            }
        } catch {
            // 没等到回音不等于没建好：去看一眼，建好了就当没事，接着显示进度。
            if case APIError.unreachable = error, let pending = shelf.order(of: book.id), let fresh = try? await client.book(book.id), fresh.activeJobID != pending.jobBefore {
                try? shelf.keep(nil, of: book.id)
            } else {
                if case APIError.unreachable = error { notice = APIError.unreachable.localizedDescription }
                note(error, from: client)
            }
        }
        await reload(book.id)
        await refreshJobs(all: true)
    }

    func cancel(_ job: Job) async {
        guard let client else { return }
        do {
            try await client.cancel(job: job.id)
            await refreshJobs(all: true)
        } catch {
            note(error, from: client)
        }
    }

    // MARK: 加书

    /// 别的 App 用「打开方式」发来的，系统放在这里；传上去才删，没连上的下次接着传。
    private var inbox: URL { URL.documentsDirectory.appending(path: "Inbox") }

    /// 等着传的文件名（还没连电脑时给连接页说一声）。
    private(set) var waiting: [String] = []

    func receiveWaiting() async {
        let files = (try? FileManager.default.contentsOfDirectory(at: inbox, includingPropertiesForKeys: nil))?.filter { $0.pathExtension.lowercased() == "pdf" } ?? []
        waiting = files.map(\.lastPathComponent)
        if client != nil, !files.isEmpty { await receive(files) }
    }

    func receive(_ files: [URL]) async {
        guard let client else { return await receiveWaiting() }
        for file in files {
            let name = file.lastPathComponent
            guard !uploading.contains(name) else { continue }
            uploading.append(name)
            defer { uploading.removeAll { $0 == name } }
            let kept = file.deletingLastPathComponent().lastPathComponent == "Inbox"
            let scoped = file.startAccessingSecurityScopedResource()
            defer { if scoped { file.stopAccessingSecurityScopedResource() } }
            do {
                let upload = try await client.upload(file, name: name)
                if kept { try? FileManager.default.removeItem(at: file) }
                let book = try await client.book(upload.documentID)
                guard isCurrent(client) else { return }
                books.removeAll { $0.id == book.id }
                books.insert(book, at: 0)
                shelf.keep(books: books)
            } catch {
                switch error {
                case APIError.unreachable: notice = kept ? "《\(name)》还没传上去，连上电脑后会接着传。" : "《\(name)》没传上去：连不上电脑。"
                // 电脑明确不收的留着也没用。
                case let APIError.server(status, _, _) where kept && (400..<500).contains(status): try? FileManager.default.removeItem(at: file)
                default: break
                }
                note(error, from: client)
            }
        }
        waiting = []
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
