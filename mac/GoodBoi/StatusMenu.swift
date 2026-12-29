import AppKit
import ServiceManagement

final class StatusMenu: NSObject, NSMenuDelegate, NSWindowDelegate {
    private let settings: Settings
    private let wallpaper: WallpaperController
    private let item = StatusMenu.makeItem()
    private var meadowWindow: NSWindow?

    init(settings: Settings, wallpaper: WallpaperController) {
        self.settings = settings
        self.wallpaper = wallpaper
        super.init()
        let image = Self.picture(Self.dog, 18)
        image?.accessibilityDescription = "Good Boi"
        item.button?.image = image
        let menu = NSMenu()
        menu.delegate = self
        item.menu = menu
    }

    /// A new icon joins at the far left of the menu bar, which on a full bar is
    /// behind the notch. So the first time, ask for a place near the clock. After
    /// that it stays wherever it is dragged.
    private static func makeItem() -> NSStatusItem {
        let name = "GoodBoi", key = "NSStatusItem Preferred Position \(name)"
        if UserDefaults.standard.object(forKey: key) == nil { UserDefaults.standard.set(260, forKey: key) }
        let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        item.autosaveName = name
        return item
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
        add(menu, "Open in a Window", #selector(openWindow))
        add(menu, "Open in Browser", #selector(openLink)).representedObject = Self.page
        menu.addItem(.separator())

        let about = submenu(menu, "About Good Boi")
        let version = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? ""
        about.addItem(NSMenuItem(title: "Good Boi \(version)", action: nil, keyEquivalent: "")) // no action, so it is grey
        about.addItem(.separator())
        for link in Self.links {
            let entry = add(about, link.title, #selector(openLink))
            entry.representedObject = link.address
            entry.image = Self.picture(link.glyph, 14)
        }
        about.addItem(.separator())
        add(about, "Credits", #selector(openLink)).representedObject = Self.home + "#credits"
        add(menu, "Buy Him a Treat…", #selector(openLink)).representedObject = Self.treat
        menu.addItem(.separator())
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
    @objc private func openLink(_ sender: NSMenuItem) {
        if let text = sender.representedObject as? String, let url = URL(string: text) { NSWorkspace.shared.open(url) }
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

    /// Black or white, to suit the menu bar and the menu.
    private static func picture(_ svg: String, _ size: CGFloat) -> NSImage? {
        let image = NSImage(data: Data(svg.utf8))
        image?.size = NSSize(width: size, height: size)
        image?.isTemplate = true
        return image
    }

    private static let home = "https://github.com/dinefining/good-boi"
    static let page = "https://dinefining.github.io/good-boi/"
    private static let treat = "https://ko-fi.com/dinefining"
    /// The same links and pictures as the bottom right corner of the web page.
    private static let links: [(title: String, address: String, glyph: String)] = [
        ("GitHub", home, #"""
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="#000" fill-rule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
        """#),
        ("Maybe Machines", "https://maybemachines.com", #"""
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 13 13"><path fill="#000" fill-rule="evenodd" d="M3 2.38V.4Q3 0 3.4 0H4.1Q4.5 0 4.5.4V2H8.5V.4Q8.500 0 8.900 0H9.600Q10 0 10 .4V2.380A3 3 0 0 1 11.500 4H12A1 1 0 0 1 13 5V7A1 1 0 0 1 12 8H11.500A3.200 3.200 0 0 1 8.500 10H4.500A3.200 3.200 0 0 1 1.500 8H1A1 1 0 0 1 0 7V5A1 1 0 0 1 1 4H1.500A3 3 0 0 1 3 2.380ZM1 11.500H12A1 1 0 0 1 13 12.500V13H0V12.500A1 1 0 0 1 1 11.500ZM3 4.75a.75 .75 0 0 1 1.5 0v1.0a.75 .75 0 0 1-1.5 0zM8.5 4.75a.75 .75 0 0 1 1.5 0v1.0a.75 .75 0 0 1-1.5 0zM5.25 7.5h2.5a.75 .75 0 0 1 0 1.5h-2.5a.75 .75 0 0 1 0-1.5z"/></svg>
        """#),
        ("Ravi Popat", "https://ravipopat.info", #"""
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 13 13"><path fill="#000" fill-rule="evenodd" d="M6.500 0a6.500 6.500 0 0 1 0 13a6.500 6.500 0 0 1 0-13zM3.5 3.75a.75 .75 0 0 1 1.5 0v1.0a.75 .75 0 0 1-1.5 0zM8 3.75a.75 .75 0 0 1 1.5 0v1.0a.75 .75 0 0 1-1.5 0zM2.938 9.042A4.75 4.75 0 0 0 10.062 9.042A.75 .75 0 0 0 8.938 8.050A3.25 3.25 0 0 1 4.062 8.050A.75 .75 0 0 0 2.938 9.042Z"/></svg>
        """#),
    ]

    /// The dog in the menu bar, the same one as the browser tab.
    private static let dog = """
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="28 26 460 460"><path fill="#000" d="M215 70C258 73 303 92 341 117C349 122 354 130 355 139C358 157 367 170 381 177L447 207.3C439 233 449 255 473.6 257L472 267C470 280 460 288 448 288H352C320 288 296 312 293 343L284 435C170 458 78 432 33 344L81 273C87 264 91 254 93 243L101 180C119 209 142 239 164 262C169 268 177 270 185 269C209 267 232 259 250 246C257 241 260 233 260 224C256 172 240 120 215 70ZM187 70C195 67 203 70 207 77C229 124 244 173 249 222C249 229 246 234 241 238C224 250 205 256 186 258C180 258 175 257 171 253C139 220 113 183 94 141C91 134 93 128 98 124C126 99 155 81 187 70ZM457.5 212.1L479 222L475.3 246C457 244 450 230 457.5 212.1Z"/></svg>
    """
}
