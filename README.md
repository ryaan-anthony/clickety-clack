# Clickety Clack

A wooden train set game for young kids, for Android phones and tablets. Works offline, asks for no permissions, and has no ads.

Play it in a browser: `cd game && python3 -m http.server 8000`, then open http://localhost:8000

- `game/index.html` – page, buttons and trays
- `game/js/room.js` – the bedroom
- `game/js/track.js` – track pieces, fitting, joining up
- `game/js/trains.js` – trains, magnets, rolling, falling
- `game/js/sound.js` – synthesised sounds
- `game/js/main.js` – touch, camera, build and play modes
- `game/lib/three.min.js` – three.js r160 (MIT), bundled so the game works offline
- `test/` – touch and physics checks in headless Chrome (needs Playwright for Python): `gestures.py`, `buttons.py`, `play.py`, `stress.py`. Screenshots go to `test/shots/`.
- `android/` – a small full-screen app around `game/`
- `tools/` – the virtual-device play test, and the icon drawn from the game's own models
- `store/` – artwork for a store listing

## Get the app

On your phone or tablet, download `ClicketyClack.apk` from the [latest release](https://github.com/ryaan-anthony/clickety-clack/releases/latest) and open it.

Every push builds an APK and plays it on a virtual phone and tablet: open the run under **Actions > Android** and download **ClicketyClack-apk**. Creating a release on GitHub with a new tag such as `v1.1` does the same and then attaches the APK to it, about 7 minutes later. To build it locally, run `./gradlew assembleRelease` in `android/`.

`android/app/sideload.keystore` only signs builds for installing on your own devices, and its password is public. A Google Play release needs a separate private key that is never committed.
