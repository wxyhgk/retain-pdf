// swift-tools-version: 6.0
// iOS / iPad 客户端里不带界面的那一半：连电脑、接口、批注、离线排队。单独成包，`swift test` 在 Mac 上几秒跑完，不用开模拟器。
import PackageDescription

let package = Package(
    name: "RetainKit",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [.library(name: "RetainKit", targets: ["RetainKit"])],
    targets: [
        .target(name: "RetainKit"),
        .testTarget(name: "RetainKitTests", dependencies: ["RetainKit"]),
    ]
)
