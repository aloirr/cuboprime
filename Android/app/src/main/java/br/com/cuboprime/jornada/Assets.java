package br.com.cuboprime.jornada;

import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Política de leitura local e de acesso à sala. Não recebe caminhos do sistema de arquivos. */
final class Assets {
    static final String HOST = "cubo-prime.sweetpesto.chatgpt.site";
    static final String START = "https://" + HOST + "/";
    private static final Pattern NAME = Pattern.compile("/(?:musica/)?[a-z0-9_-]+\\.[a-z0-9]+");
    private static final Pattern RANGE = Pattern.compile("bytes=(\\d*)-(\\d*)", Pattern.CASE_INSENSITIVE);

    static boolean isGame(String scheme, String authority) {
        return "https".equalsIgnoreCase(scheme) && HOST.equalsIgnoreCase(authority);
    }

    static boolean isRoom(String path, String method) {
        return "/api/room".equals(path) && "POST".equals(method);
    }

    static String filename(String path) {
        if ("/".equals(path)) return "index.html";
        if (path == null || !NAME.matcher(path).matches()) return null;
        return path.substring(1);
    }

    static String mime(String name) {
        switch (name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "woff2": return "font/woff2";
            case "txt": return "text/plain";
            case "mp4": return "video/mp4";
            case "mp3": return "audio/mpeg";
            case "webp": return "image/webp";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            default: return null;
        }
    }

    // Limites inclusivos para reprodução e busca. Um vetor vazio indica intervalo inválido.
    static int[] range(String value, int size) {
        if (value == null) return null;
        Matcher matcher = RANGE.matcher(value);
        if (!matcher.matches()) return null;
        String a = matcher.group(1), b = matcher.group(2);
        if (a.isEmpty() && b.isEmpty()) return null;
        try {
            int start = a.isEmpty() ? Math.max(0, size - Integer.parseInt(b)) : Integer.parseInt(a);
            int end = a.isEmpty() || b.isEmpty() ? size - 1 : Math.min(Integer.parseInt(b), size - 1);
            return start <= end ? new int[]{start, end} : new int[0];
        } catch (NumberFormatException invalid) {
            return new int[0];
        }
    }
    private Assets() {}
}
