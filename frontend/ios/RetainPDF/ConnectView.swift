import AVFoundation
import RetainKit
import SwiftUI
import VisionKit

/// 第一次打开、或者访问码失效后：扫电脑上的二维码，扫不了就粘贴链接。
struct ConnectView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    var reconnecting = false
    @State private var text = ""
    @State private var scanning = false
    @State private var busy = false
    @State private var problem: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Spacer()
            Text("连上电脑").font(.largeTitle.bold())
            Text("在电脑上的 RetainPDF 里打开「设置 → 局域网共享」，扫那里的二维码。手机、平板要和电脑在同一个 Wi‑Fi。")
                .foregroundStyle(.secondary)
            if let name = model.waiting.first {
                Text("连上以后，《\(name)》\(model.waiting.count > 1 ? "等 \(model.waiting.count) 个" : "")会传到电脑的书库。")
            }
            if DataScannerViewController.isSupported {
                Button { Task { await scan() } } label: { filled("扫二维码") }
            }
            HStack {
                TextField("或者粘贴链接", text: $text)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .keyboardType(.URL)
                    .submitLabel(.go)
                    .onSubmit { connect(text) }
                    .accessibilityIdentifier("link")
                if !text.isEmpty {
                    Button("连接") { connect(text) }.fontWeight(.semibold)
                }
            }
            .padding(14)
            .background(Color(.secondarySystemBackground), in: .rect(cornerRadius: 12))
            Group {
                if busy {
                    HStack(spacing: 8) { ProgressView(); Text("正在连接…") }
                } else if let problem {
                    Text(problem)
                }
            }
            .font(.callout)
            .foregroundStyle(.secondary)
            .frame(minHeight: 44, alignment: .topLeading)
            Spacer()
            Spacer()
        }
        .disabled(busy)
        .padding(24)
        .frame(maxWidth: 460)
        .frame(maxWidth: .infinity)
        .task { await model.receiveWaiting() }
        .sheet(isPresented: $scanning) {
            Scanner { found in
                scanning = false
                connect(found)
            }
            .ignoresSafeArea()
        }
    }

    private func filled(_ title: String) -> some View {
        Text(title).fontWeight(.semibold).frame(maxWidth: .infinity).padding(14)
            .foregroundStyle(Color(.systemBackground))
            .background(.tint, in: .rect(cornerRadius: 12))
    }

    private func scan() async {
        guard await AVCaptureDevice.requestAccess(for: .video) else {
            problem = "没有相机权限。到系统设置里打开，或者粘贴链接。"
            return
        }
        scanning = true
    }

    private func connect(_ text: String) {
        guard !busy else { return }
        guard let link = ServerLink(text: text) else {
            problem = "这不是「局域网共享」的链接。要整条复制，里面带着访问码。"
            return
        }
        busy = true
        problem = nil
        Task {
            defer { busy = false }
            do {
                try await model.connect(link)
                if reconnecting { dismiss() }
            } catch APIError.unauthorized {
                problem = "访问码不对，可能重置过。在电脑上重新扫一次。"
            } catch {
                problem = error.localizedDescription
            }
        }
    }
}

private struct Scanner: UIViewControllerRepresentable {
    let found: (String) -> Void

    func makeCoordinator() -> Coordinator { Coordinator(found: found) }

    func makeUIViewController(context: Context) -> DataScannerViewController {
        let scanner = DataScannerViewController(recognizedDataTypes: [.barcode(symbologies: [.qr])], isHighlightingEnabled: true)
        scanner.delegate = context.coordinator
        try? scanner.startScanning()
        return scanner
    }

    func updateUIViewController(_ controller: DataScannerViewController, context: Context) {}
    static func dismantleUIViewController(_ controller: DataScannerViewController, coordinator: Coordinator) { controller.stopScanning() }

    final class Coordinator: DataScannerViewControllerDelegate {
        private let found: (String) -> Void
        private var done = false
        init(found: @escaping (String) -> Void) { self.found = found }

        func dataScanner(_ scanner: DataScannerViewController, didAdd items: [RecognizedItem], allItems: [RecognizedItem]) {
            for case let .barcode(code) in items where !done {
                // 别的二维码不管，接着扫。
                guard let text = code.payloadStringValue, ServerLink(text: text) != nil else { continue }
                done = true
                found(text)
            }
        }
    }
}
