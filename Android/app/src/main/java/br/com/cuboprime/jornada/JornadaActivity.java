package br.com.cuboprime.jornada;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;

public final class JornadaActivity extends Activity {
    private FrameLayout root;
    private WebView game;
    private boolean backPending;
    private SharedPreferences startup;
    private View cover;
    private final Runnable help = () -> {
        if (game != null && cover != null) offer(R.string.slow);
    };

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.night));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets edges = insets.getInsets(WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
        } else if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_NEVER;
            getWindow().setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        immersive();
        startup = getPreferences(MODE_PRIVATE);
        if (LaunchGuard.interrupted(startup.getLong(LaunchGuard.KEY, 0L), System.currentTimeMillis())) {
            fallback(R.string.interrupted);
        } else {
            open();
        }
    }

    @SuppressWarnings("deprecation")
    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController ctrl = getWindow().getInsetsController();
            if (ctrl != null) {
                ctrl.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                ctrl.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
    }

    private void open() {
        release();
        // Só registra a hora da tentativa, sem tocar no armazenamento da campanha.
        startup.edit().putLong(LaunchGuard.KEY, System.currentTimeMillis()).apply();
        try {
            if (WebView.getCurrentWebViewPackage() == null) { fallback(R.string.webview); return; }
            game = new WebView(this);
        } catch (RuntimeException unavailable) {
            fallback(R.string.webview);
            return;
        }
        game.setBackgroundColor(getColor(R.color.night));
        game.setScrollBarStyle(View.SCROLLBARS_INSIDE_OVERLAY);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setVerticalScrollBarEnabled(false);
        game.setHorizontalScrollBarEnabled(false);
        game.setKeepScreenOn(true);
        game.setSaveEnabled(false);
        WebSettings settings = game.getSettings();
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccess(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSafeBrowsingEnabled(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(game, false);
        game.setWebChromeClient(new WebChromeClient());
        WebView current = game;
        root.addView(current, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        cover = getLayoutInflater().inflate(R.layout.carregando, root, false);
        root.addView(cover);
        current.setWebViewClient(new GameClient(getAssets(),
            () -> {
                if (current == game && cover != null) {
                    removeCover();
                    clearAttempt();
                }
            },
            () -> { if (current == game) fallback(R.string.error); }));
        root.postDelayed(help, LaunchGuard.HELP_AFTER);
        current.loadUrl(Assets.START);
    }

    private void clearAttempt() {
        if (startup.contains(LaunchGuard.KEY)) startup.edit().remove(LaunchGuard.KEY).apply();
    }

    private void removeCover() {
        root.removeCallbacks(help);
        if (cover != null) {
            root.removeView(cover);
            cover = null;
        }
    }

    private void fallback(int message) {
        release();
        clearAttempt();
        offer(message);
    }

    // Na demora, o jogo continua carregando atrás do painel e volta sozinho assim que ficar pronto.
    private void offer(int message) {
        removeCover();
        cover = getLayoutInflater().inflate(R.layout.retomar, root, false);
        cover.setClickable(true);
        ((TextView)cover.findViewById(R.id.message)).setText(message);
        cover.findViewById(R.id.retry).setOnClickListener(v -> open());
        cover.findViewById(R.id.browser).setOnClickListener(v -> {
            // Abertura voluntária. O endereço nunca recebe código de sala ou dados da partida.
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(Assets.START));
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
            try { startActivity(intent); }
            catch (ActivityNotFoundException | SecurityException missing) {
                Toast.makeText(this, R.string.missing_browser, Toast.LENGTH_LONG).show();
            }
        });
        root.addView(cover);
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { back(); }

    private void back() {
        if (game == null) { finish(); return; }
        if (cover != null) { moveTaskToBack(true); return; }
        if (backPending) return;
        backPending = true;
        WebView current = game;
        current.evaluateJavascript("typeof window.cuboVoltar==='function' && window.cuboVoltar()", handled -> {
            if (current != game) return;
            backPending = false;
            if (!"true".equals(handled) && !isFinishing() && !isDestroyed()) moveTaskToBack(true);
        });
    }

    @Override protected void onPause() {
        if (game != null) {
            if (cover == null) game.evaluateJavascript("if (window.cuboGuardar) window.cuboGuardar()", null);
            game.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
    }

    @Override protected void onStop() {
        // Uma saída normal para outro aplicativo não é uma falha de abertura.
        clearAttempt();
        super.onStop();
    }

    private void release() {
        removeCover();
        WebView previous = game;
        game = null;
        if (previous != null) {
            root.removeView(previous);
            previous.destroy();
        }
        backPending = false;
    }

    @Override protected void onDestroy() {
        release();
        super.onDestroy();
    }
}
