package com.william.learningia;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.BatteryManager;
import android.os.IBinder;
import android.os.PowerManager;

/** Mantiene viva la app mientras la red entrena en segundo plano. El trabajo lo hace la pagina; aqui solo hay una notificacion y el control de la bateria. */
public class Fondo extends Service {
    static final String PARAR = "parar", CANAL = "entreno";
    private static final int ID = 7, INMUTABLE = 0x04000000;
    static volatile boolean activo;
    private PowerManager.WakeLock despierto;
    private boolean pausa;
    static volatile boolean noche;

    static void canal(Context c) {
        /* clases de Android 8, posteriores a la version con la que se compila */
        try {
            Class<?> k = Class.forName("android.app.NotificationChannel");
            Object o = k.getConstructor(String.class, CharSequence.class, int.class).newInstance(CANAL, "Entrenamiento en segundo plano", 2);
            NotificationManager.class.getMethod("createNotificationChannel", k).invoke(c.getSystemService(NOTIFICATION_SERVICE), o);
        } catch (Exception e) { /* sin canal no se muestra */ }
    }

    static Notification nota(Context c, String titulo, int parte, String texto, boolean fija) {
        Notification.Builder b;
        try { b = Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(c, CANAL); } catch (Exception e) { b = new Notification.Builder(c); }
        Intent abrir = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        b.setSmallIcon(R.drawable.nota).setContentTitle(titulo).setContentText(texto).setOnlyAlertOnce(true).setShowWhen(false).setColor(0xFFF72D9C)
            .setContentIntent(PendingIntent.getActivity(c, 0, abrir, INMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        if (fija) b.setOngoing(true).setProgress(100, parte, false).addAction(new Notification.Action.Builder(null, "Parar", PendingIntent.getService(c, 1, new Intent(c, Fondo.class).setAction(PARAR), INMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT)).build());
        else b.setAutoCancel(true);
        return b.build();
    }

    static void avisar(Context c, String titulo, int parte, String texto) {
        if (activo) ((NotificationManager) c.getSystemService(NOTIFICATION_SERVICE)).notify(ID, nota(c, titulo, parte, texto, true));
    }

    static void fin(Context c, String texto) {
        c.stopService(new Intent(c, Fondo.class));
        ((NotificationManager) c.getSystemService(NOTIFICATION_SERVICE)).notify(ID + 1, nota(c, "Learning IA", 0, texto, false));
    }

    private final BroadcastReceiver bateria = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            int nivel = i.getIntExtra(BatteryManager.EXTRA_LEVEL, 100) * 100 / Math.max(1, i.getIntExtra(BatteryManager.EXTRA_SCALE, 100));
            int grados = i.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10;
            boolean carga = i.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0;
            boolean poca = !carga && nivel < (pausa ? 20 : 15), calor = grados >= (pausa ? 40 : 43), quieta = noche && !carga, p = poca || calor || quieta;
            if (p != pausa) { pausa = p; dormir(p); MainActivity.fondoPausa(p, poca ? "En pausa: queda poca bater\u00eda" : quieta ? "En pausa: enchufa el m\u00f3vil para seguir" : "En pausa: el m\u00f3vil est\u00e1 caliente"); }
        }
    };

    private void dormir(boolean si) {
        if (si) { if (despierto.isHeld()) despierto.release(); } else if (!despierto.isHeld()) despierto.acquire(24 * 3600 * 1000L);
    }

    @Override public void onCreate() {
        super.onCreate();
        canal(this);
        despierto = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "learningia:entreno");
        despierto.setReferenceCounted(false);
    }

    @Override public int onStartCommand(Intent i, int f, int id) {
        if (i != null && PARAR.equals(i.getAction())) { MainActivity.fondoPara(); stopSelf(); return START_NOT_STICKY; }
        if (i == null) { stopSelf(); return START_NOT_STICKY; }
        try { startForeground(ID, nota(this, i.getStringExtra("titulo"), i.getIntExtra("parte", 0), i.getStringExtra("texto"), true)); }
        catch (RuntimeException e) { MainActivity.fondoPara(); stopSelf(); return START_NOT_STICKY; }
        if (!activo) { activo = true; dormir(false); registerReceiver(bateria, new IntentFilter(Intent.ACTION_BATTERY_CHANGED)); }
        return START_NOT_STICKY;
    }

    @Override public void onDestroy() {
        if (activo) { activo = false; unregisterReceiver(bateria); }
        dormir(true);
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent i) { return null; }
}
