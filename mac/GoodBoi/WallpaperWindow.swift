import AppKit

/// A borderless window at wallpaper level: behind the desktop icons and every
/// app, on all Spaces, and invisible to the mouse.
final class WallpaperWindow: NSWindow {
    let scene: SceneView
    let displayID: CGDirectDisplayID
    private var sentVisible: Bool?

    init(screen: NSScreen) {
        displayID = screen.displayID
        scene = SceneView(frame: NSRect(origin: .zero, size: screen.frame.size), query: "wallpaper")
        super.init(contentRect: screen.frame, styleMask: .borderless, backing: .buffered, defer: false)
        level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.desktopWindow)))
        collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
        ignoresMouseEvents = true
        isOpaque = false
        backgroundColor = .clear
        hasShadow = false
        isReleasedWhenClosed = false
        canHide = false
        animationBehavior = .none
        contentView = scene
        setFrame(screen.frame, display: true)
        orderFront(nil)
    }

    override var canBecomeKey: Bool { false }
    override var canBecomeMain: Bool { false }
    override func constrainFrameRect(_ frameRect: NSRect, to screen: NSScreen?) -> NSRect { frameRect }

    func setSceneVisible(_ visible: Bool) {
        guard scene.isReady, visible != sentVisible else { return }
        sentVisible = visible
        scene.call("setVisible(\(visible))")
    }

    func forgetState() { sentVisible = nil }

    func tearDown() {
        orderOut(nil)
        scene.close()
        contentView = nil
        close()
    }
}

extension NSScreen {
    var displayID: CGDirectDisplayID {
        deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? CGDirectDisplayID ?? 0
    }
}
