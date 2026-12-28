import AppKit
import ServiceManagement

final class StatusMenu: NSObject, NSMenuDelegate, NSWindowDelegate {
    private let settings: Settings
    private let wallpaper: WallpaperController
    private let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
    private var meadowWindow: NSWindow?

    init(settings: Settings, wallpaper: WallpaperController) {
        self.settings = settings
        self.wallpaper = wallpaper
        super.init()
        let image = NSImage(data: Data(Self.dog.utf8))
        image?.size = NSSize(width: 18, height: 18)
        image?.isTemplate = true // black or white, to suit the menu bar
        image?.accessibilityDescription = "Good Boy"
        item.button?.image = image
        let menu = NSMenu()
        menu.delegate = self
        item.menu = menu
    }

    // Rebuilt each time it opens, so every tick mark is current.
    func menuNeedsUpdate(_ menu: NSMenu) {
        menu.removeAllItems()
        add(menu, settings.paused ? "Resume" : "Pause", #selector(togglePause))
        menu.addItem(.separator())

        let quality = submenu(menu, "Quality")
        for q in Quality.allCases {
            add(quality, q.title, #selector(pickQuality), on: settings.quality == q).representedObject = q.rawValue
        }
        let light = submenu(menu, "Light")
        for l in Light.allCases {
            add(light, l.title, #selector(pickLight), on: settings.light == l).representedObject = l.rawValue
        }
        let power = submenu(menu, "Power Saving")
        for p in PowerSaving.allCases {
            add(power, p.title, #selector(pickPower), on: settings.powerSaving == p).representedObject = p.rawValue
        }
        menu.addItem(.separator())
        add(menu, "Show on All Displays", #selector(toggleDisplays), on: settings.allDisplays)
        add(menu, "Launch at Login", #selector(toggleLogin), on: SMAppService.mainApp.status == .enabled)
        menu.addItem(.separator())
        add(menu, "Open in a Window", #selector(openWindow))
        add(menu, "Quit Good Boy", #selector(quit), key: "q")
    }

    @discardableResult
    private func add(_ menu: NSMenu, _ title: String, _ action: Selector, on: Bool = false, key: String = "") -> NSMenuItem {
        let entry = NSMenuItem(title: title, action: action, keyEquivalent: key)
        entry.target = self
        entry.state = on ? .on : .off
        menu.addItem(entry)
        return entry
    }

    private func submenu(_ menu: NSMenu, _ title: String) -> NSMenu {
        let entry = NSMenuItem(title: title, action: nil, keyEquivalent: ""), sub = NSMenu(title: title)
        entry.submenu = sub
        menu.addItem(entry)
        return sub
    }

    @objc private func togglePause() { settings.paused.toggle() }
    @objc private func pickQuality(_ sender: NSMenuItem) {
        if let raw = sender.representedObject as? String, let q = Quality(rawValue: raw) { settings.quality = q }
    }
    @objc private func pickPower(_ sender: NSMenuItem) {
        if let raw = sender.representedObject as? String, let p = PowerSaving(rawValue: raw) { settings.powerSaving = p }
    }
    @objc private func pickLight(_ sender: NSMenuItem) {
        if let raw = sender.representedObject as? String, let l = Light(rawValue: raw) { settings.light = l }
    }
    @objc private func toggleDisplays() { settings.allDisplays.toggle() }
    @objc private func quit() { NSApp.terminate(nil) }

    @objc private func toggleLogin() {
        let service = SMAppService.mainApp
        do {
            if service.status == .enabled { try service.unregister() } else { try service.register() }
            if service.status == .requiresApproval { SMAppService.openSystemSettingsLoginItems() }
        } catch {
            let alert = NSAlert()
            alert.messageText = "Launch at Login could not be changed"
            alert.informativeText = "Move Good Boy to the Applications folder and try again.\n\n\(error.localizedDescription)"
            NSApp.activate(ignoringOtherApps: true)
            alert.runModal()
        }
    }

    // The meadow in a normal window.
    @objc private func openWindow() {
        if meadowWindow == nil {
            let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1200, height: 750),
                                  styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
            window.title = "Good Boy"
            window.minSize = NSSize(width: 640, height: 400)
            window.isReleasedWhenClosed = false
            window.delegate = self
            window.contentView = SceneView(frame: NSRect(x: 0, y: 0, width: 1200, height: 750), query: "window")
            window.center()
            meadowWindow = window
        }
        NSApp.activate(ignoringOtherApps: true)
        meadowWindow?.makeKeyAndOrderFront(nil)
        (meadowWindow?.contentView as? SceneView)?.focus()
    }

    func windowWillClose(_ notification: Notification) {
        (meadowWindow?.contentView as? SceneView)?.close()
        meadowWindow = nil
    }

    /// A golden retriever, sitting.
    private static let dog = """
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 21 498 498">
    <path fill-rule="evenodd" d="M284 100C300 44 376 28 408 72C416 83 421 94 428 102L470 117C490 124 492 148 478 164C460 185 432 195 404 193C402 222 414 248 412 292C411 336 412 380 416 440C444 440 462 456 462 480C462 494 454 502 440 502L388 502C378 502 372 496 370 486C364 450 352 420 334 394C338 418 332 438 322 452C344 454 356 470 356 488C356 497 350 502 342 502L150 502C84 502 34 468 12 408C4 384 26 370 44 386C74 414 104 424 132 416C112 350 132 292 178 250C222 210 270 204 276 156C278 136 278 120 284 100ZM330 92C350 118 354 160 334 190C322 208 304 212 286 204C278 201 274 212 282 217C306 230 336 222 352 198C376 164 372 114 348 82C338 70 322 80 330 92Z"/>
    </svg>
    """
}
