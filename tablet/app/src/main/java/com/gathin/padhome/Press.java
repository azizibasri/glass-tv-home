package com.gathin.padhome;

import android.annotation.SuppressLint;
import android.view.MotionEvent;
import android.view.View;
import android.view.animation.DecelerateInterpolator;
import android.view.animation.OvershootInterpolator;

/** Shrinks an icon slightly while it is pressed and springs it back on release. Doesn't consume touches. */
final class Press implements View.OnTouchListener {
    static final Press INSTANCE = new Press();
    private static final DecelerateInterpolator DOWN = new DecelerateInterpolator();
    private static final OvershootInterpolator UP = new OvershootInterpolator(3f);

    private Press() {}

    @SuppressLint("ClickableViewAccessibility")
    @Override
    public boolean onTouch(View v, MotionEvent e) {
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                v.animate().scaleX(0.88f).scaleY(0.88f).setDuration(90).setInterpolator(DOWN).start();
                break;
            case MotionEvent.ACTION_UP:
            case MotionEvent.ACTION_CANCEL:
                v.animate().scaleX(1f).scaleY(1f).setDuration(260).setInterpolator(UP).start();
                break;
            default:
                break;
        }
        return false;
    }
}
