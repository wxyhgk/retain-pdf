import SwiftUI

@main
struct RetainPDFApp: App {
    @State private var model = AppModel()
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            Group {
                if model.link == nil { ConnectView() } else { LibraryView() }
            }
            .environment(model)
            .onOpenURL { url in Task { await model.receive([url]) } }
            .onChange(of: phase, initial: true) { _, phase in
                if phase == .active { Task { await model.wake() } }
            }
        }
    }
}
