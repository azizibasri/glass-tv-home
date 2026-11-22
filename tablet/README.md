# Glass Pad: a desktop-style Home screen for Android tablets

A small Home screen app (about 33 KB) for Android tablets, first made for the Xiaomi Pad 7 (HyperOS). It is a
separate app from Glass TV Home, which is for TVs.

- **Desktop**: a large clock and the date over your own wallpaper, your **pinned apps** in rows of up to eight
  (up to 16), and a floating, frosted **Dock** at the bottom.
- **All apps**: swipe up anywhere, or tap the grid icon at the right end of the Dock. Every app is sorted
  into sections (Internet, Social & Messages, Watch & Listen, Photos & Camera, Work & Productivity, News &
  Reading, Maps & Travel, Shopping & Money, Games, More apps, System & Tools), alphabetically inside each one.
  Type in the search box to find an app; the keyboard's Go key opens the first match. Swipe down or press
  Back to close it.
- **Hold an app** to: Keep in Dock / Remove from Dock, Add to Desktop / Remove from Desktop, Move left / right
  (in the Dock or on the desktop), App info, Uninstall.
- **Hold the empty desktop** to change the wallpaper or choose another Home app.
- Smooth by design: no libraries, no background services, no network or internet permission. Icons are drawn
  once into small bitmaps, off the main thread, and the grid recycles its rows.

It is an original design, not a copy of any other system's look or icons.

## Install on the tablet

1. Download [`release/glass-pad-home.apk`](../release/glass-pad-home.apk) on the tablet and open it. If asked,
   allow your browser or Files app to **install unknown apps**, then tap **Install**.
2. Open the new **Glass Pad: set as Home** icon. It opens the system screen for the default Home app
   (on HyperOS: Settings → Apps → Default apps → Home screen / Launcher; the wording can differ).
   Choose **Glass Pad**.
3. Press Home.

**To undo**: hold the empty desktop → *Choose Home app* → pick the original launcher (System launcher). To
remove it completely, uninstall Glass Pad like any app.

Note: on some HyperOS / MIUI versions, full-screen gestures only work with Xiaomi's own launcher, and the
system switches to on-screen buttons while another launcher is Home. Going back to the system launcher
brings the gestures back.

## Build

Needs JDK 17+ and Android SDK platform 34 / build-tools 34.0.0.

```sh
cd tablet && ./gradlew testReleaseUnitTest assembleRelease
# app/build/outputs/apk/release/app-release.apk
```
