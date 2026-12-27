# Clickety Clack

A wooden train set game for young kids, for Android phones and tablets. This is the playable prototype.

Run it: `cd game && python3 -m http.server 8000`, then open http://localhost:8000

- `game/index.html` – page, buttons and trays
- `game/js/room.js` – the bedroom
- `game/js/track.js` – track pieces, fitting, joining up
- `game/js/trains.js` – trains, magnets, rolling, falling
- `game/js/sound.js` – synthesised sounds
- `game/js/main.js` – touch, camera, build and play modes
- `game/lib/three.min.js` – three.js r160 (MIT), bundled so the game works offline
- `test/` – touch and physics checks in headless Chrome (needs Playwright for Python): `gestures.py`, `play.py`, `stress.py`. Screenshots go to `test/shots/`.
