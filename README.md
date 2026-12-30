# Footy stats
Phone app for recording Australian rules stats for one or two players. No build step: `index.html` is the whole app.

- Tap a button to count a stat; in Advanced, hold it for detail. Buttons and what they add live in `PAD`; report stats live in `S`.
- Saves to this device first (`localStorage` key `footy-stats-v1`), and to the viewer's account when hosted as a Claude artifact.
- `manifest.json`, `sw.js` and `icon.png` make it installable and offline when served from any HTTPS static host.
- `node test.cjs` and `node test-offline.cjs` run the browser checks (needs Playwright).
