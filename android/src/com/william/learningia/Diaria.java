package com.william.learningia;

import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONException;

/** Buenos dias: cada manana ensena uno de los mensajes que la red pequena dejo escritos la ultima vez que se abrio la app. */
public class Diaria extends BroadcastReceiver {
    private static SharedPreferences pref(Context c) { return c.getSharedPreferences("diaria", Context.MODE_PRIVATE); }

    static void poner(Context c, int hora, String mensajes) { pref(c).edit().putInt("hora", hora).putString("m", mensajes).putInt("n", 0).apply(); programar(c); }

    private static void programar(Context c) {
        int h = pref(c).getInt("hora", -1);
        AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = PendingIntent.getBroadcast(c, 9, new Intent(c, Diaria.class), 0x04000000 | PendingIntent.FLAG_UPDATE_CURRENT);
        a.cancel(p);
        if (h < 0) return;
        Calendar k = Calendar.getInstance(); k.set(Calendar.HOUR_OF_DAY, h); k.set(Calendar.MINUTE, 0); k.set(Calendar.SECOND, 0);
        if (k.getTimeInMillis() <= System.currentTimeMillis()) k.add(Calendar.DAY_OF_YEAR, 1);
        a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, k.getTimeInMillis(), p);
    }

    @Override public void onReceive(Context c, Intent i) {
        if (i != null && Intent.ACTION_BOOT_COMPLETED.equals(i.getAction())) { programar(c); return; }
        try {
            SharedPreferences s = pref(c);
            JSONArray m = new JSONArray(s.getString("m", "[]"));
            int n = s.getInt("n", 0);
            if (m.length() > 0 && s.getInt("hora", -1) >= 0) {
                Fondo.canal(c);
                ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(12, Fondo.nota(c, "Buenos días de tu red", 0, m.getString(n % m.length()), false));
                s.edit().putInt("n", n + 1).apply();
            }
        } catch (JSONException e) { /* sin mensajes guardados */ }
        programar(c);
    }
}
