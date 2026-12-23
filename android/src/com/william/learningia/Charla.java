package com.william.learningia;

import android.app.Notification;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.os.IBinder;
import android.os.PowerManager;

/** Mantiene la conversacion por voz con Qwen cuando se sale de la app. Se ve siempre una notificacion con el boton de terminar. */
public class Charla extends Service {
    static final String TERMINAR = "terminar";
    static volatile boolean activa;
    private PowerManager.WakeLock despierto;

    @Override public int onStartCommand(Intent i, int f, int id) {
        if (i == null || TERMINAR.equals(i.getAction())) { MainActivity.charlaFin(); stopSelf(); return START_NOT_STICKY; }
        Fondo.canal(this);
        Notification.Builder b;
        try { b = Notification.Builder.class.getConstructor(android.content.Context.class, String.class).newInstance(this, Fondo.CANAL); } catch (Exception e) { b = new Notification.Builder(this); }
        b.setSmallIcon(R.drawable.nota).setContentTitle("Hablando con Qwen").setContentText("Puedes salir de la app: te sigue escuchando.").setOngoing(true).setShowWhen(false).setColor(0xFFF0A884)
            .setContentIntent(PendingIntent.getActivity(this, 4, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP), 0x04000000 | PendingIntent.FLAG_UPDATE_CURRENT))
            .addAction(new Notification.Action.Builder(null, "Terminar", PendingIntent.getService(this, 5, new Intent(this, Charla.class).setAction(TERMINAR), 0x04000000 | PendingIntent.FLAG_UPDATE_CURRENT)).build());
        try { startForeground(11, b.build()); activa = true; } catch (RuntimeException e) { stopSelf(); return START_NOT_STICKY; }
        if (despierto == null) { despierto = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "learningia:charla"); despierto.setReferenceCounted(false); }
        despierto.acquire(2 * 3600 * 1000L);
        return START_NOT_STICKY;
    }
    @Override public void onDestroy() { activa = false; if (despierto != null && despierto.isHeld()) despierto.release(); super.onDestroy(); }
    @Override public void onTaskRemoved(Intent i) { MainActivity.charlaFin(); stopSelf(); }
    @Override public IBinder onBind(Intent i) { return null; }
}
