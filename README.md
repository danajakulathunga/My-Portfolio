# Dhanaja V. Kulathunga — Personal Portfolio

A modern, responsive developer portfolio built with **React**, **Vite**, and **React Router**, featuring interactive canvas animations, deep-link routing, and optimized media playback.

![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?style=flat-square&logo=react-router&logoColor=white)
![EmailJS](https://img.shields.io/badge/EmailJS-Contact-FCA311?style=flat-square)
![Vercel](https://img.shields.io/badge/Vercel-SPA_Ready-000000?style=flat-square&logo=vercel&logoColor=white)

## ✨ Key Features

- **Animated Canvas Landing Intro** — Custom particle assembly, typewriter reveal, and shatter transition with theme awareness (automatically bypassed on deep links).
- **Dynamic Visuals & Theme Support** — Dark/Light mode toggle, interactive `FlowBackground` canvas, custom cursor, custom scrollbar, and smooth scroll-to-top navigation.
- **Profile, Skills & CV** — Tabbed overview (About, Education, Experience), category-filtered skills (`Frontend`, `Backend`, `Mobile`, `Languages`), and built-in CV download.
- **Projects & Custom Media Viewer** — Category filtering, hover preloading, screenshot galleries, and a custom video player (playback speed, quality presets, faststart MP4 & buffering states).
- **Qualifications & Full-Page Viewer** — Education and certification cards with a lazy-loaded full-page image/certificate viewer.
- **Deep-Link SPA Routing** — Direct URLs for sections, project categories, individual project galleries, and certificates with active navbar sync and card highlight animations.
- **Contact Form with Toast Feedback** — Validated **EmailJS** integration with an animated 5-second confirmation toast.
- **Performance Optimizations** — WebP assets, code-split viewers with retry logic, idle background preloading, and resilient image retry handling.

## 📄 Portfolio Sections

`Home` (Typewriter & Socials) • `Profile` (About, Skills & CV) • `Projects` • `Qualifications` • `Experience` • `Contact`

## 🚀 Quick Start

```bash
npm install      # Install dependencies
npm run dev      # Start dev server (http://localhost:5173)
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint checks
```

## 🎄 Seasonal Christmas Feature Toggle

All seasonal Christmas effects (Landing intro Santa hat drop, Navbar Santa hat & **Festive** toggle button, snowfall with pointer scatter, interactive Santa & reindeer sleigh, festive greeting card, and background glow dimming) can be turned **ON** or **OFF** globally in one place before building/deploying.

### Option 1 — Via PowerShell / Terminal

```powershell
npm run christmas:off      # Disable all Christmas features after the season
npm run christmas:on       # Re-enable all Christmas features next season
npm run christmas:status   # Check whether the feature is currently ON or OFF
```

### Option 2 — Directly in Code

Open `src/config/christmasFeature.js` and change `"on"` to `"off"` (case-insensitive) and save:

```js
export const CHRISTMAS_FEATURE = "on"; // Change to "off" to disable
```

> Rebuild/restart (`npm run dev` or `npm run build`) and commit/push when deploying so the updated setting takes effect in production.

## 📁 Project Structure

```text
scripts/          # CLI helpers (christmas-toggle.mjs)
src/
├── components/   # Navbar, LandingIntro, ChristmasOverlay, FlowBackground, CustomCursor, Viewers, Footer
├── config/       # Seasonal feature switches (christmasFeature.js)
├── sections/     # Home, About, Projects, Achievements, Experience, Contact
├── pages/        # ProjectScreenshots gallery & custom video player
├── context/      # ThemeContext & ImageViewerContext
├── data/         # Projects, achievements, and education data
├── hooks/        # Section animations, typewriter, clickable images
├── utils/        # Deep-link routing, resilient preloading, animation helpers
└── styles/       # Modular section & component stylesheets
```
