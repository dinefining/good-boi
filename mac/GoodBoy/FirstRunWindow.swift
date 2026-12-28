import AppKit

/// Shown once: a live preview, two short lines and a Start button.
final class FirstRunWindow: NSObject, NSWindowDelegate {
    private let window: NSWindow
    private let preview: SceneView
    private let onStart: () -> Void
    private var finished = false

    init(onStart: @escaping () -> Void) {
        self.onStart = onStart
        let width: CGFloat = 520, picture = NSSize(width: width, height: 300)
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: width, height: 500),
                          styleMask: [.titled, .closable, .fullSizeContentView], backing: .buffered, defer: false)
        preview = SceneView(frame: NSRect(origin: .zero, size: picture), query: "wallpaper&preview&time=11")
        super.init()

        window.titleVisibility = .hidden
        window.titlebarAppearsTransparent = true
        window.isMovableByWindowBackground = true
        window.isReleasedWhenClosed = false
        window.delegate = self

        let title = NSTextField(labelWithString: "Good Boy")
        title.font = .systemFont(ofSize: 26, weight: .semibold)
        let line = Self.text("A golden retriever lives on your desktop now. Move the cursor and he runs to wherever you point. Leave him be and he finds things to do.", .labelColor)
        let battery = Self.text("On battery the meadow draws fewer frames, and it stops completely when windows cover the desktop. You will find it in the menu bar.", .secondaryLabelColor)
        let button = NSButton(title: "Start", target: self, action: #selector(start))
        button.bezelStyle = .rounded
        button.controlSize = .large
        button.keyEquivalent = "\r"

        let words = NSStackView(views: [title, line, battery, button])
        words.orientation = .vertical
        words.alignment = .centerX
        words.spacing = 10
        words.setCustomSpacing(18, after: battery)
        words.edgeInsets = NSEdgeInsets(top: 20, left: 44, bottom: 24, right: 44)

        let content = NSView()
        for view in [preview, words] {
            view.translatesAutoresizingMaskIntoConstraints = false
            content.addSubview(view)
        }
        NSLayoutConstraint.activate([
            preview.topAnchor.constraint(equalTo: content.topAnchor),
            preview.leadingAnchor.constraint(equalTo: content.leadingAnchor),
            preview.trailingAnchor.constraint(equalTo: content.trailingAnchor),
            preview.widthAnchor.constraint(equalToConstant: picture.width),
            preview.heightAnchor.constraint(equalToConstant: picture.height),
            words.topAnchor.constraint(equalTo: preview.bottomAnchor),
            words.leadingAnchor.constraint(equalTo: content.leadingAnchor),
            words.trailingAnchor.constraint(equalTo: content.trailingAnchor),
            words.bottomAnchor.constraint(equalTo: content.bottomAnchor),
            button.widthAnchor.constraint(greaterThanOrEqualToConstant: 120),
        ])
        window.contentView = content
        window.setContentSize(content.fittingSize)
        window.center()
    }

    private static func text(_ string: String, _ color: NSColor) -> NSTextField {
        let label = NSTextField(wrappingLabelWithString: string)
        label.font = .systemFont(ofSize: 13)
        label.textColor = color
        label.alignment = .center
        label.isSelectable = false
        label.preferredMaxLayoutWidth = 420
        return label
    }

    func show() {
        NSApp.activate(ignoringOtherApps: true)
        window.makeKeyAndOrderFront(nil)
    }

    @objc private func start() { window.close() }

    // Closing the window counts as starting, so nobody ends up with nothing.
    func windowWillClose(_ notification: Notification) {
        guard !finished else { return }
        finished = true
        preview.close()
        onStart()
    }
}
