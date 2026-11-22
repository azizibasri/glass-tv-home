package com.gathin.padhome;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.content.pm.LauncherActivityInfo;
import android.content.pm.LauncherApps;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.os.UserHandle;
import android.os.UserManager;

import java.text.Collator;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Loads every launchable app (all profiles), renders its icon once, and sorts it into a section. */
final class AppRepository {

    static final class App {
        final String label;
        final String labelLower;
        final ComponentName component;
        final UserHandle user;
        final String key;
        final int section;
        final boolean system;
        final Bitmap icon;
        BitmapDrawable drawable; // created on the main thread

        App(String label, ComponentName component, UserHandle user, String key, int section, boolean system,
                Bitmap icon) {
            this.label = label;
            this.labelLower = label.toLowerCase(Locale.ROOT);
            this.component = component;
            this.user = user;
            this.key = key;
            this.section = section;
            this.system = system;
            this.icon = icon;
        }
    }

    // Section order on screen.
    static final int SEC_INTERNET = 0, SEC_SOCIAL = 1, SEC_ENTERTAINMENT = 2, SEC_PHOTOS = 3,
            SEC_PRODUCTIVITY = 4, SEC_NEWS = 5, SEC_MAPS = 6, SEC_SHOPPING = 7, SEC_GAMES = 8,
            SEC_OTHER = 9, SEC_SYSTEM = 10;
    static final int SECTION_COUNT = 11;

    static final int[] SECTION_TITLES = {
            R.string.sec_internet, R.string.sec_social, R.string.sec_entertainment, R.string.sec_photos,
            R.string.sec_productivity, R.string.sec_news, R.string.sec_maps, R.string.sec_shopping,
            R.string.sec_games, R.string.sec_other, R.string.sec_system,
    };

    // Package-name hints, checked in this order, for apps that don't declare a category.
    private static final String[][] HINTS = {
            {"" + SEC_INTERNET, "chrome", "browser", "firefox", "opera", "brave", "duckduckgo", "edge"},
            {"" + SEC_SOCIAL, "whatsapp", "telegram", "messenger", "messaging", "mms", "instagram", "facebook",
                    "katana", "orca", "tiktok", "musically", "twitter", "discord", "wechat", "snapchat", "signal",
                    "threads", "reddit", "linkedin", "pinterest", "contacts", "dialer", ".line"},
            {"" + SEC_ENTERTAINMENT, "youtube", "netflix", "spotify", "music", "video", "player", "primevideo",
                    "disney", "hotstar", "viu", "iqiyi", "twitch", "podcast", "radio", "soundcloud", "tv", "astro",
                    "joox", "deezer"},
            {"" + SEC_PHOTOS, "gallery", "camera", "photo", "snapseed", "lightroom", "picsart", "capcut",
                    "canva", "screenrecorder"},
            {"" + SEC_PRODUCTIVITY, "docs", "sheets", "slides", "office", "word", "excel", "powerpoint", "notes",
                    "keep", "calendar", "drive", "android.gm", "gmail", "outlook", "email", "mail", "zoom", "teams",
                    "meet", "notion", "evernote", "todo", "tasks", "dropbox", "onedrive", "wps", "pdf", "translate",
                    "classroom", "slack", "acrobat"},
            {"" + SEC_NEWS, "news", "kindle", "books", "reader", "medium", "flipboard", "magazine"},
            {"" + SEC_MAPS, "maps", "waze", "grab", "uber", "airasia", "booking", "airbnb", "agoda", "transit"},
            {"" + SEC_SHOPPING, "shopee", "lazada", "amazon", "shopping", "zalora", "temu", "shein", "bank",
                    "pay", "wallet", "maybank", "cimb", "tng", "touchngo", "boost", "foodpanda"},
            {"" + SEC_SYSTEM, "settings", "securitycenter", "cleaner", "filemanager", "fileexplorer", "files",
                    "calculator", "clock", "deskclock", "weather", "compass", "soundrecorder", "recorder",
                    "vending", "packageinstaller", "backup", "updater", "scanner", "themes", "thememanager",
                    "miui.home", "contentextension", "screenshot", "health", "phone"},
    };

    private AppRepository() {}

    static List<App> load(Context context, int iconPx) {
        LauncherApps la = context.getSystemService(LauncherApps.class);
        UserManager um = context.getSystemService(UserManager.class);
        List<UserHandle> users = um != null ? um.getUserProfiles() : null;
        List<App> out = new ArrayList<>();
        if (la == null || users == null) return out;
        String self = context.getPackageName();
        for (UserHandle user : users) {
            List<LauncherActivityInfo> list;
            try {
                list = la.getActivityList(null, user);
            } catch (SecurityException e) {
                continue; // a locked or paused work profile
            }
            for (LauncherActivityInfo info : list) {
                ComponentName cn = info.getComponentName();
                if (self.equals(cn.getPackageName())) continue;
                CharSequence l = info.getLabel();
                String label = l == null ? cn.getPackageName() : l.toString().trim();
                if (label.isEmpty()) label = cn.getPackageName();
                ApplicationInfo ai = info.getApplicationInfo();
                boolean system = (ai.flags & ApplicationInfo.FLAG_SYSTEM) != 0;
                String key = cn.flattenToShortString() + "#" + (um != null ? um.getSerialNumberForUser(user) : 0);
                Bitmap icon = render(info, iconPx, context);
                out.add(new App(label, cn, user, key, sectionOf(ai, cn.getPackageName()), system, icon));
            }
        }
        Collator collator = Collator.getInstance();
        collator.setStrength(Collator.PRIMARY);
        out.sort((a, b) -> collator.compare(a.label, b.label));
        return out;
    }

    static int sectionOf(ApplicationInfo ai, String pkg) {
        if ((ai.flags & ApplicationInfo.FLAG_IS_GAME) != 0) return SEC_GAMES;
        switch (ai.category) {
            case ApplicationInfo.CATEGORY_GAME: return SEC_GAMES;
            case ApplicationInfo.CATEGORY_AUDIO:
            case ApplicationInfo.CATEGORY_VIDEO: return SEC_ENTERTAINMENT;
            case ApplicationInfo.CATEGORY_IMAGE: return SEC_PHOTOS;
            case ApplicationInfo.CATEGORY_SOCIAL: return SEC_SOCIAL;
            case ApplicationInfo.CATEGORY_NEWS: return SEC_NEWS;
            case ApplicationInfo.CATEGORY_MAPS: return SEC_MAPS;
            case ApplicationInfo.CATEGORY_PRODUCTIVITY: return SEC_PRODUCTIVITY;
            default: break;
        }
        int hinted = sectionFromPackage(pkg);
        if (hinted >= 0) return hinted;
        boolean system = (ai.flags & ApplicationInfo.FLAG_SYSTEM) != 0
                && (ai.flags & ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) == 0;
        return system ? SEC_SYSTEM : SEC_OTHER;
    }

    /** The section a package name suggests, or -1. Pure function, no Android types. */
    static int sectionFromPackage(String pkg) {
        String p = pkg.toLowerCase(Locale.ROOT);
        for (String[] row : HINTS) {
            for (int i = 1; i < row.length; i++) {
                if (p.contains(row[i])) return Integer.parseInt(row[0]);
            }
        }
        return -1;
    }

    /** Draws the icon once into a bitmap of the final size: cheap to draw while scrolling. */
    private static Bitmap render(LauncherActivityInfo info, int px, Context context) {
        Drawable d;
        try {
            d = info.getBadgedIcon(context.getResources().getDisplayMetrics().densityDpi);
        } catch (RuntimeException e) {
            d = null;
        }
        Bitmap b = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888);
        if (d != null) {
            Canvas c = new Canvas(b);
            d.setBounds(0, 0, px, px);
            d.draw(c);
        }
        return b;
    }
}
