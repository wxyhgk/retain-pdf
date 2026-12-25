import XCTest

/// 主线之外的操作：点高亮、跳页、双页、取消、给这一页记一条、转屏。要先起 test-desktop.mjs，见 README。
/// 一台「电脑」一次只给一台设备跑：两台同时跑，会看到对方的笔记、删掉对方的高亮。
@MainActor final class MoreFlowTests: XCTestCase {
    private var app: XCUIApplication!

    override func setUp() async throws {
        continueAfterFailure = false
        app = XCUIApplication()
        app.launchEnvironment["RETAINPDF_LINK"] = ProcessInfo.processInfo.environment["RETAINPDF_LINK"] ?? "http://127.0.0.1:40180/?k=0123456789abcdef0123456789abcdef0123456789abcdef"
        app.launch()
        let book = app.buttons.matching(identifier: "book").containing(NSPredicate(format: "label CONTAINS '翻好的一本' AND NOT label CONTAINS '马上'")).firstMatch
        XCTAssertTrue(book.waitForExistence(timeout: 20))
        book.tap()
        XCTAssertTrue(pdf("translated").waitForExistence(timeout: 20))
        sleep(1)
    }

    private func pdf(_ pane: String) -> XCUIElement { app.descendants(matching: .any)["pdf-\(pane)"].firstMatch }
    private func shot(_ name: String) {
        let item = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        item.name = name
        item.lifetime = .keepAlways
        add(item)
    }
    private func row(_ text: String) -> XCUIElement {
        app.descendants(matching: .any).matching(identifier: "annotation").containing(NSPredicate(format: "label CONTAINS %@", text)).firstMatch
    }
    private func jump(_ page: String) {
        app.buttons["page"].tap()
        let field = app.alerts.textFields.firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 5))
        field.typeText(page)
        app.alerts.buttons["去"].tap()
        sleep(1)
    }

    func test1_跳页_超出的收住_退出再进还在那页() {
        jump("9")
        XCTAssertEqual(app.buttons["page"].label, "9 / 17")
        jump("999")
        XCTAssertEqual(app.buttons["page"].label, "17 / 17")
        jump("4")
        sleep(1)
        app.navigationBars.buttons.firstMatch.tap()
        app.buttons.matching(identifier: "book").containing(NSPredicate(format: "label CONTAINS '翻好的一本' AND NOT label CONTAINS '马上'")).firstMatch.tap()
        XCTAssertTrue(pdf("translated").waitForExistence(timeout: 10))
        sleep(1)
        XCTAssertEqual(app.buttons["page"].label, "4 / 17")
    }

    func test2_划一条_点它出菜单_删掉() {
        // 页面占满宽，标题第一行的位置跟着宽度走。按在字上：长按会吸到旁边的词，单点不会。
        let pane = pdf("translated")
        let spot = pane.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: pane.frame.width * 0.45, dy: pane.frame.width * 0.19))
        let blank = pane.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: pane.frame.width * 0.5, dy: pane.frame.width * 1.33))
        spot.press(forDuration: 1.2)
        XCTAssertTrue(app.menuItems["高亮"].firstMatch.waitForExistence(timeout: 5))
        app.menuItems["高亮"].firstMatch.tap()
        sleep(2)
        spot.tap()
        XCTAssertTrue(app.menuItems["删除"].firstMatch.waitForExistence(timeout: 5), "点高亮要出菜单")
        XCTAssertFalse(app.menuItems["移除"].exists, "出的是系统自己的菜单，在那里删存不下来")
        shot("点高亮")
        blank.tap()
        sleep(1)
        spot.press(forDuration: 1.2)
        XCTAssertTrue(app.menuItems["高亮"].firstMatch.waitForExistence(timeout: 5), "划过的字还能再选")
        blank.tap()
        sleep(1)
        spot.tap()
        XCTAssertTrue(app.menuItems["删除"].firstMatch.waitForExistence(timeout: 5), "选过字以后，高亮还能点")
        app.menuItems["删除"].firstMatch.tap()
        sleep(1)
        spot.tap()
        XCTAssertFalse(app.menuItems["删除"].firstMatch.waitForExistence(timeout: 2), "删了就点不出来了")
    }

    func test3_给这一页记一条_取消不留() {
        jump("3")
        app.buttons["批注"].firstMatch.tap()
        app.buttons["在这一页记一条"].tap()
        let note = app.textViews["note"]
        XCTAssertTrue(note.waitForExistence(timeout: 5))
        note.typeText("do not keep")
        app.buttons["取消"].tap()
        if !app.buttons["在这一页记一条"].waitForExistence(timeout: 2) { app.buttons["批注"].firstMatch.tap() }
        XCTAssertFalse(row("do not keep").waitForExistence(timeout: 2))
        app.buttons["在这一页记一条"].tap()
        XCTAssertTrue(note.waitForExistence(timeout: 5))
        note.typeText("page three")
        app.buttons["完成"].tap()
        if !app.buttons["在这一页记一条"].waitForExistence(timeout: 2) { app.buttons["批注"].firstMatch.tap() }
        XCTAssertTrue(row("page three").waitForExistence(timeout: 5))
        XCTAssertTrue(app.staticTexts["第 3 页"].exists)
        shot("按页记的")
    }

    /// iOS 18.3 的平板模拟器上，切回来时测试工具自己有时会崩（栈顶是 XCTAutomationSupport 的 runtime_issue_os_log_fault_callback），重跑就行。
    func test4_切到后台再回来_写的字还在() {
        app.buttons["批注"].firstMatch.tap()
        app.buttons["在这一页记一条"].tap()
        let note = app.textViews["note"]
        XCTAssertTrue(note.waitForExistence(timeout: 5))
        let text = "half \(Int.random(in: 1000...9999))"
        note.typeText(text)
        XCUIApplication(bundleIdentifier: "com.apple.Preferences").activate()
        sleep(3)
        app.activate()
        XCTAssertTrue(note.waitForExistence(timeout: 5))
        XCTAssertEqual(note.value as? String, text)
        note.tap() // 平板上那张会重建，光标没了；点回去落在哪不一定，所以下面不管先后。
        note.typeText(" done")
        app.buttons["完成"].tap()
        if !app.buttons["在这一页记一条"].waitForExistence(timeout: 2) { app.buttons["批注"].firstMatch.tap() }
        XCTAssertTrue(row(text).waitForExistence(timeout: 5))
        let saved = app.descendants(matching: .any).matching(identifier: "annotation").containing(NSPredicate(format: "label CONTAINS %@", text))
        XCTAssertEqual(saved.count, 1, "中途存过的和最后存的是同一条")
        XCTAssertTrue(saved.firstMatch.label.contains("done"), "回来以后写的也要在")
    }

    func test5_横屏对照_转回来_双页() {
        defer { XCUIDevice.shared.orientation = .portrait }
        jump("6")
        XCUIDevice.shared.orientation = .landscapeLeft
        sleep(2)
        app.segmentedControls.buttons["对照"].tap()
        sleep(2)
        XCUIDevice.shared.orientation = .portrait
        sleep(2)
        XCTAssertEqual(app.buttons["page"].label.split(separator: " ").first, "6", "转屏、换看法都留在第 6 页")
        shot("转回来")
        if app.buttons["双页"].exists {
            app.segmentedControls.buttons["译文"].tap()
            app.buttons["双页"].tap()
            sleep(2)
            shot("双页")
            XCTAssertTrue(["5", "6"].contains(app.buttons["page"].label.split(separator: " ").first.map(String.init)))
            app.buttons["单页"].tap()
        }
    }
}
