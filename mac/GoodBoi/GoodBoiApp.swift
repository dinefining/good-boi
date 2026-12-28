import AppKit

@main
enum GoodBoiApp {
    static func main() {
        let app = NSApplication.shared
        let delegate = AppDelegate()
        app.delegate = delegate
        app.setActivationPolicy(.accessory) // no Dock icon
        withExtendedLifetime(delegate) { app.run() }
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate {
    private let settings = Settings.shared
    private var wallpaper: WallpaperController!
    private var menu: StatusMenu!
    private var firstRun: FirstRunWindow?

    func applicationDidFinishLaunching(_ notification: Notification) {
        wallpaper = WallpaperController(settings: settings)
        menu = StatusMenu(settings: settings, wallpaper: wallpaper)
        if settings.hasStarted {
            wallpaper.start()
        } else {
            firstRun = FirstRunWindow { [weak self] in
                self?.settings.hasStarted = true
                self?.wallpaper.start()
                self?.firstRun = nil
            }
            firstRun?.show()
        }
    }

    // Opening the app again while it runs brings back the welcome window.
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if firstRun == nil {
            firstRun = FirstRunWindow { [weak self] in self?.firstRun = nil }
        }
        firstRun?.show()
        return false
    }
}
