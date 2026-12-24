# Begin

ADHD focus app. It suggests one next task, runs it in a full-screen focus view with a shrinking time disc, and keeps goals, a calendar and a wishlist with a cooling-off wait against impulse buys. Built on the My Bimax design kit (same theme, motion and tab bar), English and Swedish, light and dark.

Data stays in the browser's localStorage on your device. Use **Settings** to copy it.

## Install on iPhone
Open the GitHub Pages link in Safari → Share → **Add to Home Screen**.

## Code
- `source/src/lib.js`: saved data, dates and calculations
- `source/src/views.jsx`: the four tabs
- `source/src/sheets.jsx`: add/edit sheet, focus view, wishlist decision, settings
- `source/src/ui.jsx`: buttons, sheet, rings and the time disc
- `source/src/duo.js`: Duo fold/unfold layouts and motion
- `source/src/App.jsx`: shell, tab bars and the timer

## Build
```bash
cd source
npm install
npm run build   # writes ../index.html and ../version.json
```
Commit and push; Pages redeploys and the installed app reloads itself on the next open.
