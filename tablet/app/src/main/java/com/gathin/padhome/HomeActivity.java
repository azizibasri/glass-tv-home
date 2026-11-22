package com.gathin.padhome;

import android.app.Activity;
import android.app.ActivityOptions;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.LauncherApps;
import android.graphics.Rect;
import android.graphics.drawable.BitmapDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.UserHandle;
import android.os.UserManager;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.GestureDetector;
import android.view.HapticFeedbackConstants;
import android.view.Menu;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.animation.DecelerateInterpolator;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.PopupMenu;
import android.widget.TextView;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * The Home screen: a clock and a floating Dock over the system wallpaper, and an "All apps" sheet that
 * arranges every app by category. Swipe up (or tap the grid icon in the Dock) to open it.
 */
public class HomeActivity extends Activity implements GridAdapter.Listener {

    private static final long ANIM_MS = 220;
    private static final int DOCK_MAX = 10, DESKTOP_MAX = 16, DESKTOP_COLS = 8;

    // First run: the Dock and the desktop get the first of these that are installed.
    private static final String[] DOCK_DEFAULTS = {
            "com.android.chrome", "com.google.android.gm", "com.whatsapp", "com.google.android.youtube",
            "com.miui.gallery", "com.google.android.apps.photos", "com.android.camera", "com.miui.notes",
            "com.spotify.music", "com.netflix.mediaclient", "com.android.vending", "com.android.settings",
    };
    private static final String[] DESKTOP_DEFAULTS = {
            "com.android.vending", "com.android.settings", "com.miui.notes", "com.google.android.calendar",
            "com.xiaomi.calendar", "com.android.calendar", "com.google.android.apps.maps",
            "com.google.android.apps.docs", "com.mi.android.globalFileexplorer",
            "com.google.android.apps.nbu.files", "com.spotify.music", "com.netflix.mediaclient",
            "com.miui.calculator", "com.android.deskclock", "com.miui.weather2", "com.miui.securitycenter",
    };
    private static final DecelerateInterpolator EASE = new DecelerateInterpolator(2f);

    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Runnable reloadNow = this::reload;

    private LauncherApps launcherApps;
    private UserManager userManager;
    private PinStore dock, pinned;
    private GridAdapter adapter;

    private View desktop, sheet, emptyText;
    private LinearLayout dockRow, desktopApps;
    private ListView grid;
    private EditText search;

    private List<AppRepository.App> apps = new ArrayList<>();
    private final Map<String, AppRepository.App> byKey = new HashMap<>();
    private int iconPx, dockIconPx, loadGeneration;
    private boolean sheetOpen;

    private final LauncherApps.Callback appsChanged = new LauncherApps.Callback() {
        @Override public void onPackageRemoved(String pkg, UserHandle user) {
            long serial = userManager.getSerialNumberForUser(user);
            dock.removePackage(pkg, serial);
            pinned.removePackage(pkg, serial);
            scheduleReload();
        }
        @Override public void onPackageAdded(String pkg, UserHandle user) { scheduleReload(); }
        @Override public void onPackageChanged(String pkg, UserHandle user) { scheduleReload(); }
        @Override public void onPackagesAvailable(String[] pkgs, UserHandle user, boolean replacing) {
            scheduleReload();
        }
        @Override public void onPackagesUnavailable(String[] pkgs, UserHandle user, boolean replacing) {
            scheduleReload();
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_home);
        goEdgeToEdge();

        launcherApps = getSystemService(LauncherApps.class);
        userManager = getSystemService(UserManager.class);
        dock = new PinStore(this, "dock", DOCK_MAX);
        pinned = new PinStore(this, "desktop", DESKTOP_MAX);
        iconPx = dp(60);
        dockIconPx = dp(56);

        desktop = findViewById(R.id.desktop);
        sheet = findViewById(R.id.sheet);
        dockRow = findViewById(R.id.dock);
        desktopApps = findViewById(R.id.desktop_apps);
        desktopApps.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
            if (r - l != or - ol) main.post(this::renderDesktopApps);
        });
        grid = findViewById(R.id.grid);
        search = findViewById(R.id.search);
        emptyText = findViewById(R.id.empty);

        adapter = new GridAdapter(this, this, iconPx);
        grid.setAdapter(adapter);
        grid.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
            int width = (r - l) - grid.getPaddingLeft() - grid.getPaddingRight();
            int cols = Math.max(4, Math.min(10, width / dp(116)));
            if (width > 0) main.post(() -> adapter.setColumns(cols));
        });

        setUpInsets();
        setUpGestures();
        setUpSearch();
        renderDock(); // shows the "All apps" button right away
        launcherApps.registerCallback(appsChanged, main);
        reload();
    }

    @Override
    protected void onDestroy() {
        launcherApps.unregisterCallback(appsChanged);
        worker.shutdownNow();
        super.onDestroy();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        // Home pressed while already home: close the sheet.
        if (Intent.ACTION_MAIN.equals(intent.getAction())) closeSheet(true);
    }

    @Override
    protected void onStop() {
        super.onStop();
        closeSheet(false); // come back to a clean desktop
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (sheetOpen) closeSheet(true);
        // A Home screen has nowhere to go back to.
    }

    // ---------------------------------------------------------------- loading

    private void scheduleReload() {
        main.removeCallbacks(reloadNow);
        main.postDelayed(reloadNow, 400);
    }

    private void reload() {
        final int gen = ++loadGeneration;
        final int px = iconPx;
        worker.execute(() -> {
            List<AppRepository.App> list = AppRepository.load(getApplicationContext(), px);
            main.post(() -> {
                if (gen != loadGeneration || isDestroyed()) return;
                apply(list);
            });
        });
    }

    private void apply(List<AppRepository.App> list) {
        apps = list;
        byKey.clear();
        for (AppRepository.App a : list) {
            a.drawable = new BitmapDrawable(getResources(), a.icon);
            byKey.put(a.key, a);
        }
        dock.seedIfNeeded(list, DOCK_DEFAULTS, 7, 4, java.util.Collections.emptyList());
        pinned.seedIfNeeded(list, DESKTOP_DEFAULTS, 8, 0, dock.keys());
        renderDock();
        renderDesktopApps();
        adapter.setApps(list);
        updateEmpty();
    }

    // ---------------------------------------------------------------- dock

    private void renderDock() {
        dockRow.removeAllViews();
        int added = 0;
        for (String key : dock.keys()) {
            AppRepository.App app = byKey.get(key);
            if (app == null) continue;
            ImageView iv = dockIcon();
            iv.setImageBitmap(app.icon);
            iv.setContentDescription(app.label);
            iv.setTag(app);
            iv.setOnClickListener(v -> launch(v, app));
            iv.setOnLongClickListener(v -> {
                showAppMenu(v, app, dock);
                return true;
            });
            dockRow.addView(iv);
            added++;
        }
        if (added > 0) {
            View divider = new View(this);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(2), dp(40));
            lp.setMargins(dp(8), 0, dp(8), 0);
            divider.setLayoutParams(lp);
            divider.setBackgroundResource(R.drawable.dock_divider);
            dockRow.addView(divider);
        }
        ImageView all = dockIcon();
        all.setImageResource(R.drawable.ic_all_apps);
        all.setContentDescription(getString(R.string.all_apps));
        all.setOnClickListener(v -> openSheet());
        dockRow.addView(all);
    }

    // ---------------------------------------------------------------- desktop apps

    /** Pinned apps on the desktop, in rows of up to eight, centred just above the Dock. */
    private void renderDesktopApps() {
        desktopApps.removeAllViews();
        int width = desktopApps.getWidth() > 0 ? desktopApps.getWidth()
                : getResources().getDisplayMetrics().widthPixels;
        int cellW = dp(96);
        int cols = Math.max(3, Math.min(DESKTOP_COLS, (width - dp(64)) / cellW));
        LinearLayout row = null;
        int inRow = 0;
        for (String key : pinned.keys()) {
            AppRepository.App app = byKey.get(key);
            if (app == null || app.drawable == null) continue;
            if (row == null || inRow == cols) {
                row = new LinearLayout(this);
                row.setOrientation(LinearLayout.HORIZONTAL);
                row.setGravity(android.view.Gravity.CENTER_HORIZONTAL);
                desktopApps.addView(row, new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
                inRow = 0;
            }
            TextView cell = new TextView(this);
            cell.setLayoutParams(new LinearLayout.LayoutParams(cellW, dp(100)));
            cell.setGravity(android.view.Gravity.CENTER_HORIZONTAL | android.view.Gravity.TOP);
            cell.setPadding(dp(4), dp(6), dp(4), 0);
            cell.setCompoundDrawablePadding(dp(7));
            BitmapDrawable d = new BitmapDrawable(getResources(), app.icon);
            d.setBounds(0, 0, dockIconPx, dockIconPx);
            cell.setCompoundDrawables(null, d, null, null);
            cell.setText(app.label);
            cell.setContentDescription(app.label);
            cell.setTextSize(android.util.TypedValue.COMPLEX_UNIT_SP, 12.5f);
            cell.setTextColor(getColor(R.color.text));
            cell.setShadowLayer(dp(4), 0, dp(1), getColor(R.color.shadow));
            cell.setSingleLine(true);
            cell.setEllipsize(android.text.TextUtils.TruncateAt.END);
            cell.setOnTouchListener(Press.INSTANCE);
            cell.setOnClickListener(v -> launch(v, app));
            cell.setOnLongClickListener(v -> {
                showAppMenu(v, app, pinned);
                return true;
            });
            row.addView(cell);
            inRow++;
        }
    }

    private ImageView dockIcon() {
        ImageView iv = new ImageView(this);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dockIconPx, dockIconPx);
        lp.setMargins(dp(5), 0, dp(5), 0);
        iv.setLayoutParams(lp);
        iv.setScaleType(ImageView.ScaleType.FIT_CENTER);
        iv.setOnTouchListener(Press.INSTANCE);
        return iv;
    }

    // ---------------------------------------------------------------- the All apps sheet

    private void openSheet() {
        if (sheetOpen) return;
        sheetOpen = true;
        grid.setSelection(0);
        sheet.setVisibility(View.VISIBLE);
        sheet.setAlpha(0f);
        sheet.setScaleX(1.04f);
        sheet.setScaleY(1.04f);
        sheet.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(ANIM_MS).setInterpolator(EASE)
                .withLayer().start();
        desktop.animate().alpha(0f).scaleX(0.96f).scaleY(0.96f).setDuration(ANIM_MS).setInterpolator(EASE)
                .withLayer().start();
    }

    private void closeSheet(boolean animate) {
        if (!sheetOpen) return;
        sheetOpen = false;
        hideKeyboard();
        if (search.length() > 0) search.setText("");
        search.clearFocus();
        if (!animate) {
            sheet.animate().cancel();
            desktop.animate().cancel();
            sheet.setVisibility(View.GONE);
            desktop.setAlpha(1f);
            desktop.setScaleX(1f);
            desktop.setScaleY(1f);
            return;
        }
        sheet.animate().alpha(0f).scaleX(1.04f).scaleY(1.04f).setDuration(ANIM_MS - 40).setInterpolator(EASE)
                .withLayer().withEndAction(() -> {
                    if (!sheetOpen) sheet.setVisibility(View.GONE);
                }).start();
        desktop.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(ANIM_MS).setInterpolator(EASE)
                .withLayer().start();
    }

    private void setUpSearch() {
        search.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
            @Override public void onTextChanged(CharSequence s, int a, int b, int c) {}
            @Override public void afterTextChanged(Editable s) {
                adapter.setQuery(s.toString());
                grid.setSelection(0);
                updateEmpty();
            }
        });
        search.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_GO || actionId == EditorInfo.IME_ACTION_DONE) {
                AppRepository.App first = adapter.first();
                if (first != null) launch(v, first);
                return true;
            }
            return false;
        });
    }

    private void updateEmpty() {
        emptyText.setVisibility(search.length() > 0 && adapter.isEmptyResult() ? View.VISIBLE : View.GONE);
    }

    private void hideKeyboard() {
        InputMethodManager imm = getSystemService(InputMethodManager.class);
        if (imm != null) imm.hideSoftInputFromWindow(search.getWindowToken(), 0);
    }

    // ---------------------------------------------------------------- gestures

    @SuppressWarnings("ClickableViewAccessibility")
    private void setUpGestures() {
        GestureDetector desktopGestures = new GestureDetector(this, new GestureDetector.SimpleOnGestureListener() {
            @Override public boolean onDown(MotionEvent e) { return true; }

            @Override public boolean onFling(MotionEvent e1, MotionEvent e2, float vx, float vy) {
                if (e1 != null && e2.getY() - e1.getY() < -dp(60) && Math.abs(vy) > Math.abs(vx)) {
                    openSheet();
                    return true;
                }
                return false;
            }

            @Override public void onLongPress(MotionEvent e) {
                desktop.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS);
                showDesktopMenu(e);
            }
        });
        desktop.setOnTouchListener((v, e) -> desktopGestures.onTouchEvent(e));

        // In the sheet: swipe down while at the top closes it; the list still scrolls normally.
        GestureDetector sheetGestures = new GestureDetector(this, new GestureDetector.SimpleOnGestureListener() {
            @Override public boolean onFling(MotionEvent e1, MotionEvent e2, float vx, float vy) {
                if (e1 != null && e2.getY() - e1.getY() > dp(80) && vy > Math.abs(vx)
                        && !grid.canScrollVertically(-1)) {
                    closeSheet(true);
                    return true;
                }
                return false;
            }

            @Override public boolean onSingleTapUp(MotionEvent e) {
                return false;
            }
        });
        grid.setOnTouchListener((v, e) -> {
            sheetGestures.onTouchEvent(e);
            return false;
        });
        // A tap on empty space around the search field closes the sheet too.
        sheet.setOnClickListener(v -> closeSheet(true));
    }

    private void showDesktopMenu(MotionEvent e) {
        // Anchor the menu where the finger is.
        View anchor = new View(this);
        ViewGroup root = findViewById(R.id.root);
        anchor.setLayoutParams(new ViewGroup.LayoutParams(1, 1));
        anchor.setX(e.getX());
        anchor.setY(e.getY());
        root.addView(anchor);
        PopupMenu menu = new PopupMenu(this, anchor);
        Menu m = menu.getMenu();
        m.add(0, 1, 0, R.string.change_wallpaper);
        m.add(0, 2, 1, R.string.home_settings);
        menu.setOnMenuItemClickListener(item -> {
            if (item.getItemId() == 1) {
                try {
                    startActivity(Intent.createChooser(new Intent(Intent.ACTION_SET_WALLPAPER),
                            getString(R.string.change_wallpaper)));
                } catch (ActivityNotFoundException ex) {
                    toast(R.string.cannot_open);
                }
            } else {
                SetHomeActivity.openHomeSettings(this);
            }
            return true;
        });
        menu.setOnDismissListener(pm -> root.removeView(anchor));
        menu.show();
    }

    // ---------------------------------------------------------------- apps

    @Override
    public void onAppClick(View v, AppRepository.App app) {
        launch(v, app);
    }

    @Override
    public void onAppLongClick(View v, AppRepository.App app) {
        showAppMenu(v, app, null);
    }

    private void launch(View from, AppRepository.App app) {
        Rect bounds = new Rect();
        from.getGlobalVisibleRect(bounds);
        Bundle opts = ActivityOptions.makeClipRevealAnimation(from, 0, 0, from.getWidth(), from.getHeight())
                .toBundle();
        try {
            launcherApps.startMainActivity(app.component, app.user, bounds, opts);
        } catch (RuntimeException e) { // ActivityNotFound, Security, or a removed app
            toast(R.string.cannot_open);
            scheduleReload();
        }
    }

    /** The hold menu. {@code from} is the Dock or desktop the app was held in, or null in All apps. */
    private void showAppMenu(View anchor, AppRepository.App app, PinStore from) {
        anchor.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS);
        PopupMenu menu = new PopupMenu(this, anchor);
        Menu m = menu.getMenu();
        boolean docked = dock.contains(app.key);
        boolean onDesktop = pinned.contains(app.key);
        m.add(0, 1, 0, docked ? R.string.remove_from_dock : R.string.keep_in_dock);
        m.add(0, 6, 1, onDesktop ? R.string.remove_from_desktop : R.string.add_to_desktop);
        if (from != null) {
            int i = from.keys().indexOf(app.key);
            if (i > 0) m.add(0, 2, 2, R.string.move_left);
            if (i >= 0 && i < from.keys().size() - 1) m.add(0, 3, 3, R.string.move_right);
        }
        m.add(0, 4, 4, R.string.app_info);
        if (!app.system) m.add(0, 5, 5, R.string.uninstall);
        menu.setOnMenuItemClickListener(item -> {
            switch (item.getItemId()) {
                case 1:
                    if (docked) dock.remove(app.key);
                    else if (!dock.add(app.key)) toast(R.string.dock_full);
                    renderDock();
                    break;
                case 6:
                    if (onDesktop) pinned.remove(app.key);
                    else if (!pinned.add(app.key)) toast(R.string.desktop_full);
                    renderDesktopApps();
                    break;
                case 2: from.move(app.key, -1); renderDock(); renderDesktopApps(); break;
                case 3: from.move(app.key, 1); renderDock(); renderDesktopApps(); break;
                case 4:
                    try {
                        launcherApps.startAppDetailsActivity(app.component, app.user, null, null);
                    } catch (RuntimeException e) {
                        toast(R.string.cannot_open);
                    }
                    break;
                case 5:
                    try {
                        startActivity(new Intent(Intent.ACTION_DELETE,
                                Uri.fromParts("package", app.component.getPackageName(), null))
                                .putExtra(Intent.EXTRA_USER, app.user));
                    } catch (RuntimeException e) {
                        toast(R.string.cannot_open);
                    }
                    break;
                default: return false;
            }
            return true;
        });
        menu.show();
    }

    // ---------------------------------------------------------------- window

    @SuppressWarnings("deprecation")
    private void goEdgeToEdge() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @SuppressWarnings("deprecation")
    private void setUpInsets() {
        View root = findViewById(R.id.root);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int top, bottom, left, right;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout());
                top = i.top; bottom = i.bottom; left = i.left; right = i.right;
            } else {
                top = insets.getSystemWindowInsetTop();
                bottom = insets.getSystemWindowInsetBottom();
                left = insets.getSystemWindowInsetLeft();
                right = insets.getSystemWindowInsetRight();
            }
            desktop.setPadding(left, top, right, bottom);
            sheet.setPadding(left, top, right, 0);
            grid.setPadding(grid.getPaddingLeft(), 0, grid.getPaddingRight(), bottom + dp(24));
            return insets;
        });
    }

    private void toast(int res) {
        Toast.makeText(this, res, Toast.LENGTH_SHORT).show();
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
