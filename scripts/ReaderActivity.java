package com.lucky.guoyimaster.study.reader;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

// Only bundled assets use the local HTTPS origin. External papers open in the browser.
public final class ReaderActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView reader;

    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getAuthority());
    }

    private static String mime(String name) {
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".js")) return "application/javascript";
        if (name.endsWith(".css")) return "text/css";
        if (name.endsWith(".jpg")) return "image/jpeg";
        if (name.endsWith(".png")) return "image/png";
        if (name.endsWith(".ico")) return "image/x-icon";
        if (name.endsWith(".webmanifest")) return "application/manifest+json";
        return null;
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private final class LocalPages extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String path = uri.getPath();
            if (!local(uri) || !"GET".equals(request.getMethod()) || path == null ||
                    !path.matches("/[a-zA-Z0-9_./-]*") || path.contains("..")) return missing();
            String name = path.substring(1);
            if (name.endsWith("/") || name.isEmpty()) name += "index.html";
            if (!name.contains(".")) name += "/index.html";
            String type = mime(name);
            if (type == null) return missing();
            try {
                return new WebResourceResponse(type, type.startsWith("image/") ? null : "UTF-8",
                        getAssets().open("site/" + name));
            } catch (IOException ignored) {
                return missing();
            }
        }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (local(uri)) return false;
            if (request.isForMainFrame() && "https".equals(uri.getScheme()) && uri.getHost() != null) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE));
                } catch (ActivityNotFoundException e) {
                    Toast.makeText(ReaderActivity.this, "请使用浏览器打开文献", Toast.LENGTH_LONG).show();
                }
            }
            return true;
        }
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xff0b2523);
        frame.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        reader = new WebView(this);
        reader.setBackgroundColor(0xff0b2523);
        WebSettings settings = reader.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        reader.setWebViewClient(new LocalPages());
        frame.addView(reader, new FrameLayout.LayoutParams(-1, -1));
        setContentView(frame);
        reader.loadUrl("https://" + HOST + "/");
    }

    @Override public void onBackPressed() {
        // The gallery is a dialog, so it does not create a browser history entry.
        reader.evaluateJavascript(
                "(function(){var close=document.querySelector('[role=dialog] [aria-label=关闭画卷]');"
                + "if(!close)return false;close.click();return true;})()",
                result -> {
                    if (isDestroyed() || isFinishing() || "true".equals(result)) return;
                    if (reader.canGoBack()) reader.goBack();
                    else finish();
                });
    }

    @Override protected void onDestroy() {
        reader.destroy();
        super.onDestroy();
    }
}
