import AppKit
import CoreText

/// Shown once: a live preview with the name on it, a few short lines,
/// a Set as Wallpaper button and a quiet link to the browser version.
final class FirstRunWindow: NSObject, NSWindowDelegate {
    /// The one margin, the same as on the web page: around the words, and under and beside the name.
    private static let margin: CGFloat = 28
    private let window: NSWindow
    private let preview: SceneView
    private let onStart: () -> Void
    private var finished = false

    init(onStart: @escaping () -> Void) {
        self.onStart = onStart
        let width: CGFloat = 520, picture = NSSize(width: width, height: 300)
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: width, height: 500),
                          styleMask: [.titled, .closable, .fullSizeContentView], backing: .buffered, defer: false)
        // The preview's dog keeps to the right, so the name in the bottom left corner stays clear.
        preview = SceneView(frame: NSRect(origin: .zero, size: picture), query: "wallpaper&preview&time=11")
        super.init()

        window.titleVisibility = .hidden
        window.titlebarAppearsTransparent = true
        window.isMovableByWindowBackground = true
        window.isReleasedWhenClosed = false
        window.delegate = self

        let name = NSTextField(labelWithString: "Good Boi")
        name.font = Self.nameFont(size: 44)
        name.textColor = NSColor(red: 1, green: 0.98, blue: 0.94, alpha: 1)
        let glow = NSShadow()
        glow.shadowColor = NSColor(red: 0.08, green: 0.11, blue: 0.05, alpha: 0.45)
        glow.shadowOffset = NSSize(width: 0, height: -2)
        glow.shadowBlurRadius = 6
        name.shadow = glow

        let line = Self.text("He doesn't know what a cursor is.\nHe only knows it moved, and that he should be there.\n\nWho's a good boi?")
        let button = MainButton(title: "Set as Wallpaper", target: self, action: #selector(start))
        button.keyEquivalent = "\r"
        let browser = QuietLink(title: "Good Boi in your browser", target: self, action: #selector(openBrowser))

        let gap = NSView()
        gap.setContentHuggingPriority(.defaultLow, for: .horizontal)
        let row = NSStackView(views: [button, gap, browser])
        row.orientation = .horizontal
        row.alignment = .centerY

        let words = NSStackView(views: [line, row])
        words.orientation = .vertical
        words.alignment = .leading
        words.spacing = 22   // the same breathing room as between the lines above
        words.edgeInsets = NSEdgeInsets(top: Self.margin, left: Self.margin, bottom: Self.margin, right: Self.margin)

        let content = NSView()
        for view in [preview, words, name] {
            view.translatesAutoresizingMaskIntoConstraints = false
            content.addSubview(view)   // the name is added last, so it sits on top of the picture
        }
        NSLayoutConstraint.activate([
            preview.topAnchor.constraint(equalTo: content.topAnchor),
            preview.leadingAnchor.constraint(equalTo: content.leadingAnchor),
            preview.trailingAnchor.constraint(equalTo: content.trailingAnchor),
            preview.widthAnchor.constraint(equalToConstant: picture.width),
            preview.heightAnchor.constraint(equalToConstant: picture.height),
            name.leadingAnchor.constraint(equalTo: content.leadingAnchor, constant: Self.margin),
            name.lastBaselineAnchor.constraint(equalTo: preview.bottomAnchor, constant: -Self.margin - 2),   // the letters dip 2 below their line
            words.topAnchor.constraint(equalTo: preview.bottomAnchor),
            words.leadingAnchor.constraint(equalTo: content.leadingAnchor),
            words.trailingAnchor.constraint(equalTo: content.trailingAnchor),
            words.bottomAnchor.constraint(equalTo: content.bottomAnchor),
            row.widthAnchor.constraint(equalTo: words.widthAnchor, constant: -2 * Self.margin),
            button.widthAnchor.constraint(greaterThanOrEqualToConstant: 140),
        ])
        window.contentView = content
        window.setContentSize(content.fittingSize)
        window.center()
    }

    /// Freckle Face ships inside the app (Resources/fonts) under the SIL Open Font License.
    private static let fontReady: Bool = {
        if let url = Bundle.main.resourceURL?.appendingPathComponent("fonts/FreckleFace-Regular.ttf") {
            CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
        }
        return true
    }()

    private static func nameFont(size: CGFloat) -> NSFont {
        _ = fontReady
        return NSFont(name: "FreckleFace-Regular", size: size) ?? .systemFont(ofSize: size * 0.8, weight: .heavy)
    }

    private static func text(_ string: String) -> NSTextField {
        let label = NSTextField(wrappingLabelWithString: string)
        label.font = .systemFont(ofSize: 13.5)
        label.textColor = .labelColor
        label.alignment = .left
        label.isSelectable = false
        label.preferredMaxLayoutWidth = 520 - 2 * margin
        return label
    }

    func show() {
        NSApp.activate(ignoringOtherApps: true)
        window.makeKeyAndOrderFront(nil)
    }

    @objc private func start() { window.close() }

    @objc private func openBrowser() {
        if let url = URL(string: StatusMenu.page) { NSWorkspace.shared.open(url) }
    }

    // Closing the window counts as starting, so nobody ends up with nothing.
    func windowWillClose(_ notification: Notification) {
        guard !finished else { return }
        finished = true
        preview.close()
        onStart()
    }
}

/// The main button, with the same corners as the one on the web page.
private final class MainButton: NSButton {
    private static let corner: CGFloat = 6
    private var hovered = false { didSet { needsDisplay = true } }

    init(title: String, target: AnyObject, action: Selector) {
        super.init(frame: .zero)
        self.title = title
        self.target = target
        self.action = action
        isBordered = false
        setButtonType(.momentaryChange)
    }

    required init?(coder: NSCoder) { fatalError("not used") }

    private var words: NSAttributedString {
        NSAttributedString(string: title, attributes: [
            .font: NSFont.systemFont(ofSize: 13, weight: .medium),
            .foregroundColor: NSColor.alternateSelectedControlTextColor,
        ])
    }

    private var shape: NSBezierPath { NSBezierPath(roundedRect: bounds, xRadius: Self.corner, yRadius: Self.corner) }

    override var intrinsicContentSize: NSSize { NSSize(width: ceil(words.size().width) + 36, height: 30) }

    override func draw(_ dirtyRect: NSRect) {
        let blue = NSColor.controlAccentColor
        (isHighlighted ? blue.withSystemEffect(.pressed) : hovered ? blue.withSystemEffect(.rollover) : blue).setFill()
        shape.fill()
        let size = words.size()
        words.draw(at: NSPoint(x: (bounds.width - size.width) / 2, y: (bounds.height - size.height) / 2))
    }

    override var focusRingMaskBounds: NSRect { bounds }
    override func drawFocusRingMask() { shape.fill() }

    override func updateTrackingAreas() {
        super.updateTrackingAreas()
        trackingAreas.forEach(removeTrackingArea)
        addTrackingArea(NSTrackingArea(rect: bounds, options: [.mouseEnteredAndExited, .activeAlways, .inVisibleRect], owner: self))
    }

    override func mouseEntered(with event: NSEvent) { hovered = true }
    override func mouseExited(with event: NSEvent) { hovered = false }
}

/// An underlined line of text that brightens when the pointer is over it.
private final class QuietLink: NSButton {
    private let label: String

    init(title: String, target: AnyObject, action: Selector) {
        label = title
        super.init(frame: .zero)
        self.target = target
        self.action = action
        isBordered = false
        setButtonType(.momentaryChange)
        paint(hovered: false)
    }

    required init?(coder: NSCoder) { fatalError("not used") }

    private func paint(hovered: Bool) {
        attributedTitle = NSAttributedString(string: label, attributes: [
            .font: NSFont.systemFont(ofSize: 12.5, weight: .medium),
            .foregroundColor: hovered ? NSColor.labelColor : NSColor.secondaryLabelColor,
            .underlineStyle: NSUnderlineStyle.single.rawValue,
        ])
    }

    override func updateTrackingAreas() {
        super.updateTrackingAreas()
        trackingAreas.forEach(removeTrackingArea)
        addTrackingArea(NSTrackingArea(rect: bounds, options: [.mouseEnteredAndExited, .activeAlways, .inVisibleRect], owner: self))
    }

    override func mouseEntered(with event: NSEvent) { paint(hovered: true) }
    override func mouseExited(with event: NSEvent) { paint(hovered: false) }
    override func resetCursorRects() { addCursorRect(bounds, cursor: .pointingHand) }
}
