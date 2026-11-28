package com.belajarceria.kids;

import android.animation.ValueAnimator;
import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Region;
import android.view.MotionEvent;
import android.view.View;
import android.view.animation.DecelerateInterpolator;

import java.util.Arrays;

/**
 * One colouring page. A tap on a part (head, body, eyes, legs...) fills all of it with the chosen crayon: the colour
 * spreads out from the finger like a ripple, inside the part's outline. Small fingers can't go over the lines.
 */
final class ColouringView extends View {
    interface Listener {
        void filled(int part, int colour);
    }

    static final int WHITE = 0xFFFFFFFF;
    private static final int INK = 0xFF2B2D42;
    private static final int GRID = 4; // hit-testing at 4x the page's 200 x 150 units

    final ColouringBook.Page page;
    final int[] colours;
    private final Region[] regions;
    private final boolean interactive;
    private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG), line = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Matrix toPage = new Matrix();
    private float scale = 1f, dx, dy;
    Listener listener;
    /** The crayon to fill with. */
    int crayon = ColouringBook.COLOURS[0];

    // the ripple on the part being filled
    private int animPart = -1, animFrom;
    private float animX, animY, animT;
    private ValueAnimator anim;
    private float downX, downY;

    ColouringView(Context c, ColouringBook.Page page, int[] colours, boolean interactive) {
        super(c);
        this.page = page;
        this.colours = colours;
        this.interactive = interactive;
        fill.setStyle(Paint.Style.FILL);
        line.setStyle(Paint.Style.STROKE);
        line.setStrokeJoin(Paint.Join.ROUND);
        line.setStrokeCap(Paint.Cap.ROUND);
        line.setColor(INK);
        regions = new Region[page.parts.length];
        if (interactive) {
            Matrix up = new Matrix();
            up.setScale(GRID, GRID);
            Region clip = new Region(0, 0, (int) ColouringBook.W * GRID, (int) ColouringBook.H * GRID);
            for (int i = 0; i < regions.length; i++) {
                Path p = new Path(page.parts[i].path);
                p.transform(up);
                regions[i] = new Region();
                regions[i].setPath(p, clip);
            }
        }
    }

    /** All white again. */
    void clearAll() {
        Arrays.fill(colours, WHITE);
        animPart = -1;
        invalidate();
    }

    boolean allColoured() {
        for (int c : colours) if (c == WHITE) return false;
        return true;
    }

    @Override
    protected void onSizeChanged(int w, int h, int ow, int oh) {
        scale = Math.min(w / ColouringBook.W, h / ColouringBook.H) * (interactive ? 0.94f : 0.9f);
        dx = (w - ColouringBook.W * scale) / 2f;
        dy = (h - ColouringBook.H * scale) / 2f;
        Matrix m = new Matrix();
        m.setScale(scale, scale);
        m.postTranslate(dx, dy);
        m.invert(toPage);
    }

    @Override
    protected void onDraw(Canvas c) {
        c.save();
        c.translate(dx, dy);
        c.scale(scale, scale);
        line.setStrokeWidth(interactive ? 1.8f : 2.4f);
        for (int i = 0; i < page.parts.length; i++) {
            Path p = page.parts[i].path;
            if (i == animPart) {
                fill.setColor(animFrom);
                c.drawPath(p, fill);
                c.save();
                c.clipPath(p);
                fill.setColor(colours[i]);
                c.drawCircle(animX, animY, animT * 260f, fill);
                c.restore();
            } else {
                fill.setColor(colours[i]);
                c.drawPath(p, fill);
            }
            c.drawPath(p, line);
        }
        fill.setColor(INK);
        for (float[] d : page.details) {
            if ((int) d[0] == (int) ColouringBook.D) c.drawCircle(d[1], d[2], d[3], fill);
            else c.drawPath(ColouringBook.path(d), line);
        }
        c.restore();
    }

    @SuppressLint("ClickableViewAccessibility")
    @Override
    public boolean onTouchEvent(MotionEvent e) {
        if (!interactive) return false;
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                downX = e.getX();
                downY = e.getY();
                return true;
            case MotionEvent.ACTION_UP:
                // a tap, or a little wobble of a small finger, colours the part under it
                if (Math.hypot(e.getX() - downX, e.getY() - downY) < Ui.dp(40)) tap(e.getX(), e.getY());
                return true;
            default:
                return true;
        }
    }

    /** Fills the topmost part under the screen point x, y. */
    void tap(float x, float y) {
        float[] pt = {x, y};
        toPage.mapPoints(pt);
        int gx = (int) (pt[0] * GRID), gy = (int) (pt[1] * GRID);
        for (int i = regions.length - 1; i >= 0; i--) {
            if (regions[i].contains(gx, gy)) {
                fillPart(i, pt[0], pt[1]);
                return;
            }
        }
    }

    private void fillPart(int i, float px, float py) {
        if (anim != null) anim.end();
        animFrom = colours[i];
        colours[i] = crayon;
        animPart = i;
        animX = px;
        animY = py;
        anim = ValueAnimator.ofFloat(0f, 1f);
        anim.setDuration(420);
        anim.setInterpolator(new DecelerateInterpolator(1.6f));
        anim.addUpdateListener(a -> {
            animT = (float) a.getAnimatedValue();
            invalidate();
        });
        anim.start();
        if (listener != null) listener.filled(i, crayon);
    }

    /** The middle of part i on screen, for tests and for the hint sparkle. */
    float[] centreOf(int i) {
        android.graphics.RectF b = new android.graphics.RectF();
        page.parts[i].path.computeBounds(b, true);
        // a point that is on this part and not under a later one, as near the middle of its bounds as possible
        // (left and right arms are one part: their middle is on the body, so search the whole box)
        float best = Float.MAX_VALUE, bx = b.centerX(), by = b.centerY();
        for (int k = 0; k < 21 * 21; k++) {
            float fx = b.left + b.width() * (0.025f + 0.95f * (k % 21) / 20f);
            float fy = b.top + b.height() * (0.025f + 0.95f * (k / 21) / 20f);
            int gx = (int) (fx * GRID), gy = (int) (fy * GRID);
            boolean top = regions[i] != null && regions[i].contains(gx, gy);
            for (int j = i + 1; top && j < regions.length; j++) if (regions[j].contains(gx, gy)) top = false;
            float d = (fx - b.centerX()) * (fx - b.centerX()) + (fy - b.centerY()) * (fy - b.centerY());
            if (top && d < best) {
                best = d;
                bx = fx;
                by = fy;
            }
        }
        return new float[]{dx + bx * scale, dy + by * scale};
    }
}
