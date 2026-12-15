package br.com.cuboprime.jornada;

/** Um WebView pode encerrar o processo antes de notificar a atividade. */
final class LaunchGuard {
    static final String KEY = "inicio_pendente";
    static final long HELP_AFTER = 25_000L;
    private static final long EXPIRY = 15 * 60_000L;

    static boolean interrupted(long previous, long now) {
        return previous > 0 && previous <= now && now - previous < EXPIRY;
    }

    private LaunchGuard() {}
}
