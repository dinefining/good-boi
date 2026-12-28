import AppKit
import UniformTypeIdentifiers
import WebKit

/// Serves the bundled page as meadow://app/. WebKit refuses to load ES
/// modules from file URLs, and this does the same job through public API only.
final class BundledWeb: NSObject, WKURLSchemeHandler {
    static let root = Bundle.main.resourceURL!.standardizedFileURL

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        let file = Self.root.appendingPathComponent(url.path == "/" ? "index.html" : url.path).standardizedFileURL
        guard file.path.hasPrefix(Self.root.path + "/"), let data = try? Data(contentsOf: file) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!)
            task.didFinish()
            return
        }
        let type: String
        switch file.pathExtension {
        case "js": type = "text/javascript"
        case "wasm": type = "application/wasm"
        case "glb": type = "model/gltf-binary"
        default: type = UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        }
        let headers = ["Content-Type": type, "Content-Length": "\(data.count)", "Cache-Control": "no-store"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

/// One running copy of the scene.
final class SceneView: NSView, WKScriptMessageHandler, WKNavigationDelegate {
    private var web: WKWebView!
    private let query: String
    private(set) var isReady = false
    var onReady: (() -> Void)?
    private static let links = ["maybemachines.com", "ravipopat.info", "github.com"]

    init(frame: NSRect, query: String) {
        self.query = query
        super.init(frame: frame)
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundledWeb(), forURLScheme: "meadow")
        config.websiteDataStore = .nonPersistent()
        config.suppressesIncrementalRendering = true
        // The controller is kept by the web view, so hold this view weakly.
        config.userContentController.add(WeakHandler(self), name: "meadow")
        web = WKWebView(frame: bounds, configuration: config)
        web.autoresizingMask = [.width, .height]
        web.navigationDelegate = self
        web.setValue(false, forKey: "drawsBackground") // see-through until the first frame fades in
        web.underPageBackgroundColor = .clear
        addSubview(web)
        load()
    }

    required init?(coder: NSCoder) { fatalError() }

    private func load() {
        isReady = false
        web.load(URLRequest(url: URL(string: "meadow://app/index.html?\(query)")!))
    }

    func call(_ script: String) {
        guard isReady else { return }
        web.evaluateJavaScript("window.meadow.\(script);0", completionHandler: nil)
    }

    func focus() { window?.makeFirstResponder(web) }

    func close() {
        web.configuration.userContentController.removeAllScriptMessageHandlers()
        web.stopLoading()
        web.navigationDelegate = nil
        web.removeFromSuperview()
        onReady = nil
        isReady = false
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.body as? String == "ready" {
            isReady = true
            onReady?()
        } else if let said = message.body as? [String: String] {
            // The light icon was clicked, or one of the links.
            if let name = said["light"], let light = Light(rawValue: name) { Settings.shared.light = light }
            if let link = said["open"], let url = URL(string: link), url.scheme == "https",
               Self.links.contains(url.host ?? "") { NSWorkspace.shared.open(url) }
        }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { load() }

    private final class WeakHandler: NSObject, WKScriptMessageHandler {
        weak var target: SceneView?
        init(_ target: SceneView) { self.target = target }
        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            target?.userContentController(controller, didReceive: message)
        }
    }
}
