# MARK-TM Suit OS — Takura Mukaro Portfolio

Interactive Iron Man helmet HUD × nocturnal Batman-style 3D flight portfolio built with **Google Material Web 3 (`@material/web`)**, **Three.js**, **Vite**, and **TypeScript**, deployed to **GitHub Pages** at [taksrules.github.io](https://taksrules.github.io/).

## Highlights
- **Real-Time 3D Night-Flight Engine (`Three.js`):** Glide above a procedural nocturnal skyline with mouse banking, scroll-linked altitude, wind-streak particles, and Afterburner Boost (`Space` or HUD button).
- **Google Material Web 3 (`@material/web`):** Official M3 components (`md-tabs`, `md-filled-button`, `md-filled-tonal-button`, `md-outlined-button`, `md-filter-chip`, `md-assist-chip`, `md-dialog`, `md-switch`, `md-linear-progress`, `md-outlined-text-field`, `md-fab`) wired to live dynamic M3 color tokens.
- **Dual M3 Suit Themes:** Switch live between **Arc HUD** (Iron Man cyan/amber) and **Stealth Night-Wing** (Batman obsidian/lunar gold).
- **Peripheral Helmet HUD & T.A.K.S. Console:** Live compass heading tape, altitude & Mach ladders, mission target-lock reticle, interactive 4-stage **VoiceQL** telemetry, and a J.A.R.V.I.S.-inspired command console (`/` or `Ctrl+K`).

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Preview
```bash
npm run build
npm run preview
```

## GitHub Pages Deployment
`npm run build` compiles the production bundle from `src/` directly into root `index.html`, `favicon.svg`, and `assets/` (with `.nojekyll`), so pushing to `main` deploys directly via GitHub Pages with zero external Actions required.
