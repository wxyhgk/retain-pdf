import XCTest

/// 界面上走一遍。要先起 `node frontend/ios/devtools/test-desktop.mjs`，见 README。
/// 每条用例 App 都从空白开始，电脑那边的书和批注接着上一条的。
@MainActor final class ReaderFlowTests: XCTestCase {
    private var app: XCUIApplication!
    private var link: String {
        ProcessInfo.processInfo.environment["RETAINPDF_LINK"] ?? "http://127.0.0.1:40180/?k=0123456789abcdef0123456789abcdef0123456789abcdef"
    }

    override func setUp() async throws { continueAfterFailure = false }

    private func launch(link: String? = nil, keep: Bool = false) {
        app = XCUIApplication()
        app.launchEnvironment["RETAINPDF_LINK"] = link ?? self.link
        if keep { app.launchEnvironment["RETAINPDF_KEEP"] = "1" }
        app.launch()
    }

    private func shot(_ name: String) {
        let item = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        item.name = name
        item.lifetime = .keepAlways
        add(item)
    }

    private func open(_ title: String, file: StaticString = #filePath, line: UInt = #line) {
        let book = app.buttons.matching(identifier: "book").containing(NSPredicate(format: "label CONTAINS %@", title)).firstMatch
        XCTAssertTrue(book.waitForExistence(timeout: 20), "书架上没有《\(title)》", file: file, line: line)
        book.tap()
    }

    private func pdf(_ pane: String) -> XCUIElement { app.descendants(matching: .any)["pdf-\(pane)"].firstMatch }

    /// 在书上长按选中一段字，点菜单里的那一项。
    private func select(_ pane: String, at y: CGFloat, then action: String) {
        let view = pdf(pane)
        XCTAssertTrue(view.waitForExistence(timeout: 20))
        sleep(1)
        view.coordinate(withNormalizedOffset: CGVector(dx: 0.4, dy: y)).press(forDuration: 1.2)
        let item = app.menuItems[action].firstMatch
        if !item.waitForExistence(timeout: 4) { shot("没出菜单") }
        XCTAssertTrue(item.exists, "长按后菜单里没有「\(action)」")
        item.tap()
    }

    func test1_读译文_对照_翻页() {
        launch()
        shot("书库")
        open("翻好的一本")
        XCTAssertTrue(pdf("translated").waitForExistence(timeout: 20))
        sleep(2)
        shot("译文")
        pdf("translated").swipeUp()
        pdf("translated").swipeUp()
        sleep(1)
        let page = app.buttons["page"].label
        XCTAssertNotEqual(page.prefix(1), "1")
        app.segmentedControls.buttons["原文"].tap()
        XCTAssertTrue(pdf("source").waitForExistence(timeout: 20))
        sleep(1)
        XCTAssertEqual(app.buttons["page"].label.split(separator: " ").first, page.split(separator: " ").first, "换栏要留在同一页")
        shot("原文")
        if app.segmentedControls.buttons["对照"].exists {
            app.segmentedControls.buttons["对照"].tap()
            sleep(1)
            pdf("source").swipeUp()
            sleep(2)
            shot("对照")
        }
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        sleep(2)
        XCTAssertTrue(app.segmentedControls.buttons["对照"].exists, "横过来都能对照")
        app.segmentedControls.buttons["对照"].tap()
        sleep(2)
        shot("横屏对照")
        app.navigationBars.buttons.firstMatch.tap()
        XCTAssertTrue(app.buttons["book"].firstMatch.waitForExistence(timeout: 5), "左上角能退回书架")
    }

    func test2_高亮_批注_撤销() {
        launch()
        open("翻好的一本")
        app.segmentedControls.buttons["原文"].tap()
        select("source", at: 0.165, then: "批注")
        let note = app.textViews["note"]
        XCTAssertTrue(note.waitForExistence(timeout: 5))
        note.typeText("check this")
        shot("写批注")
        app.buttons["完成"].tap()
        sleep(2)
        shot("高亮画上了")
        app.buttons["批注"].firstMatch.tap()
        let row = app.descendants(matching: .any).matching(identifier: "annotation").containing(NSPredicate(format: "label CONTAINS 'check this'")).firstMatch
        XCTAssertTrue(row.waitForExistence(timeout: 5))
        shot("批注单子")
        row.swipeLeft()
        app.buttons["删除"].firstMatch.tap()
        XCTAssertTrue(app.buttons["撤销"].waitForExistence(timeout: 3))
        shot("删了能撤销")
        app.buttons["撤销"].tap()
        XCTAssertTrue(row.waitForExistence(timeout: 5))
    }

    func test3_没翻译的书_点翻译_失败说原因() {
        launch()
        open("没翻译的一本")
        app.segmentedControls.buttons["译文"].tap()
        // 别的设备先试过的话，写的是「重新翻译」。
        let translate = app.buttons.matching(NSPredicate(format: "label IN {'翻译', '重新翻译'}")).firstMatch
        XCTAssertTrue(translate.waitForExistence(timeout: 20))
        shot("还没翻译")
        translate.tap()
        XCTAssertTrue(app.staticTexts["没翻成"].waitForExistence(timeout: 90))
        shot("没翻成")
    }

    func test3b_点翻译_看着进度_翻完自己出来() {
        launch()
        open("马上翻好的一本")
        app.segmentedControls.buttons["译文"].tap()
        let translate = app.buttons["翻译"].firstMatch
        if translate.waitForExistence(timeout: 5) {
            translate.tap()
            XCTAssertTrue(app.staticTexts["翻译中"].waitForExistence(timeout: 10))
            shot("翻译中")
        }
        XCTAssertTrue(pdf("translated").waitForExistence(timeout: 30), "翻完要自己把译文拿下来")
    }

    func test4_断网也能看_写了等连上再传() {
        launch()
        open("翻好的一本")
        XCTAssertTrue(pdf("translated").waitForExistence(timeout: 20))
        sleep(4)
        app.terminate()
        // 换成一个没人听的端口：相当于离开了家里的 Wi‑Fi。
        launch(link: link.replacingOccurrences(of: ":40180", with: ":40199"), keep: true)
        open("翻好的一本")
        select("translated", at: 0.4, then: "高亮")
        sleep(1)
        shot("断网也能划")
        app.terminate()
        launch(keep: true)
        open("翻好的一本")
        app.buttons["批注"].firstMatch.tap()
        XCTAssertTrue(app.descendants(matching: .any)["annotation"].firstMatch.waitForExistence(timeout: 5))
        shot("连上以后")
    }

    func test5_访问码失效() {
        launch(link: link.replacingOccurrences(of: "k=0", with: "k=1"))
        XCTAssertTrue(app.buttons["访问码失效了，重新连一次"].waitForExistence(timeout: 20))
        shot("访问码失效")
        app.buttons["访问码失效了，重新连一次"].tap()
        XCTAssertTrue(app.textFields["link"].waitForExistence(timeout: 5))
        shot("连电脑")
    }

    func test6_粘贴链接连上_重开还连着() {
        launch(link: "none")
        let field = app.textFields["link"]
        XCTAssertTrue(field.waitForExistence(timeout: 10))
        field.tap()
        field.typeText("https://example.com\n")
        XCTAssertTrue(app.staticTexts.containing(NSPredicate(format: "label CONTAINS '不是'")).firstMatch.waitForExistence(timeout: 3))
        field.tap()
        field.typeText(XCUIKeyboardKey.delete.rawValue.padding(toLength: 24, withPad: XCUIKeyboardKey.delete.rawValue, startingAt: 0))
        field.typeText(link + "\n")
        XCTAssertTrue(app.buttons["book"].firstMatch.waitForExistence(timeout: 20))
        app.terminate()
        app = XCUIApplication()
        app.launch()
        XCTAssertTrue(app.buttons["book"].firstMatch.waitForExistence(timeout: 20), "访问码存在钥匙串里")
        shot("深色书库")
        app.buttons["设置"].tap()
        XCTAssertTrue(app.buttons["断开"].waitForExistence(timeout: 5))
        shot("设置")
        app.buttons["断开"].tap()
        XCTAssertTrue(field.waitForExistence(timeout: 5))
    }
}
