package com.belajarceria.kids;

import android.graphics.Path;
import android.graphics.RectF;

import java.util.ArrayList;

/**
 * The colouring book: three dinosaurs and three giant robots (original designs), each split into big parts a small
 * finger can fill with one tap: head, body, eyes, legs... Drawn in a 200 x 150 box and scaled to the screen.
 */
final class ColouringBook {
    static final float W = 200f, H = 150f;
    /** Shape codes: oval (cx, cy, rx, ry), round rect (l, t, r, b, radius), polygon (x, y...), circle (cx, cy, r);
     *  and for details that are drawn, not coloured: a line (x, y...) and a black dot (cx, cy, r). */
    static final float O = 0, R = 1, P = 2, C = 3, L = 4, D = 5;

    /** Twelve crayons. */
    static final int[] COLOURS = {0xFFFF3B30, 0xFFFF9500, 0xFFFFCC00, 0xFFA4D65E, 0xFF34C759, 0xFF30B0C7,
            0xFF5AC8FA, 0xFF007AFF, 0xFFAF52DE, 0xFFFF6FB5, 0xFFA2845E, 0xFF8E8E93};
    static final String[] COLOUR_NAMES = {"merah", "oren", "kuning", "hijau muda", "hijau", "biru hijau",
            "biru langit", "biru", "ungu", "merah jambu", "coklat", "kelabu"};

    static final class Part {
        final String malay, english;
        final Path path;

        Part(String malay, String english, Path path) {
            this.malay = malay;
            this.english = english;
            this.path = path;
        }
    }

    static final class Page {
        final String title, emoji;
        final Part[] parts;
        /** Lines and dots drawn on top: pupils, a mouth, panel lines. */
        final float[][] details;

        Page(String title, String emoji, float[][] details, Part[] parts) {
            this.title = title;
            this.emoji = emoji;
            this.details = details;
            this.parts = parts;
        }
    }

    private static Part part(String malay, String english, float[]... shapes) {
        Path all = null;
        for (float[] s : shapes) {
            Path p = path(s);
            if (all == null) all = p;
            else all.op(p, Path.Op.UNION);
        }
        return new Part(malay, english, all);
    }

    private static Page page(String title, String emoji, float[][] details, Part... parts) {
        return new Page(title, emoji, details, parts);
    }

    static Path path(float[] s) {
        Path p = new Path();
        int k = (int) s[0];
        if (k == (int) O) {
            p.addOval(new RectF(s[1] - s[3], s[2] - s[4], s[1] + s[3], s[2] + s[4]), Path.Direction.CW);
        } else if (k == (int) R) {
            p.addRoundRect(new RectF(s[1], s[2], s[3], s[4]), s[5], s[5], Path.Direction.CW);
        } else if (k == (int) C) {
            p.addCircle(s[1], s[2], s[3], Path.Direction.CW);
        } else {
            p.moveTo(s[1], s[2]);
            for (int i = 3; i + 1 < s.length; i += 2) p.lineTo(s[i], s[i + 1]);
            if (k == (int) P) p.close();
        }
        return p;
    }

    private static Page[] pages;

    /** Built on first use (Paths need Android). */
    static Page[] pages() {
        if (pages == null) pages = new Page[]{
            page("T-Rex", "🦖", new float[][]{new float[]{D, 144f, 38f, 3f}, new float[]{L, 160f, 58f, 162f, 54f, 164f, 58f, 166f, 54f, 168f, 58f}},
                    part("Ekor", "Tail", new float[]{P, 8f, 62f, 62f, 74f, 66f, 98f, 40f, 96f}),
                    part("Kaki", "Legs", new float[]{R, 66f, 92f, 84f, 132f, 8f}, new float[]{R, 96f, 92f, 114f, 132f, 8f}, new float[]{R, 58f, 124f, 86f, 136f, 6f}, new float[]{R, 92f, 124f, 120f, 136f, 6f}),
                    part("Badan", "Body", new float[]{O, 92f, 82f, 40f, 28f}, new float[]{P, 104f, 58f, 120f, 44f, 136f, 56f, 128f, 78f, 112f, 84f}),
                    part("Perut", "Belly", new float[]{O, 104f, 90f, 18f, 16f}),
                    part("Tangan", "Arms", new float[]{R, 118f, 78f, 138f, 86f, 4f}, new float[]{R, 132f, 78f, 140f, 94f, 4f}),
                    part("Duri", "Spikes", new float[]{P, 62f, 62f, 68f, 46f, 76f, 58f}, new float[]{P, 76f, 56f, 84f, 40f, 92f, 54f}, new float[]{P, 92f, 54f, 100f, 38f, 108f, 54f}, new float[]{P, 108f, 56f, 116f, 44f, 122f, 60f}),
                    part("Kepala", "Head", new float[]{R, 112f, 26f, 170f, 62f, 16f}),
                    part("Mulut", "Mouth", new float[]{R, 128f, 50f, 172f, 66f, 7f}),
                    part("Mata", "Eyes", new float[]{C, 142f, 38f, 7f})),
            page("Stegosaurus", "🦕", new float[][]{new float[]{D, 173f, 92f, 2.4f}, new float[]{L, 178f, 102f, 186f, 100f}},
                    part("Plat", "Plates", new float[]{P, 50f, 70f, 58f, 40f, 68f, 66f}, new float[]{P, 66f, 60f, 78f, 28f, 90f, 58f}, new float[]{P, 88f, 56f, 102f, 24f, 114f, 58f}, new float[]{P, 112f, 60f, 124f, 32f, 134f, 64f}, new float[]{P, 132f, 66f, 140f, 44f, 148f, 72f}),
                    part("Ekor", "Tail", new float[]{P, 52f, 82f, 10f, 70f, 14f, 80f, 54f, 100f}),
                    part("Duri", "Spikes", new float[]{P, 14f, 72f, 8f, 58f, 22f, 70f}, new float[]{P, 22f, 74f, 20f, 60f, 30f, 74f}),
                    part("Kaki", "Legs", new float[]{R, 60f, 100f, 76f, 134f, 7f}, new float[]{R, 82f, 104f, 96f, 134f, 7f}, new float[]{R, 110f, 104f, 124f, 134f, 7f}, new float[]{R, 132f, 100f, 148f, 134f, 7f}),
                    part("Badan", "Body", new float[]{O, 100f, 86f, 52f, 28f}),
                    part("Kepala", "Head", new float[]{O, 166f, 96f, 20f, 13f}, new float[]{R, 140f, 88f, 160f, 104f, 6f}),
                    part("Mata", "Eyes", new float[]{C, 172f, 92f, 5f})),
            page("Triceratops", "🦏", new float[][]{new float[]{D, 163f, 80f, 2.6f}, new float[]{L, 176f, 98f, 188f, 94f}},
                    part("Ekor", "Tail", new float[]{P, 44f, 82f, 8f, 92f, 46f, 102f}),
                    part("Kaki", "Legs", new float[]{R, 52f, 100f, 70f, 136f, 8f}, new float[]{R, 76f, 104f, 92f, 136f, 8f}, new float[]{R, 100f, 104f, 116f, 136f, 8f}, new float[]{R, 120f, 100f, 138f, 136f, 8f}),
                    part("Badan", "Body", new float[]{O, 92f, 88f, 50f, 30f}),
                    part("Jambul", "Frill", new float[]{O, 138f, 62f, 26f, 32f}),
                    part("Kepala", "Head", new float[]{O, 158f, 84f, 24f, 20f}, new float[]{P, 172f, 80f, 194f, 94f, 172f, 104f}),
                    part("Tanduk", "Horns", new float[]{P, 150f, 66f, 168f, 38f, 160f, 70f}, new float[]{P, 162f, 70f, 184f, 46f, 172f, 76f}, new float[]{P, 184f, 82f, 196f, 72f, 190f, 88f}),
                    part("Mata", "Eyes", new float[]{C, 162f, 80f, 5.5f})),
            page("Robo Kapten", "🤖", new float[][]{new float[]{L, 100f, 54f, 100f, 74f}, new float[]{L, 90f, 38f, 110f, 38f}},
                    part("Kaki", "Legs", new float[]{R, 72f, 98f, 96f, 140f, 6f}, new float[]{R, 104f, 98f, 128f, 140f, 6f}),
                    part("Kasut", "Feet", new float[]{R, 64f, 132f, 98f, 146f, 6f}, new float[]{R, 102f, 132f, 136f, 146f, 6f}),
                    part("Pinggang", "Waist", new float[]{R, 76f, 88f, 124f, 104f, 5f}),
                    part("Tangan", "Arms", new float[]{R, 42f, 50f, 60f, 98f, 8f}, new float[]{R, 140f, 50f, 158f, 98f, 8f}),
                    part("Penumbuk", "Fists", new float[]{R, 40f, 94f, 62f, 112f, 7f}, new float[]{R, 138f, 94f, 160f, 112f, 7f}),
                    part("Badan", "Body", new float[]{P, 64f, 46f, 136f, 46f, 128f, 92f, 72f, 92f}),
                    part("Bahu", "Shoulders", new float[]{R, 36f, 38f, 68f, 58f, 7f}, new float[]{R, 132f, 38f, 164f, 58f, 7f}),
                    part("Dada", "Chest", new float[]{R, 84f, 54f, 116f, 74f, 5f}),
                    part("Kepala", "Head", new float[]{R, 80f, 14f, 120f, 44f, 9f}),
                    part("Tanduk", "Horn", new float[]{P, 96f, 14f, 100f, 0f, 104f, 14f}),
                    part("Mata", "Eyes", new float[]{R, 86f, 24f, 114f, 32f, 4f})),
            page("Robo Gergasi", "🦾", new float[][]{new float[]{D, 90f, 24f, 2.5f}, new float[]{D, 110f, 24f, 2.5f}, new float[]{L, 92f, 34f, 100f, 37f, 108f, 34f}, new float[]{L, 100f, 52f, 100f, 80f}},
                    part("Kaki", "Legs", new float[]{P, 70f, 96f, 96f, 96f, 94f, 132f, 68f, 132f}, new float[]{P, 104f, 96f, 130f, 96f, 132f, 132f, 106f, 132f}),
                    part("Kasut", "Feet", new float[]{R, 60f, 128f, 98f, 146f, 7f}, new float[]{R, 102f, 128f, 140f, 146f, 7f}),
                    part("Tangan", "Arms", new float[]{R, 30f, 44f, 50f, 94f, 7f}, new float[]{R, 150f, 44f, 170f, 94f, 7f}),
                    part("Penumbuk", "Fists", new float[]{O, 40f, 102f, 13f, 12f}, new float[]{O, 160f, 102f, 13f, 12f}),
                    part("Badan", "Body", new float[]{R, 56f, 40f, 144f, 100f, 14f}),
                    part("Bahu", "Shoulders", new float[]{O, 48f, 46f, 18f, 14f}, new float[]{O, 152f, 46f, 18f, 14f}),
                    part("Dada", "Chest", new float[]{C, 100f, 66f, 14f}),
                    part("Kepala", "Head", new float[]{R, 76f, 8f, 124f, 42f, 12f}),
                    part("Antena", "Antenna", new float[]{R, 72f, 16f, 80f, 34f, 3f}, new float[]{R, 120f, 16f, 128f, 34f, 3f}),
                    part("Mata", "Eyes", new float[]{C, 90f, 24f, 6f}, new float[]{C, 110f, 24f, 6f})),
            page("Robo Naga", "🐲", new float[][]{new float[]{L, 124f, 48f, 138f, 48f}, new float[]{D, 103f, 38f, 2f}},
                    part("Ekor", "Tail", new float[]{P, 50f, 100f, 12f, 118f, 16f, 128f, 56f, 116f}),
                    part("Kaki", "Legs", new float[]{R, 64f, 104f, 84f, 138f, 6f}, new float[]{R, 112f, 104f, 132f, 138f, 6f}),
                    part("Sayap", "Wings", new float[]{P, 70f, 64f, 30f, 30f, 56f, 70f}, new float[]{P, 126f, 64f, 166f, 30f, 140f, 70f}),
                    part("Badan", "Body", new float[]{R, 56f, 60f, 140f, 112f, 16f}),
                    part("Tangan", "Arms", new float[]{R, 44f, 70f, 60f, 104f, 6f}, new float[]{R, 136f, 70f, 152f, 104f, 6f}),
                    part("Dada", "Chest", new float[]{P, 98f, 70f, 112f, 86f, 98f, 102f, 84f, 86f}),
                    part("Kepala", "Head", new float[]{R, 74f, 22f, 122f, 58f, 12f}, new float[]{R, 110f, 36f, 140f, 54f, 7f}),
                    part("Tanduk", "Horns", new float[]{P, 80f, 24f, 74f, 6f, 90f, 22f}, new float[]{P, 106f, 22f, 118f, 6f, 116f, 26f}),
                    part("Mata", "Eyes", new float[]{P, 96f, 34f, 112f, 34f, 108f, 42f, 98f, 42f}))
        };
        return pages;
    }

    private ColouringBook() {}
}
