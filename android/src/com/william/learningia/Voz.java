package com.william.learningia;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Locale;

/** Escucha y habla con lo que ya trae el movil: el reconocedor de voz y el lector de texto del sistema. Todo se llama desde el hilo de la pantalla. */
class Voz implements RecognitionListener {
    interface Oyente { void aviso(String tipo, String dato); }
    private final Activity act;
    private final Oyente oye;
    private SpeechRecognizer rec;
    private TextToSpeech tts;
    private boolean listo, local, sinLocal, escuchando;
    private long nivel;
    private final ArrayList<String[]> cola = new ArrayList<>();

    Voz(Activity a, Oyente o) { act = a; oye = o; }

    private boolean hayLocal() {
        if (sinLocal || Build.VERSION.SDK_INT < 31) return false;
        try { return (Boolean) SpeechRecognizer.class.getMethod("isOnDeviceRecognitionAvailable", Context.class).invoke(null, act); } catch (Exception e) { return false; }
    }

    void escuchar() {
        soltar();
        try {
            local = hayLocal();
            if (local) rec = (SpeechRecognizer) SpeechRecognizer.class.getMethod("createOnDeviceSpeechRecognizer", Context.class).invoke(null, act);
            else if (SpeechRecognizer.isRecognitionAvailable(act)) rec = SpeechRecognizer.createSpeechRecognizer(act);
            if (rec == null) { oye.aviso("sinoido", ""); return; }
            rec.setRecognitionListener(this);
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "es-ES")
                .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, act.getPackageName())
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
                .putExtra("android.speech.extra.PREFER_OFFLINE", true)
                .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1300L);
            escuchando = true;
            rec.startListening(i);
        } catch (Exception e) {
            if (local) { sinLocal = true; escuchar(); return; }
            escuchando = false; oye.aviso("sinoido", "");
        }
    }

    private void soltar() {
        escuchando = false;
        if (rec != null) { try { rec.cancel(); rec.destroy(); } catch (RuntimeException e) { /* ya cerrado */ } rec = null; }
    }

    void decir(final String id, final String texto) {
        if (tts == null) {
            cola.add(new String[] { id, texto });
            tts = new TextToSpeech(act, new TextToSpeech.OnInitListener() { @Override public void onInit(final int r) { act.runOnUiThread(new Runnable() { @Override public void run() { arrancado(r); } }); } });
            return;
        }
        if (!listo) { cola.add(new String[] { id, texto }); return; }
        if (tts.speak(texto, TextToSpeech.QUEUE_ADD, (Bundle) null, id) != TextToSpeech.SUCCESS) oye.aviso("dicho", id);
    }

    private void arrancado(int r) {
        if (tts == null) return;
        int k = r == TextToSpeech.SUCCESS ? tts.setLanguage(new Locale("es", "ES")) : -9;
        if (k < 0 && r == TextToSpeech.SUCCESS) k = tts.setLanguage(new Locale("es"));
        if (k < 0) { tts.shutdown(); tts = null; cola.clear(); oye.aviso("sinvoz", ""); return; }
        try { // si la voz elegida necesita internet, mejor una del propio movil
            Voice v = tts.getVoice(), m = null;
            if (v == null || v.isNetworkConnectionRequired()) for (Voice x : tts.getVoices()) if ("es".equals(x.getLocale().getLanguage()) && !x.isNetworkConnectionRequired() && !x.getFeatures().contains("notInstalled") && (m == null || valor(x) > valor(m))) m = x;
            if (m != null) tts.setVoice(m);
        } catch (RuntimeException e) { /* se queda la voz por defecto */ }
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { fuera("dice", id); }
            @Override public void onDone(String id) { fuera("dicho", id); }
            @Override public void onError(String id) { fuera("dicho", id); }
        });
        listo = true;
        ArrayList<String[]> c = new ArrayList<>(cola); cola.clear();
        for (String[] s : c) decir(s[0], s[1]);
    }
    private static int valor(Voice v) { return v.getQuality() + ("ES".equals(v.getLocale().getCountry()) ? 1000 : 0); }
    private void fuera(final String k, final String d) { act.runOnUiThread(new Runnable() { @Override public void run() { oye.aviso(k, d); } }); }

    /** Se calla y deja de escuchar. */
    void callar() { cola.clear(); if (tts != null && listo) tts.stop(); soltar(); }
    void cerrar() { callar(); if (tts != null) { tts.shutdown(); tts = null; listo = false; } }

    private static String primero(Bundle b) { ArrayList<String> l = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); return l == null || l.isEmpty() || l.get(0) == null ? "" : l.get(0); }
    @Override public void onReadyForSpeech(Bundle b) { if (escuchando) oye.aviso("oye", local ? "1" : "0"); }
    @Override public void onBeginningOfSpeech() { }
    @Override public void onRmsChanged(float r) { long t = System.currentTimeMillis(); if (escuchando && t - nivel > 60) { nivel = t; oye.aviso("nivel", String.valueOf(Math.max(0, Math.min(1, (r + 2) / 12)))); } }
    @Override public void onBufferReceived(byte[] b) { }
    @Override public void onEndOfSpeech() { }
    @Override public void onPartialResults(Bundle b) { String s = primero(b); if (escuchando && !s.isEmpty()) oye.aviso("parcial", s); }
    @Override public void onResults(Bundle b) { if (!escuchando) return; soltar(); oye.aviso("texto", primero(b)); }
    @Override public void onEvent(int t, Bundle b) { }
    @Override public void onError(int e) {
        if (!escuchando) return;
        soltar();
        /* 12 y 13: el reconocedor interno no tiene el español instalado; se usa el normal */
        if (local && (e == 12 || e == 13 || e == 5 || e == 10 || e == 11 || e == 4 || e == 2 || e == 1)) { sinLocal = true; escuchar(); return; }
        oye.aviso("error", String.valueOf(e));
    }
}
