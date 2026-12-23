package com.william.learningia;

import android.app.ActivityManager;
import android.content.Context;
import android.net.Uri;
import android.os.StatFs;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONException;
import org.json.JSONObject;

/** Modo avanzado: ejecuta un modelo GGUF con llama.cpp en un proceso aparte. Habla con el por tuberias, sin red. */
class Motor {
    interface Oyente { void aviso(String tipo, String dato); }
    private final Context ctx;
    private final Oyente oye;
    private final File modelo, parte;
    private Process proceso;
    private OutputStream entrada;
    private int variante = -1, turno;
    private volatile boolean copiando, cancelar;

    volatile int pid;

    /** Con otro nombre se guarda un segundo modelo, para comparar. */
    Motor(Context c, Oyente o, String nombre) {
        ctx = c.getApplicationContext(); oye = o;
        modelo = new File(ctx.getNoBackupFilesDir(), nombre + ".gguf"); parte = new File(ctx.getNoBackupFilesDir(), nombre + ".parte");
    }

    private static String cpu() {
        StringBuilder b = new StringBuilder();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream("/proc/cpuinfo")))) {
            for (String l; (l = r.readLine()) != null;) if (l.startsWith("Features")) { b.append(' ').append(l.substring(l.indexOf(':') + 1)).append(' '); break; }
        } catch (IOException e) { /* se usa la version basica */ }
        return b.toString();
    }

    /** De la mas rapida a la mas compatible. */
    private List<File> motores() {
        String c = cpu(), d = ctx.getApplicationInfo().nativeLibraryDir;
        List<File> l = new ArrayList<>();
        boolean dot = c.contains(" asimddp ") && c.contains(" asimdhp ") && c.contains(" fphp ");
        if (dot && c.contains(" i8mm ")) l.add(new File(d, "libmotor_i8.so"));
        if (dot) l.add(new File(d, "libmotor_dot.so"));
        l.add(new File(d, "libmotor_base.so"));
        List<File> r = new ArrayList<>();
        for (File f : l) if (f.exists()) r.add(f);
        return r;
    }

    String estado() {
        try {
            ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo();
            ((ActivityManager) ctx.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(m);
            return new JSONObject().put("modelo", modelo.exists()).put("mb", modelo.length() / 1000000).put("vivo", proceso != null).put("copiando", copiando)
                .put("libre", (m.availMem - m.threshold) / 1000000).put("ram", Math.round(m.totalMem / 1e9)).put("sirve", !motores().isEmpty()).toString();
        } catch (JSONException | RuntimeException e) { return "{}"; }
    }

    void copiar(final Uri u) {
        if (copiando) return;
        copiando = true; cancelar = false;
        new Thread(new Runnable() { @Override public void run() {
            String fallo = null;
            long total = -1;
            try (android.content.res.AssetFileDescriptor f = ctx.getContentResolver().openAssetFileDescriptor(u, "r")) { total = f == null ? -1 : f.getLength(); }
            catch (IOException | RuntimeException e) { /* tamano desconocido */ }
            try (InputStream i = ctx.getContentResolver().openInputStream(u)) {
                byte[] b = new byte[1 << 20];
                int n = 0, k;
                while (n < 4 && (k = i.read(b, n, b.length - n)) > 0) n += k;
                if (n < 4 || b[0] != 'G' || b[1] != 'G' || b[2] != 'U' || b[3] != 'F') fallo = "Ese archivo no es un modelo. Tiene que terminar en .gguf y estar descargado entero.";
                else {
                    parar(); if (modelo.exists() && !modelo.delete()) throw new IOException("no se puede sustituir");
                    long libre = new StatFs(ctx.getFilesDir().getPath()).getAvailableBytes();
                    if (total > 0 && libre < total + 200000000L) fallo = "Falta espacio: hacen falta " + (total + 200000000L) / 1000000 + " MB libres y hay " + libre / 1000000 + ".";
                    else try (OutputStream o = new FileOutputStream(parte)) {
                        long h = 0; int ult = -1;
                        do { o.write(b, 0, n); h += n; int p = total > 0 ? (int) (h * 100 / total) : (int) (h / 50000000); if (p != ult) { ult = p; oye.aviso("copia", total > 0 ? p + " %" : h / 1000000 + " MB"); } } while (!cancelar && (n = i.read(b)) > 0);
                    }
                    if (fallo == null && !cancelar && total > 0 && parte.length() != total) fallo = "La copia se ha quedado a medias. Prueba otra vez.";
                    if (fallo == null && !cancelar && !parte.renameTo(modelo)) fallo = "No se ha podido guardar el modelo.";
                }
            } catch (IOException | RuntimeException e) { fallo = "No se ha podido leer el archivo: " + e.getMessage(); }
            parte.delete(); copiando = false;
            oye.aviso(fallo == null ? "copiado" : "fallo", fallo == null ? "" : fallo);
        } }).start();
    }

    /** Modelo grande para la memoria que hay: se usa sin copiarlo entero, para que el movil no se quede bloqueado. */
    private boolean justo() {
        ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo();
        ((ActivityManager) ctx.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(m);
        return modelo.length() > m.totalMem * 35 / 100 || modelo.length() > (m.availMem - m.threshold) * 60 / 100;
    }

    synchronized void abrir() {
        parar(); // la pagina puede haberse recargado: se empieza con un proceso limpio
        variante = 0; lanzar();
    }

    private synchronized void lanzar() {
        List<File> l = motores();
        if (variante >= l.size()) { oye.aviso("fallo", "Este movil no puede ejecutar el modo avanzado."); return; }
        final File bin = l.get(variante);
        final int t = ++turno;
        try {
            final Process p = new ProcessBuilder(bin.getPath(), modelo.getPath(), "4096", "900", justo() ? "1" : "0").directory(ctx.getFilesDir()).start();
            proceso = p; entrada = p.getOutputStream();
            final StringBuilder err = new StringBuilder();
            new Thread(new Runnable() { @Override public void run() {
                try (BufferedReader r = new BufferedReader(new InputStreamReader(p.getErrorStream(), "UTF-8"))) { for (String s; (s = r.readLine()) != null;) synchronized (err) { err.append(s).append('\n'); if (err.length() > 1500) err.delete(0, err.length() - 1500); } }
                catch (IOException e) { /* fin */ }
            } }).start();
            new Thread(new Runnable() { @Override public void run() {
                boolean listo = false;
                try (BufferedReader r = new BufferedReader(new InputStreamReader(p.getInputStream(), "UTF-8"))) {
                    for (String s; (s = r.readLine()) != null;) { if (s.isEmpty()) continue; if (s.charAt(0) == 'L') listo = true; if (s.charAt(0) == 'P') { try { pid = Integer.parseInt(s.substring(2).trim()); } catch (RuntimeException e) { /* sin dato */ } continue; } if (t == turno) oye.aviso(s.substring(0, 1), s.length() > 2 ? s.substring(2) : ""); }
                } catch (IOException e) { /* fin */ }
                int c = -1; try { c = p.waitFor(); } catch (InterruptedException e) { /* fin */ }
                acabado(t, c, listo, bin.getName(), err);
            } }).start();
        } catch (IOException e) { proceso = null; oye.aviso("fallo", "El motor no arranca en este movil: " + e.getMessage()); }
    }

    private synchronized void acabado(int t, int codigo, boolean listo, String bin, StringBuilder err) {
        if (t != turno || proceso == null) return;
        proceso = null; entrada = null;
        /* instruccion no permitida: se prueba con la version mas compatible */
        if (!listo && (codigo == 132 || codigo == 4 || codigo == 159 || codigo == 31) && variante + 1 < motores().size()) { variante++; lanzar(); return; }
        String e; synchronized (err) { e = err.toString().trim(); }
        oye.aviso("muerto", (listo ? "" : "sin arrancar, ") + bin + ", codigo " + codigo + (e.isEmpty() ? "" : "\n" + e.substring(Math.max(0, e.length() - 400))));
    }

    synchronized boolean enviar(String linea) {
        if (entrada == null) return false;
        try { entrada.write((linea.replace("\n", "\\n") + "\n").getBytes("UTF-8")); entrada.flush(); return true; }
        catch (IOException e) { return false; }
    }

    synchronized void parar() {
        turno++; pid = 0;
        if (proceso != null) { proceso.destroy(); proceso = null; entrada = null; }
    }

    void cancelarCopia() { cancelar = true; }

    void borrar() { parar(); modelo.delete(); parte.delete(); }
}
