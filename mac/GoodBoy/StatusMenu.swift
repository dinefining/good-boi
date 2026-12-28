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
        image?.accessibilityDescription = "Good Boi"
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
        add(menu, "Quit Good Boi", #selector(quit), key: "q")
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
            alert.informativeText = "Move Good Boi to the Applications folder and try again.\n\n\(error.localizedDescription)"
            NSApp.activate(ignoringOtherApps: true)
            alert.runModal()
        }
    }

    // The meadow in a normal window.
    @objc private func openWindow() {
        if meadowWindow == nil {
            let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1200, height: 750),
                                  styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
            window.title = "Good Boi"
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

    /// The dog in the menu bar, the same one as the browser tab.
    private static let dog = """
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="28 26 460 460"><path fill="#000" d="M215 70C258 73 303 92 341 117C349 122 354 130 355 139C358 157 367 170 381 177L447 207.3C439 233 449 255 473.6 257L472 267C470 280 460 288 448 288H352C320 288 296 312 293 343L284 435C170 458 78 432 33 344L81 273C87 264 91 254 93 243L101 180C119 209 142 239 164 262C169 268 177 270 185 269C209 267 232 259 250 246C257 241 260 233 260 224C256 172 240 120 215 70ZM187 70C195 67 203 70 207 77C229 124 244 173 249 222C249 229 246 234 241 238C224 250 205 256 186 258C180 258 175 257 171 253C139 220 113 183 94 141C91 134 93 128 98 124C126 99 155 81 187 70ZM457.5 212.1L479 222L475.3 246C457 244 450 230 457.5 212.1Z"/></svg>
    """
}
