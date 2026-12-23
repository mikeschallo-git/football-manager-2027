import com.sun.net.httpserver.HttpServer;
import java.awt.Desktop;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.nio.file.*;
import java.util.Map;

/** Ein kleiner lokaler Webserver. Die Spielsimulation selbst läuft im Browser. */
public class Start {
    private static final int PORT = 8765;
    private static final Map<String, String> TYPES = Map.of(
        "html", "text/html; charset=UTF-8", "css", "text/css; charset=UTF-8",
        "js", "text/javascript; charset=UTF-8", "webmanifest", "application/manifest+json",
        "png", "image/png", "json", "application/json",
        "webp", "image/webp", "ico", "image/x-icon");
    public static void main(String[] args) throws IOException {
        Path root = Path.of(Files.isDirectory(Path.of("web")) ? "web" : "flutlicht/web").toAbsolutePath().normalize();
        if (!Files.isRegularFile(root.resolve("index.html"))) {
            System.err.println("Bitte Start.java aus dem Hauptordner des Spiels starten (Arbeitsverzeichnis mit dem Ordner web).");
            return;
        }
        // Nur dieser Computer kann den Webserver erreichen.
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", PORT), 0);
        server.createContext("/", exchange -> {
            try {
                if (!exchange.getRequestMethod().equals("GET") && !exchange.getRequestMethod().equals("HEAD")) {
                    exchange.sendResponseHeaders(405, -1); return;
                }
                String urlPath = exchange.getRequestURI().getPath();
                Path path = root.resolve(urlPath.equals("/") ? "index.html" : urlPath.substring(1)).normalize();
                if (!path.startsWith(root) || !Files.isRegularFile(path)) {
                    exchange.sendResponseHeaders(404, -1); return;
                }
                String name = path.getFileName().toString();
                String ext = name.substring(name.lastIndexOf('.') + 1);
                exchange.getResponseHeaders().set("Content-Type", TYPES.getOrDefault(ext, "application/octet-stream"));
                exchange.getResponseHeaders().set("Cache-Control", "no-cache");
                exchange.getResponseHeaders().set("X-Content-Type-Options", "nosniff");
                byte[] bytes = Files.readAllBytes(path);
                boolean head = exchange.getRequestMethod().equals("HEAD");
                exchange.sendResponseHeaders(200, head ? -1 : bytes.length);
                if (!head) exchange.getResponseBody().write(bytes);
            } finally {
                exchange.close();
            }
        });
        server.start();
        URI uri = URI.create("http://127.0.0.1:" + PORT + "/");
        System.out.println("Football Manager 2027 läuft: " + uri);
        System.out.println("Kein Internet nötig. Beenden mit Strg+C oder der Stopptaste in IntelliJ.");
        try {
            if (Desktop.isDesktopSupported() && Desktop.getDesktop().isSupported(Desktop.Action.BROWSE))
                Desktop.getDesktop().browse(uri);
        } catch (Exception e) { System.out.println("Öffne die Adresse manuell in deinem Browser."); }
    }
}
