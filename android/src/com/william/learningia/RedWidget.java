package com.william.learningia;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Typeface;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Widget de la pantalla de inicio: las capas de Qwen con sus activaciones reales, varias veces por segundo mientras piensa. */
public class RedWidget extends AppWidgetProvider {
    private static final int W = 560, H = 330, K = 64;
    private static float[] neu = new float[0];
    private static int capas = 24;
    private static String[] ultimas = {}, dudas = {};
    private static float[] prob = {};
    private static String estado = "Abre la app y habla con Qwen", frase = "";
    private static long pintado;
    private static boolean pendiente;

    static boolean hay(Context c) { return ids(c).length > 0; }
    private static int[] ids(Context c) { return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, RedWidget.class)); }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { pinta(c, true); }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, android.os.Bundle b) { pinta(c, true); }

    static void estado(Context c, String s) { estado = s; pinta(c, true); }
    static void palabra(Context c, String s) { frase = (frase + s).replaceAll("[\\n*#`]+", " "); if (frase.length() > 160) frase = frase.substring(frase.length() - 160); }
    static void nueva() { frase = ""; }

    /** Una linea del motor: activaciones de cada capa, ultimas palabras y candidatas. */
    static void datos(Context c, String json) {
        if (System.currentTimeMillis() - pintado < 260) return;
        try {
            JSONObject o = new JSONObject(json);
            String a = o.getString("a");
            int l = a.length() / K;
            if (l > 0) { if (neu.length != l * K) neu = new float[l * K]; capas = l; for (int i = 0; i < neu.length; i++) neu[i] += ((a.charAt(i) - 48) / 43f - neu[i]) * .75f; }
            JSONArray w = o.optJSONArray("w"), d = o.optJSONArray("c");
            if (w != null) { int n = Math.min(5, w.length()); ultimas = new String[n]; for (int i = 0; i < n; i++) ultimas[i] = w.getString(w.length() - n + i).trim(); }
            if (d != null) { int n = Math.min(5, d.length()); dudas = new String[n]; prob = new float[n]; for (int i = 0; i < n; i++) { dudas[i] = d.getJSONArray(i).getString(0).trim(); prob[i] = (float) d.getJSONArray(i).getDouble(1); } }
        } catch (JSONException e) { return; }
        pinta(c, false);
    }

    private static String corta(String s, int n) { return s.length() > n ? s.substring(0, n - 1) + "…" : s; }

    static synchronized void pinta(Context c, boolean siempre) {
        int[] ids = ids(c);
        if (ids.length == 0) return;
        pintado = System.currentTimeMillis();
        Bitmap b = Bitmap.createBitmap(W, H, Bitmap.Config.RGB_565);
        Canvas g = new Canvas(b);
        g.drawColor(0xFF0B0706);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG), t = new Paint(Paint.ANTI_ALIAS_FLAG);
        t.setTypeface(Typeface.MONOSPACE);
        float arriba = 20, abajo = 236, x0 = 118, x1 = 442;
        int p5 = (capas + 4) / 5;
        float[][] nodos = new float[5][];
        for (int k = 0; k < 5; k++) { /* cada columna: sus capas, ocho grupos de neuronas por capa */
            int ini = k * p5, fin = k == 4 ? capas : Math.min(capas, ini + p5), n = Math.max(1, (fin - ini) * 4);
            nodos[k] = new float[n];
            for (int i = 0; i < n; i++) { int l = ini + i / 4; float m = 0; for (int e = 0; e < 16; e++) { int q = l * K + i % 4 * 16 + e; if (q < neu.length) m = Math.max(m, neu[q]); } nodos[k][i] = neu.length == 0 ? .25f : m; }
        }
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(1.2f);
        Path r = new Path();
        for (int k = 0; k <= 5; k++) { /* hilos: palabras, cinco bloques, candidatas */
            float xa = k == 0 ? 92 : x0 + (x1 - x0) * (k - 1) / 4, xb = k == 5 ? 468 : x0 + (x1 - x0) * k / 4;
            int na = k == 0 ? 5 : nodos[k - 1].length, nb = k == 5 ? 5 : nodos[k].length;
            for (int i = 0; i < 46; i++) {
                int a = i % na, d = (i * 7 + 3) % nb;
                float va = k == 0 ? .6f : nodos[k - 1][a], vb = k == 5 ? (d < prob.length ? .3f + prob[d] : .1f) : nodos[k][d], v = va * vb;
                float ya = arriba + (abajo - arriba) * (a + .5f) / na, yb = arriba + (abajo - arriba) * (d + .5f) / nb;
                p.setColor(Color.argb((int) (24 + 190 * Math.min(1, v)), 255, (int) (120 + 110 * v), (int) (80 + 130 * v)));
                r.reset(); r.moveTo(xa, ya); r.cubicTo(xa + (xb - xa) * .5f, ya, xa + (xb - xa) * .5f, yb, xb, yb); g.drawPath(r, p);
            }
        }
        p.setStyle(Paint.Style.FILL);
        for (int k = 0; k < 5; k++) for (int i = 0; i < nodos[k].length; i++) { float v = nodos[k][i]; p.setColor(Color.argb((int) (90 + 165 * v), 255, (int) (200 + 55 * v), (int) (170 + 85 * v))); g.drawCircle(x0 + (x1 - x0) * k / 4, arriba + (abajo - arriba) * (i + .5f) / nodos[k].length, 1.6f + 3.2f * v, p); }
        t.setTextSize(17);
        for (int i = 0; i < ultimas.length; i++) { t.setTextAlign(Paint.Align.RIGHT); t.setColor(i == ultimas.length - 1 ? 0xFFFFFFFF : 0xFFC9B2A6); g.drawText(corta(ultimas[i], 8), 88, arriba + (abajo - arriba) * (i + .5f) / 5 + 6, t); }
        for (int i = 0; i < dudas.length; i++) { t.setTextAlign(Paint.Align.LEFT); t.setColor(i == 0 ? 0xFFFFD76A : 0xFFC9B2A6); g.drawText(corta(dudas[i], 8), 474, arriba + (abajo - arriba) * (i + .5f) / 5 + 6, t); }
        t.setTextAlign(Paint.Align.LEFT); t.setTextSize(19); t.setColor(0xFFF0A884); t.setFakeBoldText(true); g.drawText(estado, 18, 268, t);
        t.setFakeBoldText(false); t.setColor(0xFFF4F1F6); t.setTextSize(20);
        String f = frase.trim(); int max = 43; if (f.length() > max) { f = f.substring(f.length() - max); int e = f.indexOf(' '); f = "…" + (e > 0 && e < 14 ? f.substring(e + 1) : f); }
        g.drawText(f, 18, 302, t);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_red);
        v.setImageViewBitmap(R.id.dibujo, b);
        v.setOnClickPendingIntent(R.id.fondo_red, PendingIntent.getActivity(c, 3, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP), 0x04000000 | PendingIntent.FLAG_UPDATE_CURRENT));
        try { AppWidgetManager.getInstance(c).updateAppWidget(ids, v); } catch (RuntimeException e) { /* el lanzador no lo admite ahora */ }
    }
}
