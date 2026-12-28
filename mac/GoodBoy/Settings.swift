import Foundation

extension Notification.Name {
    static let settingsChanged = Notification.Name("GoodBoySettingsChanged")
}

enum Quality: String, CaseIterable {
    case auto, low, medium, high, ultra
    var title: String { rawValue.capitalized }
}

/// The light over the meadow. The names are the ones the page uses.
enum Light: String, CaseIterable {
    case auto, dawn, day, sunset = "set", night
    var title: String {
        switch self {
        case .auto: return "Follow the Time of Day"
        case .dawn: return "Dawn"
        case .day: return "Day"
        case .sunset: return "Sunset"
        case .night: return "Night"
        }
    }
}

enum PowerSaving: String, CaseIterable {
    case onBattery, always, never
    var title: String {
        switch self {
        case .onBattery: return "On Battery Automatically"
        case .always: return "Always"
        case .never: return "Never"
        }
    }
}

final class Settings {
    static let shared = Settings()
    private let store = UserDefaults.standard

    init() { store.register(defaults: ["allDisplays": true]) }

    private func changed() { NotificationCenter.default.post(name: .settingsChanged, object: nil) }

    var hasStarted: Bool {
        get { store.bool(forKey: "hasStarted") }
        set { store.set(newValue, forKey: "hasStarted") }
    }
    var paused: Bool {
        get { store.bool(forKey: "paused") }
        set { store.set(newValue, forKey: "paused"); changed() }
    }
    var allDisplays: Bool {
        get { store.bool(forKey: "allDisplays") }
        set { store.set(newValue, forKey: "allDisplays"); changed() }
    }
    var light: Light {
        get { Light(rawValue: store.string(forKey: "light") ?? "") ?? .auto }
        set { if newValue != light { store.set(newValue.rawValue, forKey: "light"); changed() } }
    }
    var quality: Quality {
        get { Quality(rawValue: store.string(forKey: "quality") ?? "") ?? .auto }
        set { store.set(newValue.rawValue, forKey: "quality"); changed() }
    }
    var powerSaving: PowerSaving {
        get { PowerSaving(rawValue: store.string(forKey: "powerSaving") ?? "") ?? .onBattery }
        set { store.set(newValue.rawValue, forKey: "powerSaving"); changed() }
    }
}
