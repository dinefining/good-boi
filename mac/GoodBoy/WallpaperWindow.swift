import AppKit

/// A borderless window at wallpaper level: behind the desktop icons and every
/// app, on all Spaces, and invisible to the mouse. The four small icons are the
/// exception: a clear strip lies over them, just above the desktop, to be clicked.
final class WallpaperWindow: NSWindow {
    let scene: SceneView
    let displayID: CGDirectDisplayID
    private var sentVisible: Bool?
    private let icons: IconStrip
    /// The menu bar, notch included, so the icons sit below it.
    let topInset: CGFloat

    init(screen: NSScreen) {
        displayID = screen.displayID
        topInset = max(screen.frame.maxY - screen.visibleFrame.maxY, screen.safeAreaInsets.top)
        icons = IconStrip(screen: screen, topInset: topInset)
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
        icons.onClick = { [weak self] point in
            self?.scene.call("click(\(Int(point.x)),\(Int(point.y)))")
        }
        icons.orderFront(nil)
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
        icons.close()
        orderOut(nil)
        scene.close()
        contentView = nil
        close()
    }
}

/// Catches clicks for the icons painted in the page's top right corner.
final class IconStrip: NSPanel {
    var onClick: ((NSPoint) -> Void)?
    private let screenFrame: NSRect

    init(screen: NSScreen, topInset: CGFloat) {
        screenFrame = screen.frame
        let size = NSSize(width: 112, height: 34)
        let frame = NSRect(x: screen.frame.maxX - size.width, y: screen.frame.maxY - topInset - size.height - 4,
                           width: size.width, height: size.height)
        super.init(contentRect: frame, styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
        level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.desktopIconWindow)) + 1)
        collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
        isOpaque = false
        backgroundColor = NSColor.black.withAlphaComponent(0.005) // fully clear windows let clicks through
        hasShadow = false
        isReleasedWhenClosed = false
        hidesOnDeactivate = false
        canHide = false
        animationBehavior = .none
    }

    override var canBecomeKey: Bool { false }

    override func sendEvent(_ event: NSEvent) {
        guard event.type == .leftMouseUp else { return super.sendEvent(event) }
        let mouse = convertPoint(toScreen: event.locationInWindow)
        onClick?(NSPoint(x: mouse.x - screenFrame.minX, y: screenFrame.maxY - mouse.y))
    }
}

extension NSScreen {
    var displayID: CGDirectDisplayID {
        deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? CGDirectDisplayID ?? 0
    }
}
