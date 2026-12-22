package com.william.learningia;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;

/** Muestra la red neuronal empaquetada en assets. No usa internet ni pide permisos. */
public class MainActivity extends Activity {
    private static final String HOST = "learningia.local";
    private static final int ABRIR = 1, GUARDAR = 2;
    private WebView web;
    private ValueCallback<Uri[]> elegir;
    private String pendiente;

    @Override protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        web = new WebView(this);
        web.setBackgroundColor(0xFF050507);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // aqui se queda guardado lo aprendido
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Puente(), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) {
                    String p = u.getPath() == null || "/".equals(u.getPath()) ? "index.html" : u.getPath().substring(1);
                    try {
                        boolean fuente = p.endsWith(".woff2");
                        return new WebResourceResponse(fuente ? "font/woff2" : p.endsWith(".json") ? "application/json" : "text/html", fuente ? null : "utf-8", getAssets().open(p));
                    } catch (IOException e) { return vacia(); }
                }
                return "blob".equals(u.getScheme()) || "data".equals(u.getScheme()) ? null : vacia();
            }
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !HOST.equals(r.getUrl().getHost());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (elegir != null) elegir.onReceiveValue(null);
                elegir = cb;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try { startActivityForResult(i, ABRIR); return true; }
                catch (RuntimeException e) { elegir = null; return false; }
            }
        });
        web.loadUrl("https://" + HOST + "/");
    }

    private static WebResourceResponse vacia() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "No encontrado", null, new ByteArrayInputStream(new byte[0]));
    }

    private class Puente {
        @JavascriptInterface public void guardar(final String nombre, final String datos) {
            runOnUiThread(new Runnable() { @Override public void run() {
                pendiente = datos;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, nombre);
                try { startActivityForResult(i, GUARDAR); } catch (RuntimeException e) { avisar(false); }
            } });
        }
    }

    private void avisar(boolean bien) {
        pendiente = null;
        web.evaluateJavascript("dispatchEvent(new CustomEvent('guardado',{detail:" + bien + "}))", null);
    }

    @Override protected void onActivityResult(int codigo, int resultado, Intent datos) {
        super.onActivityResult(codigo, resultado, datos);
        Uri u = resultado == RESULT_OK && datos != null ? datos.getData() : null;
        if (codigo == ABRIR && elegir != null) {
            elegir.onReceiveValue(u == null ? null : new Uri[] { u });
            elegir = null;
        } else if (codigo == GUARDAR) {
            boolean bien = false;
            if (u != null && pendiente != null) {
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(pendiente.getBytes("UTF-8")); bien = true; }
                catch (IOException | RuntimeException e) { bien = false; }
            }
            avisar(bien);
        }
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
