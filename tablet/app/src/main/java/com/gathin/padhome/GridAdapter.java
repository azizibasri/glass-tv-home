package com.gathin.padhome;

import android.content.Context;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AbsListView;
import android.widget.BaseAdapter;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** A ListView adapter that lays apps out as a grid under section headers. Rows are recycled. */
final class GridAdapter extends BaseAdapter {

    interface Listener {
        void onAppClick(View v, AppRepository.App app);
        void onAppLongClick(View v, AppRepository.App app);
    }

    private static final int TYPE_HEADER = 0, TYPE_ROW = 1;

    private static final class Item {
        final int type;
        final String title;
        final List<AppRepository.App> apps;

        Item(String title) {
            this.type = TYPE_HEADER;
            this.title = title;
            this.apps = null;
        }

        Item(List<AppRepository.App> apps) {
            this.type = TYPE_ROW;
            this.title = null;
            this.apps = apps;
        }
    }

    private final Context context;
    private final Listener listener;
    private final int iconPx, cellHeightPx;
    private List<AppRepository.App> apps = new ArrayList<>();
    private final List<Item> items = new ArrayList<>();
    private final List<AppRepository.App> filtered = new ArrayList<>();
    private String query = "";
    private int columns = 6;

    GridAdapter(Context context, Listener listener, int iconPx) {
        this.context = context;
        this.listener = listener;
        this.iconPx = iconPx;
        this.cellHeightPx = iconPx + dp(44);
    }

    void setApps(List<AppRepository.App> apps) {
        this.apps = apps;
        rebuild();
    }

    void setQuery(String q) {
        q = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);
        if (q.equals(query)) return;
        query = q;
        rebuild();
    }

    void setColumns(int c) {
        if (c == columns || c < 1) return;
        columns = c;
        rebuild();
    }

    /** First app shown, for "Go" on the keyboard. */
    AppRepository.App first() {
        for (Item it : items) if (it.type == TYPE_ROW && !it.apps.isEmpty()) return it.apps.get(0);
        return null;
    }

    boolean isEmptyResult() {
        return items.isEmpty();
    }

    private void rebuild() {
        items.clear();
        if (!query.isEmpty()) {
            filtered.clear();
            // Names that start with the query come first, then any that contain it.
            for (AppRepository.App a : apps) if (a.labelLower.startsWith(query)) filtered.add(a);
            for (AppRepository.App a : apps) {
                if (!a.labelLower.startsWith(query) && a.labelLower.contains(query)) filtered.add(a);
            }
            if (!filtered.isEmpty()) {
                items.add(new Item(context.getString(R.string.sec_results)));
                addRows(filtered);
            }
        } else {
            List<List<AppRepository.App>> bySection = new ArrayList<>();
            for (int i = 0; i < AppRepository.SECTION_COUNT; i++) bySection.add(new ArrayList<>());
            for (AppRepository.App a : apps) bySection.get(a.section).add(a);
            for (int i = 0; i < AppRepository.SECTION_COUNT; i++) {
                List<AppRepository.App> list = bySection.get(i);
                if (list.isEmpty()) continue;
                items.add(new Item(context.getString(AppRepository.SECTION_TITLES[i])));
                addRows(list);
            }
        }
        notifyDataSetChanged();
    }

    private void addRows(List<AppRepository.App> list) {
        for (int i = 0; i < list.size(); i += columns) {
            items.add(new Item(new ArrayList<>(list.subList(i, Math.min(list.size(), i + columns)))));
        }
    }

    @Override public int getCount() { return items.size(); }
    @Override public Object getItem(int position) { return items.get(position); }
    @Override public long getItemId(int position) { return position; }
    @Override public int getViewTypeCount() { return 2; }
    @Override public int getItemViewType(int position) { return items.get(position).type; }
    @Override public boolean areAllItemsEnabled() { return false; }
    @Override public boolean isEnabled(int position) { return false; }

    @Override
    public View getView(int position, View convertView, ViewGroup parent) {
        Item item = items.get(position);
        if (item.type == TYPE_HEADER) {
            TextView tv = convertView instanceof TextView ? (TextView) convertView : header();
            tv.setText(item.title.toUpperCase(Locale.getDefault()));
            return tv;
        }
        LinearLayout row = convertView instanceof LinearLayout ? (LinearLayout) convertView : null;
        if (row == null || row.getChildCount() != columns) row = row();
        for (int i = 0; i < columns; i++) {
            TextView cell = (TextView) row.getChildAt(i);
            if (i < item.apps.size()) bind(cell, item.apps.get(i));
            else {
                cell.setVisibility(View.INVISIBLE);
                cell.setTag(null);
            }
        }
        return row;
    }

    private void bind(TextView cell, AppRepository.App app) {
        cell.setVisibility(View.VISIBLE);
        cell.setTag(app);
        cell.setText(app.label);
        cell.setContentDescription(app.label);
        if (app.drawable != null) {
            app.drawable.setBounds(0, 0, iconPx, iconPx);
            cell.setCompoundDrawables(null, app.drawable, null, null);
        }
    }

    private TextView header() {
        TextView tv = new TextView(context);
        tv.setLayoutParams(new AbsListView.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT));
        tv.setPadding(dp(12), dp(22), dp(12), dp(8));
        tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        tv.setLetterSpacing(0.08f);
        tv.setTypeface(android.graphics.Typeface.create("sans-serif-medium", android.graphics.Typeface.NORMAL));
        tv.setTextColor(context.getColor(R.color.text_dim));
        return tv;
    }

    private LinearLayout row() {
        LinearLayout row = new LinearLayout(context);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setLayoutParams(new AbsListView.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, cellHeightPx));
        for (int i = 0; i < columns; i++) {
            TextView cell = new TextView(context);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, cellHeightPx, 1f);
            cell.setLayoutParams(lp);
            cell.setGravity(Gravity.CENTER_HORIZONTAL | Gravity.TOP);
            cell.setPadding(dp(4), dp(8), dp(4), 0);
            cell.setCompoundDrawablePadding(dp(8));
            cell.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
            cell.setTextColor(context.getColor(R.color.text));
            cell.setShadowLayer(dp(3), 0, dp(1), context.getColor(R.color.shadow));
            cell.setSingleLine(true);
            cell.setEllipsize(TextUtils.TruncateAt.END);
            cell.setBackground(null);
            cell.setOnClickListener(v -> {
                Object tag = v.getTag();
                if (tag instanceof AppRepository.App) listener.onAppClick(v, (AppRepository.App) tag);
            });
            cell.setOnLongClickListener(v -> {
                Object tag = v.getTag();
                if (!(tag instanceof AppRepository.App)) return false;
                listener.onAppLongClick(v, (AppRepository.App) tag);
                return true;
            });
            cell.setOnTouchListener(Press.INSTANCE);
            row.addView(cell);
        }
        return row;
    }

    private int dp(int v) {
        return Math.round(v * context.getResources().getDisplayMetrics().density);
    }
}
