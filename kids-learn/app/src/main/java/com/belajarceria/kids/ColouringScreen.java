package com.belajarceria.kids;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.util.ArrayList;

/**
 * Colouring one page: the picture on the left, twelve crayons on the right. Pick a crayon, tap a part, and the whole
 * part fills. The colours are kept, so the picture is still there next time; Semula starts again.
 */
final class ColouringScreen extends Screen {
    static final int[] PALETTE = {0xFFFFF7E8, 0xFFEAF6FF, 0xFFFFC7A1, 0xFFA8E0FF, 0xFFFFE89A, 0xFFC9F2C7};
    private static final int ACCENT = 0xFFFF7A00;

    private final int number;
    private final ColouringView view;
    private final ArrayList<View> dots = new ArrayList<>();
    private final TextView label;
    private boolean wasDone;

    ColouringScreen(MainActivity a, int number) {
        super(a);
        this.number = number;
        ColouringBook.Page page = ColouringBook.pages()[number];
        view = new ColouringView(a, page, load(a, number, page.parts.length), true);
        view.setContentDescription("picture");
        wasDone = view.allColoured();

        LinearLayout col = new LinearLayout(a);
        col.setOrientation(LinearLayout.VERTICAL);
        Ui.noClip(col);
        LinearLayout bar = header(page.emoji + "  " + page.title, ACCENT);
        label = Ui.text(a, "Pilih warna, kemudian sentuh gambar!", 16, Ui.MUTED, Ui.BOLD);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
        lp.leftMargin = Ui.dp(14);
        bar.addView(label, lp);
        TextView again = ZhKit.button(a, "🔄  Semula", new int[]{0xFF8E8E93, 0xFFB0B0B8}, this::startAgain);
        again.setContentDescription("again");
        bar.addView(again, new LinearLayout.LayoutParams(Ui.dp(140), Ui.dp(48)));
        col.addView(bar, new LinearLayout.LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT));

        LinearLayout body = new LinearLayout(a);
        body.setPadding(Ui.dp(20), Ui.dp(8), Ui.dp(20), Ui.dp(14));
        Ui.noClip(body);
        FrameLayout paper = new FrameLayout(a);
        paper.setBackground(Ui.round(Ui.WHITE, Ui.dp(28)));
        Ui.lift(paper, 10, ACCENT);
        paper.addView(view, new FrameLayout.LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));
        body.addView(paper, new LinearLayout.LayoutParams(0, LayoutParams.MATCH_PARENT, 1f));

        // twelve crayons, three to a row, and the sponge
        LinearLayout crayons = new LinearLayout(a);
        crayons.setOrientation(LinearLayout.VERTICAL);
        crayons.setGravity(Gravity.CENTER);
        crayons.setPadding(Ui.dp(10), Ui.dp(10), Ui.dp(10), Ui.dp(10));
        crayons.setBackground(Ui.round(Ui.GLASS, Ui.dp(28)));
        Ui.lift(crayons, 6, ACCENT);
        Ui.noClip(crayons);
        int d = Ui.dp(44), gap = Ui.dp(6);
        LinearLayout row = null;
        for (int i = 0; i <= ColouringBook.COLOURS.length; i++) {
            if (i % 3 == 0) {
                row = new LinearLayout(a);
                row.setGravity(Gravity.CENTER);
                Ui.noClip(row);
                crayons.addView(row, new LinearLayout.LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT));
            }
            View dot = i < ColouringBook.COLOURS.length ? crayonDot(i) : sponge();
            LinearLayout.LayoutParams dp = new LinearLayout.LayoutParams(d, d);
            dp.setMargins(gap, gap, gap, gap);
            row.addView(dot, dp);
            dots.add(dot);
        }
        LinearLayout.LayoutParams cp = new LinearLayout.LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.MATCH_PARENT);
        cp.leftMargin = Ui.dp(16);
        body.addView(crayons, cp);
        col.addView(body, new LinearLayout.LayoutParams(LayoutParams.MATCH_PARENT, 0, 1f));
        addView(col, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));

        view.listener = (part, colour) -> {
            ColouringBook.Part p = page.parts[part];
            Sfx.pop();
            int ci = indexOf(colour);
            String name = ci >= 0 ? ColouringBook.COLOUR_NAMES[ci] : "putih";
            label.setText("🎨  " + p.malay + " · " + p.english);
            label.setTextColor(colour == ColouringView.WHITE ? Ui.MUTED : darker(colour));
            Ui.jelly(label, 1f);
            if (act.voice.hasMalay()) act.voice.sayMalay(p.malay + " " + name);
            else act.voice.say(p.english);
            MainActivity.log("colour fill " + p.english + " " + name);
            save();
            boolean done = view.allColoured();
            if (done && !wasDone) {
                MainActivity.log("colour done " + page.title);
                act.reward(view, null);
                postDelayed(() -> act.celebrate(null), 500);
            }
            wasDone = done;
        };
        pick(0);
        // for automated tests: where each part and button is on screen
        view.post(() -> postDelayed(this::logParts, 1200));
        act.logViewsSoon();
    }

    private View crayonDot(int i) {
        TextView t = new TextView(getContext());
        int c = ColouringBook.COLOURS[i];
        t.setBackground(Ui.oval(new int[]{Content.mix(c, Ui.WHITE, 0.25f), c}));
        Ui.lift(t, 5, c);
        t.setContentDescription("crayon:" + i);
        Ui.press(t, () -> pick(i));
        return t;
    }

    private View sponge() {
        TextView t = Ui.text(getContext(), "🧽", 22, Ui.INK, null);
        t.setGravity(Gravity.CENTER);
        GradientDrawable g = Ui.oval(new int[]{Ui.WHITE, 0xFFF1F1F6});
        g.setStroke(Ui.dp(2), 0xFFD0D0D8);
        t.setBackground(g);
        Ui.lift(t, 5, 0xFF8E8E93);
        t.setContentDescription("sponge");
        Ui.press(t, () -> pick(ColouringBook.COLOURS.length));
        return t;
    }

    /** Chooses crayon i (the last is the sponge, which paints white again). */
    private void pick(int i) {
        boolean spongeOn = i >= ColouringBook.COLOURS.length;
        view.crayon = spongeOn ? ColouringView.WHITE : ColouringBook.COLOURS[i];
        for (int k = 0; k < dots.size(); k++) {
            View d = dots.get(k);
            boolean on = k == i;
            Spring.scale(d, on ? 1.22f : 1f, 500f, 0.5f);
            d.setForeground(on ? ring(spongeOn ? 0xFF8E8E93 : ColouringBook.COLOURS[i]) : null);
        }
        if (!spongeOn) MainActivity.log("colour crayon " + ColouringBook.COLOUR_NAMES[i]);
    }

    /** The chosen crayon wears a dark ring, so it stands out on the light panel. */
    private static GradientDrawable ring(int colour) {
        GradientDrawable g = new GradientDrawable();
        g.setShape(GradientDrawable.OVAL);
        g.setStroke(Ui.dp(3), 0xFF2B2D42);
        g.setColor(0x00000000);
        return g;
    }

    private void startAgain() {
        view.clearAll();
        wasDone = false;
        save();
        label.setText("Pilih warna, kemudian sentuh gambar!");
        label.setTextColor(Ui.MUTED);
        MainActivity.log("colour again");
    }

    private void logParts() {
        int[] at = new int[2];
        view.getLocationOnScreen(at);
        for (int i = 0; i < view.page.parts.length; i++) {
            float[] c = view.centreOf(i);
            MainActivity.log("colour part " + i + " " + (int) (at[0] + c[0]) + " " + (int) (at[1] + c[1]));
        }
    }

    private static int indexOf(int colour) {
        for (int i = 0; i < ColouringBook.COLOURS.length; i++) if (ColouringBook.COLOURS[i] == colour) return i;
        return -1;
    }

    private static int darker(int c) {
        return Content.mix(c, 0xFF000000, 0.25f);
    }

    // ---------------------------------------------------------------- kept between visits

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("ceria", Context.MODE_PRIVATE);
    }

    static int[] load(Context c, int number, int parts) {
        int[] out = new int[parts];
        java.util.Arrays.fill(out, ColouringView.WHITE);
        String s = prefs(c).getString("colour_" + number, "");
        String[] bits = s.isEmpty() ? new String[0] : s.split(",");
        for (int i = 0; i < Math.min(parts, bits.length); i++) {
            try {
                out[i] = (int) Long.parseLong(bits[i].trim());
            } catch (NumberFormatException ignored) {
                // a damaged entry stays white
            }
        }
        return out;
    }

    private void save() {
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < view.colours.length; i++) {
            if (i > 0) b.append(',');
            b.append(view.colours[i]);
        }
        prefs(getContext()).edit().putString("colour_" + number, b.toString()).apply();
    }

    @Override
    boolean holdToGoBack() {
        return true;
    }

    @Override
    int[] palette() {
        return PALETTE;
    }

    @Override
    void onShown() {
        act.voice.sayMalay("Jom mewarna!");
    }
}
