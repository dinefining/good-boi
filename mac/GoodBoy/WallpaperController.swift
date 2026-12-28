import AppKit
import QuartzCore

/// Owns one wallpaper window per display and feeds the scenes the cursor,
/// their visibility, and how hard they are allowed to work.
final class WallpaperController: NSObject {
    private let settings: Settings
    private let system = SystemMonitor()
    private var windows: [WallpaperWindow] = []
    private var link: CADisplayLink?
    private var lastMouse = NSPoint(x: -1, y: -1)
    private var lastMove = CACurrentMediaTime()
    private var slowPolling = false
    private var layout: [String] = []
    private var rebuild: DispatchWorkItem?
    private var running = false

    init(settings: Settings) {
        self.settings = settings
        super.init()
    }

    func start() {
        guard !running else { return }
        running = true
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(settingsChanged), name: .settingsChanged, object: nil)
        center.addObserver(self, selector: #selector(screensChanged), name: NSApplication.didChangeScreenParametersNotification, object: nil)
        center.addObserver(self, selector: #selector(occlusionChanged), name: NSWindow.didChangeOcclusionStateNotification, object: nil)
        system.onChange = { [weak self] in self?.apply() }
        buildWindows()
    }

    // MARK: Displays

    private var wantedScreens: [NSScreen] {
        settings.allDisplays ? NSScreen.screens : Array(NSScreen.screens.prefix(1)) // the first has the menu bar
    }

    private func describe(_ screens: [NSScreen]) -> [String] {
        screens.map { "\($0.displayID) \($0.frame) \($0.backingScaleFactor)" }
    }

    private func buildWindows() {
        let screens = wantedScreens
        layout = describe(screens)
        windows.forEach { $0.tearDown() }
        windows = screens.map { screen in
            let window = WallpaperWindow(screen: screen)
            window.scene.onReady = { [weak self, weak window] in
                window?.forgetState()
                self?.lastMouse = NSPoint(x: -1, y: -1)
                self?.apply()
            }
            return window
        }
        startLink()
    }

    @objc private func screensChanged() {
        // Displays report several changes as they settle, so wait for the last one.
        rebuild?.cancel()
        let work = DispatchWorkItem { [weak self] in
            guard let self, self.describe(self.wantedScreens) != self.layout else { return }
            self.buildWindows()
        }
        rebuild = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6, execute: work)
    }

    @objc private func settingsChanged() {
        if describe(wantedScreens) != layout { buildWindows() }
        apply()
    }

    // MARK: Visibility, power and heat

    @objc private func occlusionChanged(_ note: Notification) {
        guard let window = note.object as? WallpaperWindow, windows.contains(window) else { return }
        applyVisibility()
    }

    private func apply() {
        let saver: Bool
        switch settings.powerSaving {
        case .always: saver = true
        case .never: saver = false
        case .onBattery: saver = system.onBattery || system.lowPower
        }
        for window in windows {
            window.scene.call("setQuality('\(settings.quality.rawValue)')")
            window.scene.call("setPowerMode('\(saver ? "saver" : "normal")')")
            window.scene.call("setTierDrop(\(system.hot ? 1 : 0))")
            window.scene.call("setLight('\(settings.light.rawValue)')")
            window.scene.call("setTop(\(Int(window.topInset)))")
        }
        applyVisibility()
    }

    private func applyVisibility() {
        let allowed = !settings.paused && !system.away
        var any = false
        for window in windows {
            let visible = allowed && window.occlusionState.contains(.visible)
            window.setSceneVisible(visible)
            any = any || visible
        }
        link?.isPaused = !any
    }

    // MARK: Cursor

    private func startLink() {
        link?.invalidate()
        link = NSScreen.screens.first?.displayLink(target: self, selector: #selector(readCursor))
        slowPolling = false
        link?.preferredFrameRateRange = CAFrameRateRange(minimum: 20, maximum: 60, preferred: 30)
        link?.add(to: .main, forMode: .common)
    }

    @objc private func readCursor() {
        let mouse = NSEvent.mouseLocation, now = CACurrentMediaTime()
        guard mouse != lastMouse else {
            if !slowPolling, now - lastMove > 10 { setPolling(slow: true) }
            return
        }
        lastMouse = mouse
        lastMove = now
        if slowPolling { setPolling(slow: false) }
        // Only the display under the cursor hears about it.
        guard let window = windows.first(where: { NSMouseInRect(mouse, $0.frame, false) }) else { return }
        let x = mouse.x - window.frame.minX, y = window.frame.maxY - mouse.y
        window.scene.call(String(format: "setPointer(%.1f,%.1f)", locale: Locale(identifier: "en_US_POSIX"), x, y))
    }

    private func setPolling(slow: Bool) {
        slowPolling = slow
        link?.preferredFrameRateRange = slow
            ? CAFrameRateRange(minimum: 8, maximum: 20, preferred: 15)
            : CAFrameRateRange(minimum: 20, maximum: 60, preferred: 30)
    }
}
