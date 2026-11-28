package com.belajarceria.kids;

import android.view.Gravity;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.util.ArrayList;

/** The colouring book's cover: six pictures to choose from, each shown with the colours the child gave it. */
final class ColouringPickScreen extends Screen {
    private final LinearLayout row;
    private final ArrayList<View> cards = new ArrayList<>();
    private boolean entered;

    ColouringPickScreen(MainActivity a) {
        super(a);
        LinearLayout col = new LinearLayout(a);
        col.setOrientation(LinearLayout.VERTICAL);
        Ui.noClip(col);
        col.addView(header("🎨  Buku Mewarna", 0xFFFF7A00),
                new LinearLayout.LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT));
        TextView hint = Ui.text(a, "Dinosaur dan robot gergasi: pilih satu gambar untuk diwarnakan!", 16, Ui.MUTED, Ui.BOLD);
        col.addView(hint, new LinearLayout.LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT));
        HorizontalScrollView sv = new HorizontalScrollView(a);
        sv.setFillViewport(true);
        sv.setHorizontalScrollBarEnabled(false);
        Ui.noClip(sv);
        row = new LinearLayout(a);
        row.setGravity(Gravity.CENTER);
        row.setPadding(Ui.dp(20), Ui.dp(12), Ui.dp(20), Ui.dp(18));
        Ui.noClip(row);
        sv.addView(row, new FrameLayout.LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT, Gravity.CENTER_VERTICAL));
        col.addView(sv, new LinearLayout.LayoutParams(LayoutParams.MATCH_PARENT, 0, 1f));
        addView(col, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));
        build();
    }

    private void build() {
        row.removeAllViews();
        cards.clear();
        int h = (int) Math.min(Math.max(Ui.shortSide(getContext()) * 0.5f, Ui.dp(160)), Ui.dp(270));
        int w = (int) (h * 1.1f);
        ColouringBook.Page[] pages = ColouringBook.pages();
        for (int i = 0; i < pages.length; i++) {
            final int n = i;
            LinearLayout card = new LinearLayout(getContext());
            card.setOrientation(LinearLayout.VERTICAL);
            card.setPadding(Ui.dp(8), Ui.dp(8), Ui.dp(8), Ui.dp(10));
            card.setBackground(Ui.round(Ui.WHITE, w * 0.12f));
            Ui.lift(card, 10, 0xFFFF7A00);
            card.setContentDescription("colour page " + i);
            ColouringView preview = new ColouringView(getContext(), pages[i],
                    ColouringScreen.load(getContext(), i, pages[i].parts.length), false);
            card.addView(preview, new LinearLayout.LayoutParams(LayoutParams.MATCH_PARENT, 0, 1f));
            TextView t = Ui.fit(getContext(), pages[i].emoji + " " + pages[i].title, 18, Ui.INK, Ui.BLACK);
            t.setMaxLines(1);
            card.addView(t, new LinearLayout.LayoutParams(LayoutParams.MATCH_PARENT, Ui.dp(28)));
            Ui.press(card, () -> act.push(new ColouringScreen(act, n)));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(w, h);
            lp.leftMargin = lp.rightMargin = Ui.dp(9);
            row.addView(card, lp);
            cards.add(card);
        }
        act.logViewsSoon();
    }

    @Override
    int[] palette() {
        return ColouringScreen.PALETTE;
    }

    @Override
    void onShown() {
        if (!entered) {
            entered = true;
            Ui.enter(cards, 70);
        } else {
            build(); // show the new colours
        }
    }
}
