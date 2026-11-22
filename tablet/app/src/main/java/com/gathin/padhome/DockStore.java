package com.gathin.padhome;

import android.content.Context;
import android.content.SharedPreferences;
import android.text.TextUtils;

import java.util.ArrayList;
import java.util.List;

/** The Dock's apps, in order, kept in SharedPreferences. */
final class DockStore {
    static final int MAX = 10;

    // First run: the Dock gets the first of these that are installed.
    private static final String[] DEFAULTS = {
            "com.android.chrome", "com.google.android.gm", "com.whatsapp", "com.google.android.youtube",
            "com.miui.gallery", "com.google.android.apps.photos", "com.android.camera", "com.miui.notes",
            "com.spotify.music", "com.netflix.mediaclient", "com.android.vending", "com.android.settings",
    };
    private static final int DEFAULT_COUNT = 7;

    private final SharedPreferences prefs;
    private final List<String> keys = new ArrayList<>();

    DockStore(Context context) {
        prefs = context.getSharedPreferences("dock", Context.MODE_PRIVATE);
        String saved = prefs.getString("keys", null);
        if (saved != null && !saved.isEmpty()) {
            for (String k : saved.split("\\|")) if (!k.isEmpty()) keys.add(k);
        }
    }

    boolean initialised() {
        return prefs.contains("keys");
    }

    /** On first run, fills the Dock from DEFAULTS (or the first apps) once apps are known. */
    void seedIfNeeded(List<AppRepository.App> apps) {
        if (initialised() || apps.isEmpty()) return;
        for (String pkg : DEFAULTS) {
            if (keys.size() >= DEFAULT_COUNT) break;
            for (AppRepository.App a : apps) {
                if (a.component.getPackageName().equals(pkg) && !keys.contains(a.key)) {
                    keys.add(a.key);
                    break;
                }
            }
        }
        for (AppRepository.App a : apps) {
            if (keys.size() >= 4) break;
            if (!keys.contains(a.key)) keys.add(a.key);
        }
        save();
    }

    List<String> keys() {
        return keys;
    }

    boolean contains(String key) {
        return keys.contains(key);
    }

    boolean add(String key) {
        if (keys.contains(key)) return true;
        if (keys.size() >= MAX) return false;
        keys.add(key);
        save();
        return true;
    }

    void remove(String key) {
        if (keys.remove(key)) save();
    }

    void move(String key, int delta) {
        int i = keys.indexOf(key);
        int j = i + delta;
        if (i < 0 || j < 0 || j >= keys.size()) return;
        keys.remove(i);
        keys.add(j, key);
        save();
    }

    /** Drops a package's entries once it is uninstalled (for that profile's serial number). */
    void removePackage(String pkg, long userSerial) {
        String prefix = pkg + "/";
        String suffix = "#" + userSerial;
        if (keys.removeIf(k -> k.startsWith(prefix) && k.endsWith(suffix))) save();
    }

    private void save() {
        prefs.edit().putString("keys", TextUtils.join("|", keys)).apply();
    }
}
