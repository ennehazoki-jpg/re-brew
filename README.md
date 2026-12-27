# Re-Brew

**Small rituals. Less waste.** — A minimalist mobile-first Progressive Web App (PWA) for everyday objects made with spent coffee grounds, built from the Re-Brew Figma prototype.

## Features
- **Home:** Editorial hero showcase, brand mark, and featured favorite product card.
- **Shop:** 2-column collection grid (`Re-Brew Loop Cup`, `Grounds Coaster Set`, `Sprout Planter`, `Daily Soap Tray`), product detail sheet with Cacao/Olive variant switcher, quantity stepper, and shopping bag drawer.
- **Grounds Wallet:** Live rewards balance (`240 pts` starting state), progress bar toward a `30.000 ₫` reward voucher, one-tap redemption at `300 pts`, and activity log persisted in `localStorage`.
- **Return & Recycle:** 3-step loop overview, Ben Thanh drop-off studio info, member QR pass (`RB-2408`), and `+100 pts` return simulation.
- **Installable PWA:** Includes `manifest.webmanifest`, offline caching via `sw.js`, and iOS/Android home-screen icons (`180×180`, `192×192`, `512×512`).

## Install on Your Phone
1. Open the GitHub Pages URL on your phone.
2. **iPhone (Safari):** Tap **Share** → **Add to Home Screen**.
3. **Android (Chrome):** Tap **⋮** → **Install app** / **Add to Home screen**.

## Project Structure
- `index.html` — All 4 screens and interactive bottom sheets.
- `styles.css` — Design tokens (`#F5F2EA` linen, `#24382C` forest green, `#C6D4B8` sage) and responsive layout.
- `app.js` — Client-side state, shopping bag, rewards redemption, and service worker registration.
- `manifest.webmanifest` & `sw.js` — PWA metadata and offline cache.
- `assets/` — Product photography and PNG app icons.
