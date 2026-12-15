package br.com.cuboprime.jornada;

import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceError;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.DataInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

final class GameClient extends WebViewClient {
    private final AssetManager assets;
    private final Runnable ready;
    private final Runnable restore;
    private static final String POLICY =
        "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
        "font-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; " +
        "connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";

    GameClient(AssetManager assets, Runnable ready, Runnable restore) {
        this.assets = assets;
        this.ready = ready;
        this.restore = restore;
    }

    // O aplicativo só navega pelo seu próprio menu. Convites continuam sendo links HTTPS.
    @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        Uri url = request.getUrl();
        return !Assets.isGame(url.getScheme(), url.getEncodedAuthority())
            || !"/".equals(url.getEncodedPath()) || url.getEncodedQuery() != null;
    }

    @Override public void onPageCommitVisible(WebView view, String url) { ready.run(); }
    @Override public void onPageFinished(WebView view, String url) { ready.run(); }

    @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
        if (request.isForMainFrame()) view.post(restore);
    }

    @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
        restore.run();
        return true;
    }

    private static WebResourceResponse error(int status, String reason, Map<String,String> headers) {
        return new WebResourceResponse("text/plain", "UTF-8", status, reason, headers, new ByteArrayInputStream(new byte[0]));
    }

    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri uri = request.getUrl();
        String path = uri.getEncodedPath(), method = request.getMethod();
        Map<String,String> headers = new HashMap<>();
        headers.put("Cache-Control", "no-store");
        headers.put("X-Content-Type-Options", "nosniff");
        headers.put("Referrer-Policy", "no-referrer");
        if (!Assets.isGame(uri.getScheme(), uri.getEncodedAuthority()) || uri.getEncodedQuery() != null)
            return error(403, "Forbidden", headers);
        // A única saída de rede é o POST de sala. O próprio WebView valida TLS.
        if (!request.isForMainFrame() && Assets.isRoom(path, method)) return null;
        String file = Assets.filename(path);
        String mime = file == null ? null : Assets.mime(file);
        if (mime == null || !("GET".equals(method) || "HEAD".equals(method)))
            return error(404, "Not Found", headers);
        String key = "www/" + file;
        boolean head = "HEAD".equals(method);
        boolean media = mime.startsWith("audio/") || mime.startsWith("video/");
        if (mime.equals("text/html")) headers.put("Content-Security-Policy", POLICY);
        try {
            if (media) {
                headers.put("Accept-Ranges", "bytes");
                try (AssetFileDescriptor fd = assets.openFd(key)) {
                    int size = (int) fd.getLength();
                    String asked = null;
                    for (Map.Entry<String,String> entry : request.getRequestHeaders().entrySet())
                        if ("Range".equalsIgnoreCase(entry.getKey())) asked = entry.getValue();
                    int[] range = head ? null : Assets.range(asked, size);
                    if (range != null) {
                        if (range.length == 0) {
                            headers.put("Content-Range", "bytes */" + size);
                            return error(416, "Range Not Satisfiable", headers);
                        }
                        int first = range[0], last = range[1];
                        byte[] bytes = new byte[last - first + 1];
                        try (DataInputStream input = new DataInputStream(assets.open(key, AssetManager.ACCESS_RANDOM))) {
                            if (input.skipBytes(first) != first) throw new IOException("Intervalo incompleto");
                            input.readFully(bytes);
                        }
                        headers.put("Content-Range", "bytes " + first + "-" + last + "/" + size);
                        headers.put("Content-Length", String.valueOf(bytes.length));
                        return new WebResourceResponse(mime, null, 206, "Partial Content", headers, new ByteArrayInputStream(bytes));
                    }
                    headers.put("Content-Length", String.valueOf(size));
                }
            }
            InputStream body = head ? new ByteArrayInputStream(new byte[0]) : assets.open(key, AssetManager.ACCESS_STREAMING);
            String encoding = mime.startsWith("text/") || mime.equals("image/svg+xml") ? "UTF-8" : null;
            return new WebResourceResponse(mime, encoding, 200, "OK", headers, body);
        } catch (IOException missing) {
            return error(404, "Not Found", headers);
        }
    }
}
