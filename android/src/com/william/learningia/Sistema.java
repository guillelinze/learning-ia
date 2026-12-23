package com.william.learningia;

import android.app.ActivityManager;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.BatteryManager;
import android.os.PowerManager;
import android.os.SystemClock;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.IOException;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Lo que Android deja ver del movil: ritmo de cada nucleo, grafica, memoria y temperatura. Lo que no deja ver se devuelve vacio. */
class Sistema {
    private static long tMotor, tApp, antes;

    private static String linea(String f) { try (BufferedReader r = new BufferedReader(new FileReader(f))) { return r.readLine(); } catch (IOException | RuntimeException e) { return null; } }
    private static double num(String s) { try { return Double.parseDouble(s.trim().split("[^0-9.]+")[0]); } catch (RuntimeException e) { return -1; } }

    /** Tiempo de procesador gastado por un proceso propio, en milisegundos. */
    private static long gastado(int pid) {
        String s = pid > 0 ? linea("/proc/" + pid + "/stat") : null;
        if (s == null) return -1;
        try { String[] p = s.substring(s.lastIndexOf(')') + 2).split(" "); return (Long.parseLong(p[11]) + Long.parseLong(p[12])) * 10; } catch (RuntimeException e) { return -1; }
    }
    private static long memoria(int pid) {
        String s = pid > 0 ? linea("/proc/" + pid + "/statm") : null;
        try { return s == null ? -1 : Long.parseLong(s.split(" ")[1]) * 4 / 1024; } catch (RuntimeException e) { return -1; }
    }

    static synchronized String leer(Context c, int motor) {
        JSONObject o = new JSONObject();
        try {
            int n = Runtime.getRuntime().availableProcessors();
            JSONArray nu = new JSONArray(); double su = 0, pe = 0;
            for (int i = 0; i < n; i++) {
                String b = "/sys/devices/system/cpu/cpu" + i + "/cpufreq/";
                double a = num(linea(b + "scaling_cur_freq") + ""), m = num(linea(b + "cpuinfo_max_freq") + ""), k = num(linea(b + "cpuinfo_min_freq") + "");
                if (a > 0 && m > 0) { double v = Math.max(0, Math.min(1, (a - Math.max(0, k)) / Math.max(1, m - Math.max(0, k)))); nu.put(Math.round(v * 100)); su += v * m; pe += m; }
            }
            o.put("nucleos", nu); if (pe > 0) o.put("cpu", Math.round(su / pe * 100));
            long t = SystemClock.elapsedRealtime(), m = gastado(motor), a = android.os.Process.getElapsedCpuTime();
            if (antes > 0 && t > antes) { double d = (t - antes) * (double) n; if (m >= 0 && tMotor > 0 && m >= tMotor) o.put("motor", Math.round((m - tMotor) / d * 100)); o.put("app", Math.round((a - tApp) / d * 100)); }
            antes = t; tMotor = m; tApp = a;
            /* la grafica solo se puede leer en algunos moviles */
            double g = num(linea("/sys/class/kgsl/kgsl-3d0/gpu_busy_percentage") + "");
            if (g < 0) { String s = linea("/sys/class/kgsl/kgsl-3d0/gpubusy"); if (s != null) { String[] p = s.trim().split("\\s+"); if (p.length > 1 && num(p[1]) > 0) g = num(p[0]) * 100 / num(p[1]); } }
            if (g < 0) g = num(linea("/sys/kernel/gpu/gpu_busy") + "");
            if (g < 0) g = num(linea("/sys/class/misc/mali0/device/utilization") + "");
            if (g >= 0 && g <= 100) o.put("gpu", Math.round(g));
            ActivityManager.MemoryInfo i = new ActivityManager.MemoryInfo();
            ((ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(i);
            o.put("ram", Math.round(i.totalMem / 1e7) / 100.0).put("usada", Math.round((i.totalMem - i.availMem) / 1e7) / 100.0);
            long mm = memoria(motor); if (mm > 0) o.put("qwen", mm);
            Intent b = c.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            if (b != null) { o.put("grados", b.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10.0).put("bateria", b.getIntExtra(BatteryManager.EXTRA_LEVEL, 0)).put("carga", b.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0); }
            try { o.put("calor", ((Integer) PowerManager.class.getMethod("getCurrentThermalStatus").invoke(c.getSystemService(Context.POWER_SERVICE))).intValue()); } catch (Exception e) { /* antes de Android 10 */ }
        } catch (JSONException e) { /* se devuelve lo que haya */ }
        return o.toString();
    }
}
