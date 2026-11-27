package com.talkandplay.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import android.speech.tts.Voice;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Talk & Play host. The game itself is an offline HTML5 app in assets/ (no network, no tracking);
 * this activity gives it a full-screen WebView and native text-to-speech in English and Bahasa Malaysia.
 */
public class MainActivity extends Activity implements TextToSpeech.OnInitListener {

    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsReady;
    private Locale malay;
    /** Voice names the parent picked, per language ("en" / "ms"); empty = automatic. */
    private final Map<String, String> chosen = new HashMap<>();
    /** Friendly female voices in Google's engine, tried in order when nothing is picked. */
    private static final String[] PREFERRED_EN = { "en-us-x-tpf", "en-us-x-sfg", "en-us-x-iob", "en-us-x-iog", "en-us-x-tpc", "en-gb-x-gba", "en-au-x-afa" };

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        web = new WebView(this);
        web.setBackgroundColor(0xFF9AD7F0);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !url.startsWith("file:///android_asset/");
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "Native");
        setContentView(web);
        hideSystemBars();

        tts = new TextToSpeech(this, this);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS) return;
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { notifyDone(id); }
            @Override public void onError(String id) { notifyDone(id); }
        });
        // Malay voice if the engine has one; Indonesian is the closest fallback.
        Locale[] candidates = { new Locale("ms", "MY"), new Locale("ms"), new Locale("id", "ID") };
        for (Locale l : candidates) {
            int r = tts.isLanguageAvailable(l);
            if (r >= TextToSpeech.LANG_AVAILABLE) { malay = l; break; }
        }
        ttsReady = true;
        runOnUiThread(() -> web.evaluateJavascript("window.TP && TP.onTtsReady && TP.onTtsReady(" + (malay != null) + ")", null));
    }

    private static boolean matches(Voice v, String lang) {
        String l = v.getLocale().getLanguage();
        return "ms".equals(lang) ? ("ms".equals(l) || "msa".equals(l) || "zsm".equals(l)) : ("en".equals(l) || "eng".equals(l));
    }

    /** The parent's pick, else a friendly local female voice, else null (engine default for the locale). */
    private Voice pickVoice(String lang) {
        Set<Voice> all;
        try { all = tts.getVoices(); } catch (Exception e) { return null; }
        if (all == null) return null;
        String want = chosen.get(lang);
        if (want != null && !want.isEmpty()) for (Voice v : all) if (v.getName().equals(want)) return v;
        if ("en".equals(lang)) {
            for (String p : PREFERRED_EN) for (Voice v : all)
                if (v.getName().startsWith(p) && !v.isNetworkConnectionRequired() && installed(v)) return v;
            return null;
        }
        if (malay == null) return null;
        for (Voice v : all) if (matches(v, "ms") && !v.isNetworkConnectionRequired() && installed(v)) return v;
        return null;
    }

    private static boolean installed(Voice v) {
        return v.getFeatures() == null || !v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED);
    }

    private void notifyDone(String id) {
        final String safe = id.replaceAll("[^A-Za-z0-9_-]", "");
        runOnUiThread(() -> web.evaluateJavascript("window.TP && TP.onSpeechDone && TP.onSpeechDone('" + safe + "')", null));
    }

    private void hideSystemBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("window.TP ? String(TP.back()) : 'false'", value -> {
            if (!"true".equals(value) && !"\"true\"".equals(value)) MainActivity.super.onBackPressed();
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (tts != null) tts.stop();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        web.destroy();
        super.onDestroy();
    }

    /** Called from JavaScript as window.Native. */
    public class Bridge {
        @JavascriptInterface
        public boolean ready() { return ttsReady; }

        @JavascriptInterface
        public boolean hasMalay() { return malay != null; }

        /** lang is "en" or "ms"; rate 0.5..1.5; flush true interrupts what is being said. */
        @JavascriptInterface
        public void speak(String text, String lang, float rate, boolean flush, String id) {
            if (!ttsReady || text == null) { notifyDone(id == null ? "" : id); return; }
            Locale loc = "ms".equals(lang) && malay != null ? malay : Locale.US;
            tts.setLanguage(loc);
            tts.setSpeechRate(Math.max(0.4f, Math.min(1.6f, rate)));
            tts.setPitch(1.12f);
            tts.speak(text, flush ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, null, id);
        }

        /** Same as speak, with a pitch (0.8..1.6) for the friendly sing-song teacher style. */
        @JavascriptInterface
        public void speakP(String text, String lang, float rate, float pitch, boolean flush, String id) {
            if (!ttsReady || text == null) { notifyDone(id == null ? "" : id); return; }
            Voice v = pickVoice(lang);
            if (v != null) tts.setVoice(v);
            else tts.setLanguage("ms".equals(lang) && malay != null ? malay : Locale.US);
            tts.setSpeechRate(Math.max(0.4f, Math.min(1.6f, rate)));
            tts.setPitch(Math.max(0.6f, Math.min(1.8f, pitch)));
            tts.speak(text, flush ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, null, id);
        }

        /** Installed voices for a language as JSON: [{name, net}]. */
        @JavascriptInterface
        public String voices(String lang) {
            JSONArray out = new JSONArray();
            try {
                Set<Voice> all = ttsReady ? tts.getVoices() : null;
                if (all != null) for (Voice v : all) {
                    if (!matches(v, lang)) continue;
                    if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                    JSONObject o = new JSONObject();
                    o.put("name", v.getName());
                    o.put("net", v.isNetworkConnectionRequired());
                    o.put("loc", v.getLocale().toString());
                    out.put(o);
                }
            } catch (Exception ignored) { }
            return out.toString();
        }

        @JavascriptInterface
        public void setVoice(String lang, String name) { chosen.put(lang, name == null ? "" : name); }

        @JavascriptInterface
        public void stop() { if (tts != null) tts.stop(); }

        @JavascriptInterface
        public void share(String subject, String text) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_SUBJECT, subject);
                i.putExtra(Intent.EXTRA_TEXT, text);
                startActivity(Intent.createChooser(i, subject));
            });
        }

        @JavascriptInterface
        public void exitApp() { runOnUiThread(MainActivity.this::finish); }
    }
}
