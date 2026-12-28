import AppKit
import IOKit.ps

/// Watches the things that should slow Good Boi down or stop it: sleep, the
/// screensaver, the lock screen, user switching, battery, Low Power Mode and heat.
final class SystemMonitor {
    var onChange: (() -> Void)?

    private(set) var onBattery = false
    private var reasons = Set<String>()
    private var powerSource: CFRunLoopSource?

    /// True while nobody can see the desktop, whatever the windows report.
    var away: Bool { !reasons.isEmpty }
    var lowPower: Bool { ProcessInfo.processInfo.isLowPowerModeEnabled }
    var hot: Bool {
        let state = ProcessInfo.processInfo.thermalState
        return state == .serious || state == .critical
    }

    init() {
        let workspace = NSWorkspace.shared.notificationCenter
        pair(workspace, "displays", NSWorkspace.screensDidSleepNotification, NSWorkspace.screensDidWakeNotification)
        pair(workspace, "sleep", NSWorkspace.willSleepNotification, NSWorkspace.didWakeNotification)
        pair(workspace, "session", NSWorkspace.sessionDidResignActiveNotification, NSWorkspace.sessionDidBecomeActiveNotification)
        let system = DistributedNotificationCenter.default()
        pair(system, "saver", .init("com.apple.screensaver.didstart"), .init("com.apple.screensaver.didstop"))
        pair(system, "lock", .init("com.apple.screenIsLocked"), .init("com.apple.screenIsUnlocked"))

        for name in [Notification.Name.NSProcessInfoPowerStateDidChange, ProcessInfo.thermalStateDidChangeNotification] {
            NotificationCenter.default.addObserver(forName: name, object: nil, queue: .main) { [weak self] _ in self?.onChange?() }
        }

        readPower()
        let context = Unmanaged.passUnretained(self).toOpaque()
        powerSource = IOPSNotificationCreateRunLoopSource({ context in
            guard let context else { return }
            let monitor = Unmanaged<SystemMonitor>.fromOpaque(context).takeUnretainedValue()
            monitor.readPower()
            monitor.onChange?()
        }, context)?.takeRetainedValue()
        if let powerSource { CFRunLoopAddSource(CFRunLoopGetMain(), powerSource, .defaultMode) }
    }

    deinit {
        if let powerSource { CFRunLoopRemoveSource(CFRunLoopGetMain(), powerSource, .defaultMode) }
    }

    private func pair(_ center: NotificationCenter, _ reason: String, _ start: Notification.Name, _ end: Notification.Name) {
        center.addObserver(forName: start, object: nil, queue: .main) { [weak self] _ in
            self?.reasons.insert(reason)
            self?.onChange?()
        }
        center.addObserver(forName: end, object: nil, queue: .main) { [weak self] _ in
            self?.reasons.remove(reason)
            self?.onChange?()
        }
    }

    private func readPower() {
        let info = IOPSCopyPowerSourcesInfo().takeRetainedValue()
        let type = IOPSGetProvidingPowerSourceType(info)?.takeUnretainedValue() as String?
        onBattery = type == kIOPMBatteryPowerKey
    }
}
