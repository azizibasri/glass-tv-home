package com.gathin.padhome;

import android.content.Context;
import android.content.SharedPreferences;
import android.text.TextUtils;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/** An ordered list of pinned apps (the Dock, or the desktop), kept in SharedPreferences. */
final class PinStore {
    final int max;
    private final SharedPreferences prefs;
    private final List<String> keys = new ArrayList<>();

    PinStore(Context context, String name, int max) {
        this.max = max;
        prefs = context.getSharedPreferences(name, Context.MODE_PRIVATE);
        String saved = prefs.getString("keys", null);
        if (saved != null && !saved.isEmpty()) {
            for (String k : saved.split("\\|")) if (!k.isEmpty()) keys.add(k);
        }
    }

    /**
     * On first run only: takes up to {@code count} installed apps from {@code defaults} (package names, in
     * order), skipping {@code exclude}, then tops up to {@code minFill} with the first apps.
     */
    void seedIfNeeded(List<AppRepository.App> apps, String[] defaults, int count, int minFill,
            Collection<String> exclude) {
        if (prefs.contains("keys") || apps.isEmpty()) return;
        for (String pkg : defaults) {
            if (keys.size() >= count) break;
            for (AppRepository.App a : apps) {
                if (a.component.getPackageName().equals(pkg) && !keys.contains(a.key)
                        && !exclude.contains(a.key)) {
                    keys.add(a.key);
                    break;
                }
            }
        }
        for (AppRepository.App a : apps) {
            if (keys.size() >= minFill) break;
            if (!keys.contains(a.key) && !exclude.contains(a.key)) keys.add(a.key);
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
        if (keys.size() >= max) return false;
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
