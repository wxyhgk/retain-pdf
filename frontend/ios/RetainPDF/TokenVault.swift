import Foundation
import RetainKit
import Security

/// 地址和访问码放钥匙串：拿到访问码就能用电脑上的 Key 发请求。只留在这台设备，不进备份。
enum TokenVault {
    private static let query: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrService as String: "retainpdf.lan",
        kSecAttrAccount as String: "link",
    ]

    static func load() -> ServerLink? {
        var result: CFTypeRef?
        guard SecItemCopyMatching(query.merging([kSecReturnData as String: true]) { $1 } as CFDictionary, &result) == errSecSuccess,
              let data = result as? Data else { return nil }
        return try? JSONDecoder().decode(ServerLink.self, from: data)
    }

    static func save(_ link: ServerLink) {
        SecItemDelete(query as CFDictionary)
        guard let data = try? JSONEncoder().encode(link) else { return }
        SecItemAdd(query.merging([
            kSecValueData as String: data,
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
        ]) { $1 } as CFDictionary, nil)
    }

    static func clear() { SecItemDelete(query as CFDictionary) }
}
