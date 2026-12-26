# RetainPDF for iPhone / iPad

连着你电脑上 RetainPDF 的客户端：翻译在电脑上跑，手机、平板看书和批注，离线也行。
为什么这样做、批注怎么同步，见 [iPhone、iPad 客户端](../../docs/ops/planning/ios-client/README.md)。

## 装到自己的设备

1. 用 Xcode 26 或更新的版本打开 `RetainPDF.xcodeproj`。
2. 在这个目录建一个 `Local.xcconfig`（不进 git），写一行 `DEVELOPMENT_TEAM = 你的团队编号`。免费账号还要换包名，再加一行
   `RETAINPDF_BUNDLE_ID = 你自己的包名`；免费账号装的 App 七天后要重装一次。
3. 选中自己的设备，运行。
4. 电脑上「设置 → 局域网共享」打开，用 App 扫二维码。

## 发到 TestFlight

App Store Connect 里的 App 叫 RetainPDF，包名 `com.wxyhgk.retainpdf.mobile`。每传一次先把 `RetainPDF.xcconfig` 的 `CURRENT_PROJECT_VERSION` 加一，
界面测试手机、平板都过了再传。签名和上传都用 Xcode 里登录的账号，不用连手机：

```bash
xcodebuild archive -project frontend/ios/RetainPDF.xcodeproj -scheme RetainPDF -destination 'generic/platform=iOS' \
  -archivePath /tmp/RetainPDF.xcarchive -allowProvisioningUpdates
xcodebuild -exportArchive -archivePath /tmp/RetainPDF.xcarchive -exportPath /tmp/RetainPDF-upload \
  -exportOptionsPlist frontend/ios/devtools/testflight.plist -allowProvisioningUpdates
```

`testflight.plist` 写着只给内部测试：这样传上去的构建不能发给外面的人，也不用过审核。

## 目录

| 位置 | 内容 |
|---|---|
| `RetainKit/` | 不带界面的那一半：地址和访问码、接口、批注离线排队、本机文件。逻辑都放这里，能在 Mac 上直接测 |
| `RetainPDF/` | 界面：`Library/` 书库和设置，`Reader/` 阅读和批注，`AppModel.swift` 管连接、书单、任务 |
| `RetainPDFUITests/` | 在模拟器里走一遍主要流程 |
| `devtools/test-desktop.mjs` | 界面测试用的「电脑」：真后端 + 桌面版真的局域网网关，临时数据目录，不碰你的书库，不花钱 |

## 测试

```bash
swift test --package-path frontend/ios/RetainKit      # 几秒；CI 也跑这个，再编一遍 App

cargo build -p retainpdf-api                          # 界面测试要真后端
PATH=$PWD/backend/.venv/bin:$PATH node frontend/ios/devtools/test-desktop.mjs    # 开着别关，看到 READY 再跑下面的
xcodebuild test -project frontend/ios/RetainPDF.xcodeproj -scheme RetainPDF \
  -destination 'platform=iOS Simulator,name=iPad Pro 11-inch (M4)'
```

界面测试在 CI 上不跑（要编整个后端）。改了界面，手机、平板各跑一遍（一台跑完再跑另一台，它们共用一台「电脑」，同时跑会互相打架），再看看测试结果里的截图：按钮颜色、边距这些测试看不出来。
