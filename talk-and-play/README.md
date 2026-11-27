# Talk & Play — Autism Communication Adventure

An Android app for children aged 2–6 with autism and emerging communication skills, built from the
*Talk & Play Product Blueprint* (v1.0, November 2026). **Every Child Can Communicate.**

**Install:** copy [`release/TalkAndPlay-1.0.0.apk`](release/TalkAndPlay-1.0.0.apk) to an Android 8+ phone or tablet and open it
(allow "install unknown apps" for your file manager). It runs in landscape, fully offline.

## What is in it

| Blueprint section | In the app |
|---|---|
| 2. Characters | Toto the Tiger (main companion), Mimi the Rabbit, Bobo the Bear, Kiki the Monkey, Lala the Elephant — clay figures cut from the project's own clay-island artwork (`assets/img/`), with drawn versions in `art.js` as a fallback. Pick a companion on the home screen. |
| 3. Ten worlds, 100 levels | Floating-island world map → one winding island path per world with 10 numbered levels, stars and locks. All 100 chapters from the blueprint are playable. |
| 4. Gameplay | Every level follows the same 7 steps: welcome · listen and watch · explore · communicate · play · celebrate · parent activity. Replay, pause, take a break and skip are on every screen. |
| 4. Interaction types | Tap, drag and drop (tap also works), match, choose, hidden objects, sound matching, imitation, AAC requests, yes/no, favourites, two-word builder, sentence starters, picture stories, turn-taking, social scenes, a mixed challenge and a final celebration. |
| 5. AAC | The pink **Talk** button opens the talk board from any screen: 12 core words + 12 more + the family's own words, phrase builder, bilingual voice. |
| 6. Bilingual | English, Bahasa Malaysia, or both. One engine, two linked languages; switching never loses progress. Voice uses the device's text-to-speech (install the Malay voice for BM). |
| 7. Screens | Splash, parent setup, home village, world map, level map, level player, reward, talk board, sticker album, parent dashboard. |
| 8. Parent dashboard | Behind a press-and-hold gate: overview, skill categories (observations, not diagnosis), progress record, activity history, observations, weekly report with share/export, settings. |
| 9. Rewards | Stars and a sticker per level; earned rewards are never removed; no failure sounds; celebrations can be turned down. |
| 10–11. Privacy | No network permission, no account, no ads, no voice recording. Progress stays on the device; export and delete-all are in Settings. |

Core principle (from the blueprint): speech is encouraged, but every communication method is accepted —
the communicate step accepts a spoken attempt, a sign, pointing, a picture tap or the talk board, and a child is
never blocked because they cannot say a word.

## Build

Needs JDK 17+ and the Android SDK (platform 34, build-tools 34.0.0).

```sh
cd talk-and-play
echo "sdk.dir=/path/to/android-sdk" > local.properties
./gradlew assembleRelease      # → app/build/outputs/apk/release/app-release.apk
```

The game is plain HTML/CSS/JavaScript in `app/src/main/assets/` (open `index.html` in a browser to try it);
`MainActivity.java` hosts it in a WebView and adds native text-to-speech. Curriculum data — vocabulary,
worlds and all 100 levels — is in `assets/js/data.js`. Clay pictures for words live in `assets/img/<word>.webp`;
a word without one shows its emoji.

## Disclaimer

Talk & Play is a product concept, not a validated therapy programme, and does not promise that a child will
start speaking. The vocabulary, activities and voice should be reviewed with qualified speech-language
therapists (including AAC specialists) and tested with families before wider release. It complements, and
does not replace, individualised professional support.
