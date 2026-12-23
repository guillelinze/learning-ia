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

/** Muestra la red neuronal empaquetada en assets. No usa internet. */
public class MainActivity extends Activity {
    private static final String HOST = "learningia.local";
    private static final int ABRIR = 1, GUARDAR = 2, MODELO = 3, MODELO2 = 4;
    private WebView web;
    private android.widget.FrameLayout marco;

    /** Barras del sistema, camara y teclado (metodos de Android 11). */
    private static int[] bordes(android.view.WindowInsets w) {
        try {
            Class<?> t = Class.forName("android.view.WindowInsets$Type");
            int m = (Integer) t.getMethod("systemBars").invoke(null) | (Integer) t.getMethod("displayCutout").invoke(null) | (Integer) t.getMethod("ime").invoke(null);
            Object i = android.view.WindowInsets.class.getMethod("getInsets", int.class).invoke(w, m); Class<?> k = i.getClass();
            return new int[] { k.getField("left").getInt(i), k.getField("top").getInt(i), k.getField("right").getInt(i), k.getField("bottom").getInt(i) };
        } catch (Exception e) { return new int[] { w.getSystemWindowInsetLeft(), w.getSystemWindowInsetTop(), w.getSystemWindowInsetRight(), w.getSystemWindowInsetBottom() }; }
    }
    private ValueCallback<Uri[]> elegir;
    private String pendiente;
    private Motor motor, motor2;
    private Voz voz;
    private boolean hablando;
    private static MainActivity viva;
    private boolean fondo;

    @Override protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        viva = this;
        web = new WebView(this);
        web.setBackgroundColor(0xFF050507);
        marco = new android.widget.FrameLayout(this);
        marco.setBackgroundColor(0xFF050507);
        marco.addView(web, new android.widget.FrameLayout.LayoutParams(-1, -1));
        /* desde Android 15 la app ocupa toda la pantalla: se deja sitio a la barra de estado, a los botones y al teclado */
        marco.setOnApplyWindowInsetsListener(new android.view.View.OnApplyWindowInsetsListener() { @Override public android.view.WindowInsets onApplyWindowInsets(android.view.View v, android.view.WindowInsets w) {
            int[] b = bordes(w); v.setPadding(b[0], b[1], b[2], b[3]); return w.consumeSystemWindowInsets();
        } });
        setContentView(marco);
        /* que Android no frene la pagina cuando no se ve (metodo de Android 8) */
        try { WebView.class.getMethod("setRendererPriorityPolicy", int.class, boolean.class).invoke(web, 2, false); } catch (Exception e) { /* sin este ajuste tambien funciona */ }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // aqui se queda guardado lo aprendido
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        motor = new Motor(this, new Motor.Oyente() { @Override public void aviso(final String tipo, final String dato) {
            runOnUiThread(new Runnable() { @Override public void run() {
                if (tipo.equals("V")) RedWidget.datos(MainActivity.this, dato); else if (tipo.equals("T")) RedWidget.palabra(MainActivity.this, dato);
                if (motor != null) web.evaluateJavascript("window.motorAviso&&motorAviso(" + org.json.JSONObject.quote(tipo) + "," + org.json.JSONObject.quote(dato) + ")", null);
            } });
        } }, "modelo");
        motor2 = new Motor(this, new Motor.Oyente() { @Override public void aviso(final String tipo, final String dato) {
            js("window.motor2Aviso&&motor2Aviso(" + org.json.JSONObject.quote(tipo) + "," + org.json.JSONObject.quote(dato) + ")");
        } }, "modelo2");
        voz = new Voz(this, new Voz.Oyente() { @Override public void aviso(String tipo, String dato) { vozAviso(tipo, dato); } });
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
            /** Si el sistema cierra la pagina por falta de memoria, se vuelve a abrir en vez de quedarse en negro. */
            public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                if (viva == MainActivity.this) { motor.parar(); motor2.parar(); marco.removeView(web); recreate(); }
                return true;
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

    private void js(final String codigo) {
        runOnUiThread(new Runnable() { @Override public void run() { if (viva == MainActivity.this) web.evaluateJavascript(codigo, null); } });
    }

    static void fondoPausa(boolean si, String motivo) { MainActivity a = viva; if (a != null) a.js("window.fondoPausa&&fondoPausa(" + si + "," + org.json.JSONObject.quote(motivo) + ")"); }
    static void fondoPara() { MainActivity a = viva; if (a != null) { a.fondo = false; a.js("window.fondoPara&&fondoPara()"); } }

    private void vozAviso(String tipo, String dato) { js("window.vozAviso&&vozAviso(" + org.json.JSONObject.quote(tipo) + "," + org.json.JSONObject.quote(dato) + ")"); }
    private static final String MICRO = "android.permission.RECORD_AUDIO";

    private class Puente {
        /** Modo de voz: mientras dura, la pantalla no se apaga. */
        @JavascriptInterface public void vozEscuchar() {
            runOnUiThread(new Runnable() { @Override public void run() {
                if (checkSelfPermission(MICRO) != android.content.pm.PackageManager.PERMISSION_GRANTED) { requestPermissions(new String[] { MICRO }, 6); return; }
                hablando = true; getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                /* se arranca con la app delante: asi Android deja seguir usando el microfono al salir */
                if (!Charla.activa && delante) try { startService(new Intent(MainActivity.this, Charla.class)); } catch (RuntimeException e) { /* sin servicio, la voz se corta al salir */ }
                voz.escuchar();
            } });
        }
        /** Permite leer en voz alta sin encender el microfono (comentarista). */
        @JavascriptInterface public void vozActivar(boolean si) { runOnUiThread(new Runnable() { @Override public void run() { hablando = true; } }); }
        @JavascriptInterface public void vozDecir(final String id, final String texto) { runOnUiThread(new Runnable() { @Override public void run() { if (hablando) voz.decir(id, texto); } }); }
        @JavascriptInterface public void vozCallar(final boolean fin) {
            runOnUiThread(new Runnable() { @Override public void run() { voz.callar(); if (fin) { hablando = false; stopService(new Intent(MainActivity.this, Charla.class)); getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); } } });
        }
        /** Empieza a entrenar en segundo plano: notificacion fija y la app pasa atras. */
        @JavascriptInterface public void fondo(final String titulo, final int parte, final String texto) {
            runOnUiThread(new Runnable() { @Override public void run() {
                if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission(AVISOS) != android.content.pm.PackageManager.PERMISSION_GRANTED && !pedido) { pedido = true; espera = new String[] { titulo, String.valueOf(parte), texto }; requestPermissions(new String[] { AVISOS }, 5); return; }
                aFondo(titulo, parte, texto);
            } });
        }
        @JavascriptInterface public void fondoAviso(String titulo, int parte, String texto) { Fondo.avisar(MainActivity.this, titulo, parte, texto); }
        @JavascriptInterface public void fondoFin(String texto) { fondo = false; Fondo.fin(MainActivity.this, texto); }
        @JavascriptInterface public void fondoQuitar() { fondo = false; stopService(new Intent(MainActivity.this, Fondo.class)); }
        @JavascriptInterface public String sistema() { Motor m = motor; return Sistema.leer(MainActivity.this, m == null ? 0 : m.pid); }
        @JavascriptInterface public void redEstado(String s, boolean nueva) { if (nueva) RedWidget.nueva(); RedWidget.estado(MainActivity.this, s); }
        @JavascriptInterface public boolean hayWidget() { return RedWidget.hay(MainActivity.this); }
        /** Pide al lanzador que coloque el widget (Android 8). */
        @JavascriptInterface public boolean ponerWidget() {
            try { Object m = getSystemService(Class.forName("android.appwidget.AppWidgetManager")); return (Boolean) m.getClass().getMethod("requestPinAppWidget", android.content.ComponentName.class, android.os.Bundle.class, android.app.PendingIntent.class).invoke(m, new android.content.ComponentName(MainActivity.this, RedWidget.class), null, null); } catch (Exception e) { return false; }
        }
        @JavascriptInterface public void diaria(final int hora, final String mensajes) {
            Diaria.poner(MainActivity.this, hora, mensajes);
            if (hora >= 0) runOnUiThread(new Runnable() { @Override public void run() { if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission(AVISOS) != android.content.pm.PackageManager.PERMISSION_GRANTED && !pedido) { pedido = true; requestPermissions(new String[] { AVISOS }, 8); } } });
        }
        @JavascriptInterface public void noche(boolean si) { Fondo.noche = si; }
        /** Guarda la captura en Imagenes y abre el menu de compartir. */
        @JavascriptInterface public void compartir(final String nombre, final String base64) {
            new Thread(new Runnable() { @Override public void run() {
                boolean bien = false;
                try {
                    android.content.ContentValues v = new android.content.ContentValues();
                    v.put("_display_name", nombre); v.put("mime_type", "image/png");
                    if (android.os.Build.VERSION.SDK_INT >= 29) v.put("relative_path", "Pictures/Learning IA");
                    final Uri u = getContentResolver().insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(android.util.Base64.decode(base64, android.util.Base64.DEFAULT)); }
                    bien = true;
                    runOnUiThread(new Runnable() { @Override public void run() { try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), "Compartir")); } catch (RuntimeException e) { /* sin apps */ } } });
                } catch (IOException | RuntimeException e) { bien = false; }
                js("window.capturado&&capturado(" + bien + ")");
            } }).start();
        }
        @JavascriptInterface public String motor2Estado() { return motor2.estado(); }
        @JavascriptInterface public void motor2Abrir() { motor2.abrir(); }
        @JavascriptInterface public boolean motor2Enviar(String linea) { return motor2.enviar(linea); }
        @JavascriptInterface public void motor2Parar() { motor2.parar(); }
        @JavascriptInterface public void motor2Borrar() { motor2.borrar(); }
        @JavascriptInterface public void motor2Elegir() {
            runOnUiThread(new Runnable() { @Override public void run() {
                try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), MODELO2); } catch (RuntimeException e) { /* sin selector de archivos */ }
            } });
        }
        @JavascriptInterface public String motorEstado() { return motor.estado(); }
        @JavascriptInterface public void motorAbrir() { motor.abrir(); }
        @JavascriptInterface public boolean motorEnviar(String linea) { return motor.enviar(linea); }
        @JavascriptInterface public void motorParar() { motor.parar(); }
        @JavascriptInterface public void motorBorrar() { motor.borrar(); }
        @JavascriptInterface public void motorElegir() {
            runOnUiThread(new Runnable() { @Override public void run() {
                try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), MODELO); } catch (RuntimeException e) { /* sin selector de archivos */ }
            } });
        }
        /** La descarga la hace el navegador del movil: esta app no tiene permiso de internet. */
        @JavascriptInterface public void motorDescargar(final String url) {
            if (!url.startsWith("https://huggingface.co/")) return;
            runOnUiThread(new Runnable() { @Override public void run() {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (RuntimeException e) { /* sin navegador */ }
            } });
        }
        @JavascriptInterface public void guardar(final String nombre, final String datos) {
            runOnUiThread(new Runnable() { @Override public void run() {
                pendiente = datos;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, nombre);
                try { startActivityForResult(i, GUARDAR); } catch (RuntimeException e) { avisar(false); }
            } });
        }
    }

    private static final String AVISOS = "android.permission.POST_NOTIFICATIONS";
    private boolean pedido;
    private String[] espera;

    /* sin permiso para notificaciones tambien entrena, pero no se ve el progreso */
    @Override public void onRequestPermissionsResult(int codigo, String[] p, int[] r) {
        /* se espera a que la app vuelva a estar delante; si no, se tomaria por un regreso del usuario */
        if (codigo == 6) vozAviso("permiso", r.length > 0 && r[0] == android.content.pm.PackageManager.PERMISSION_GRANTED ? "1" : "0");
        if (codigo == 5 && espera != null) web.postDelayed(new Runnable() { @Override public void run() { String[] e = espera; espera = null; if (e != null && viva == MainActivity.this) aFondo(e[0], Integer.parseInt(e[1]), e[2]); } }, 400);
    }

    private void aFondo(String titulo, int parte, String texto) {
        Intent i = new Intent(this, Fondo.class).putExtra("titulo", titulo).putExtra("parte", parte).putExtra("texto", texto);
        try { startService(i); } catch (RuntimeException e) { js("window.fondoPara&&fondoPara()"); return; }
        fondo = true;
        moveTaskToBack(true);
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
        } else if (codigo == MODELO) {
            if (u != null) motor.copiar(u);
        } else if (codigo == MODELO2) {
            if (u != null) motor2.copiar(u);
        } else if (codigo == GUARDAR) {
            boolean bien = false;
            if (u != null && pendiente != null) {
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(pendiente.getBytes("UTF-8")); bien = true; }
                catch (IOException | RuntimeException e) { bien = false; }
            }
            avisar(bien);
        }
    }

    private boolean delante;
    @Override protected void onPause() {
        super.onPause(); delante = false;
        if (hablando && Charla.activa) { vozAviso("salida", ""); return; } // la conversacion sigue fuera de la app
        if (hablando) { hablando = false; voz.callar(); getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); vozAviso("fuera", ""); }
        if (!fondo && espera == null) web.onPause();
    }
    static void charlaFin() { final MainActivity a = viva; if (a != null) a.runOnUiThread(new Runnable() { @Override public void run() {
        a.voz.callar(); a.hablando = false; a.getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); a.vozAviso("fuera", ""); RedWidget.estado(a, "Toca para volver a hablar");
        if (!a.delante && !a.fondo) a.web.postDelayed(new Runnable() { @Override public void run() { if (viva == a && !a.delante && !a.fondo) a.web.onPause(); } }, 1500);
    } }); }
    @Override protected void onResume() { super.onResume(); delante = true; web.onResume(); if (hablando) vozAviso("vuelta", ""); if (fondo) { fondo = false; js("window.fondoVuelve&&fondoVuelve()"); } }
    @Override protected void onDestroy() { if (viva == this) { viva = null; stopService(new Intent(this, Fondo.class)); stopService(new Intent(this, Charla.class)); } voz.cerrar(); Motor m = motor; motor = null; m.cancelarCopia(); m.parar(); motor2.cancelarCopia(); motor2.parar(); web.destroy(); super.onDestroy(); }
}
