# Wifebook

A private household manager PWA: meals, grocery, pantry, chores, budget, bills, family calendar,
kids, health reminders, notes and to-dos. English and Bahasa Malaysia, light/dark mode, 8 accent colours.

- No backend, no login: all data lives in the phone's `localStorage`. Use **Settings → Backup** regularly.
- Works offline (service worker) and is installable ("Add to Home Screen").
- Plain HTML/CSS/JS (ES modules), no build step.

## Run locally
```
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploy (GitHub Pages)
Repo **Settings → Pages → Deploy from a branch → `main` / root**. The URL (HTTPS) will prompt phones to install the app.
All paths are relative, so it works under `https://<user>.github.io/wifebook/`.

## Notes
- Android/Chrome shows an install prompt; on iPhone use Share → Add to Home Screen (Wifebook shows this hint).
- Reminders (medicine, daily summary) fire while the app is open or installed; true background push would need a server.
- After changing app files, bump `CACHE` in `sw.js` so phones pick up the update.
