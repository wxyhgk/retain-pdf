import Foundation
import Testing
@testable import RetainKit

struct RulesTests {
    @Test func 认链接() {
        #expect(ServerLink(text: "http://192.168.1.5:40100/?k=abc123")?.baseURL.absoluteString == "http://192.168.1.5:40100")
        #expect(ServerLink(text: "打开这个 http://192.168.1.5:40100/?k=abc123。")?.token == "abc123")
        #expect(ServerLink(text: "http://192.168.1.5:40100/") == nil)
        #expect(ServerLink(text: "http://192.168.1.5:40100/?k=a%0d%0ab") == nil)
        #expect(ServerLink(text: "随便什么") == nil)
    }

    func highlight(_ id: String, page: Int, y: Double, _ text: String, version: String? = nil) -> Highlight {
        Highlight(id: id, pane: version == nil ? .source : .translated, page: page, versionID: version, rects: [PageRect(x: 0, y: y, w: 0.1, h: 0.01)], text: text)
    }

    /// 和网页 reader-annotations.test.mjs 的两条同一套规则。
    @Test func 合成一张单子() {
        let list = buildAnnotations(
            highlights: [highlight("a", page: 2, y: 0.5, "离子\n电导率"), highlight("b", page: 1, y: 0.2, "背景")],
            notes: [Note(id: "n1", pane: .source, page: 2, selectedText: "离子 电导率", body: "这里不对"),
                    Note(id: "n2", pane: .source, page: 2, point: PagePoint(x: 0, y: 0.1), body: "整页略读")])
        #expect(list.map(\.id) == ["b", "n2", "a"])
        #expect(list.map(\.body) == ["", "整页略读", "这里不对"])
    }

    @Test func 不该认成批注的() {
        let mark = highlight("a", page: 2, y: 0.5, "离子", version: "v1")
        func note(_ change: (inout Note) -> Void) -> Note {
            var note = Note(id: "n", pane: .translated, page: 2, versionID: "v1", selectedText: "离子", body: "x")
            change(&note)
            return note
        }
        #expect(comments(note { _ in }, on: mark))
        #expect(!comments(note { $0.conversationID = "c" }, on: mark))
        #expect(!comments(note { $0.pane = .source }, on: mark))
        #expect(!comments(note { $0.versionID = "v2" }, on: mark))
        #expect(!comments(note { $0.selectedText = "" }, on: mark))
    }

    @Test func 导出和网页一样() {
        let list = buildAnnotations(
            highlights: [highlight("a", page: 2, y: 0.5, "离子", version: "v1")],
            notes: [Note(id: "n", pane: .translated, page: 2, selectedText: "离子", body: "见 [[p2-b1#3]]。"), Note(id: "m", pane: .source, page: 5, body: "略读")])
        #expect(annotationsMarkdown(list, title: "电解质") == "# 电解质\n\n## 第 2 页\n\n> 离子（译文）\n\n见。\n\n## 第 5 页\n\n略读\n")
        #expect(filterAnnotations(list, query: "离子 见").count == 1)
    }

    @Test func 框收进页里() {
        #expect(PageRect(x: -0.1, y: 0.5, w: 0.3, h: 0.1).clamped.map { abs($0.w - 0.2) < 1e-9 && $0.x == 0 } == true)
        #expect(PageRect(x: 1.2, y: 0.5, w: 0.3, h: 0.1).clamped == nil)
    }

    func html(_ config: String) -> String {
        "<html><body></body><script>window.__FRONT_RUNTIME_CONFIG__=Object.assign({},window.__FRONT_RUNTIME_CONFIG__||{},\(config));</script></body></html>"
    }

    @Test func 用电脑的设置组翻译请求() throws {
        let settings = try #require(DesktopSettings(html: html(#"{"ocrProvider":"mineru","mineruToken":"@desktop:mineruToken","modelApiKey":"@desktop:modelApiKey","developerConfig":{"model":"m","baseUrl":"https://x.com/v1","workers":7,"translateTitles":false}}"#)))
        let body = try settings.translateBody()
        let ocr = try #require(body["ocr"] as? [String: Any]), translation = try #require(body["translation"] as? [String: Any])
        #expect(ocr["mineru_token"] as? String == "@desktop:mineruToken")
        #expect(translation["api_key"] as? String == "@desktop:modelApiKey")
        #expect(translation["credential_ref"] == nil)
        #expect(translation["model"] as? String == "m")
        #expect(translation["workers"] as? Int == 7)
        #expect(translation["skip_title_translation"] as? Bool == true)
    }

    @Test func 缺_Key_说清楚缺哪个() throws {
        #expect(throws: DesktopSettings.Missing.translation) { try DesktopSettings(html: html("{}"))!.translateBody() }
        #expect(throws: DesktopSettings.Missing.ocr) { try DesktopSettings(html: html(#"{"modelApiKey":"@desktop:modelApiKey"}"#))!.translateBody() }
        #expect(DesktopSettings(html: "<html></html>") == nil)
    }

    @Test func 半截的_PDF_不收() throws {
        let file = FileManager.default.temporaryDirectory.appending(path: "\(UUID().uuidString).pdf")
        try Data("%PDF-1.7\n1 0 obj\n%%EOF\n".utf8).write(to: file)
        #expect(APIClient.isWholePDF(file))
        try Data("%PDF-1.7\n1 0 obj\n".utf8).write(to: file)
        #expect(!APIClient.isWholePDF(file))
    }

    @Test func 错误说人话() {
        #expect(APIClient.error(401, Data()) == .unauthorized)
        #expect(APIClient.error(502, Data(#"{"code":1,"message":"backend unavailable"}"#.utf8)) == .unreachable)
        let limited = APIClient.error(409, Data(#"{"code":40900,"message":"x","error":{"details":{"reason":"note_limit"}}}"#.utf8))
        #expect(limited == .server(status: 409, reason: "note_limit", message: "x"))
    }

    @Test(arguments: [0, 90, 180, 270, -90]) func 页面坐标来回换(rotation: Int) {
        let geometry = PageGeometry(cropBox: CGRect(x: 20, y: 30, width: 600, height: 800), rotation: rotation)
        let rect = PageRect(x: 0.1, y: 0.2, w: 0.3, h: 0.05)
        let back = geometry.fraction(geometry.page(rect))
        #expect(abs(back.x - rect.x) + abs(back.y - rect.y) + abs(back.w - rect.w) + abs(back.h - rect.h) < 1e-9)
    }

    @Test func 转过的页_左上角在哪() {
        let box = CGRect(x: 0, y: 0, width: 600, height: 800)
        // 页面自己的左上角：不转在左上，顺时针转 90 度到右上，倒过来到右下，转 270 度到左下。
        let corners = [0, 90, 180, 270].map { PageGeometry(cropBox: box, rotation: $0).fraction(CGPoint(x: 0, y: 800)) }
        #expect(corners == [PagePoint(x: 0, y: 0), PagePoint(x: 1, y: 0), PagePoint(x: 1, y: 1), PagePoint(x: 0, y: 1)])
    }

    @Test func 重发翻译一字不差_存盘也认得() throws {
        let settings = try #require(DesktopSettings(html: html(#"{"paddleToken":"@desktop:paddleToken","modelApiKey":"@desktop:modelApiKey","lanId":"abc-1"}"#)))
        #expect(settings.computer == "abc-1")
        let bodies = try Set((0..<30).map { _ in try TranslationOrder(settings: settings, jobBefore: nil).body })
        #expect(bodies.count == 1)
        let shelf = LocalShelf(root: FileManager.default.temporaryDirectory.appending(path: "orders-\(UUID().uuidString)"))
        let order = try TranslationOrder(settings: settings, jobBefore: "job-1")
        try shelf.keep(order, of: "book")
        #expect(shelf.order(of: "book") == order)
        try shelf.keep(nil, of: "book")
        #expect(shelf.order(of: "book") == nil)
    }

    @Test func 哪些错要留着原样重发() {
        #expect(TranslationOrder.stillOpen(after: APIError.unreachable))
        #expect(TranslationOrder.stillOpen(after: APIError.server(status: 409, reason: "idempotency_key_in_flight", message: "")))
        #expect(!TranslationOrder.stillOpen(after: APIError.server(status: 409, reason: "idempotency_key_reused", message: "")))
        #expect(!TranslationOrder.stillOpen(after: APIError.server(status: 400, reason: nil, message: "")))
    }

    @Test func 一台电脑一份_升级后接得上() throws {
        let home = FileManager.default.temporaryDirectory.appending(path: "home-\(UUID().uuidString)")
        let a = ServerLink(text: "http://192.168.1.5:40100/?k=aaa")!, b = ServerLink(text: "http://192.168.1.6:40100/?k=bbb")!
        let old = LocalShelf.of(a, computer: nil, home: home)
        old.keep(LocalShelf.Reading(position: .init(page: 7, y: 0.5), mode: "source"), of: "book")
        #expect(LocalShelf.of(b, computer: nil, home: home).root != old.root)
        #expect(!old.root.path().contains("aaa"), "访问码不能出现在文件夹名里")
        let named = LocalShelf.of(a, computer: "id-a", home: home)
        #expect(named.reading(of: "book")?.position.page == 7)
        named.removeAllDownloads()
        #expect(named.reading(of: "book")?.position.page == 7, "清下载不动读到哪")
        // 换了访问码还是那台。
        #expect(LocalShelf.of(ServerLink(text: "http://10.0.0.2:40100/?k=ccc")!, computer: "id-a", home: home).root == named.root)
        #expect(LocalShelf.of(b, computer: "../x", home: home).root.lastPathComponent.hasPrefix("token-"))
    }
}
