# STILL HUMAN — Project Context & Handoff (`what.md`)

> Use this file as context when starting a new local conversation or continuing development on **STILL HUMAN (The Survival of Man)**.

---

## 1. Game Vision
- **Title:** **STILL HUMAN — The Survival of Man** (originally brainstormed as *Still Man*)
- **Platform:** Android (Landscape mode, built with **TypeScript + Vite + HTML + CSS + HTML5 `<canvas>`**, to be wrapped for Android using **Capacitor**).
- **Core Genre:** 1v1 2D/2.5D martial-arts fighting game combining the fluid combat readability of *Shadow Fight* with the high-impact presentation and energy of *Mortal Kombat*.
- **Signature Arena Feel:** Elevated fighting stage with a **live animated audience** in the background (bleachers, waving/cheering fans, camera flashes on big hits/knockdowns, fan signs like `K.O.` / `ROUND 2`, cameramen, and tournament jumbotrons).

---

## 2. The 4 Game Modes
1. **CAREER (Power Tower — Phase 1 Focus):**
   - Player starts as a rookie (`LVL 1`) and climbs a **10-Floor Power Tower**.
   - **10 sequential opponents/bosses**; each floor has a **distinct arena theme & background** (e.g., Floor 1: *Beach Brawl Arena*, ascending through Dojo, Neon Rooftop, Steel Cage, etc., up to Floor 10 Grand Boss).
   - Best-of-3 rounds, round timer, health bars with delayed damage trail, **POWER** & **BURST** meters, and combo callouts (`14 HIT COMBO`).
2. **TAG TEAM (Phase 2):**
   - Pair up with a bot partner (or fight solo) against tag teams to win the Tag Team Champion trophy.
3. **TRAIN (Phase 3):**
   - Personal jungle/gym studio (wooden Wing Chun dummy, weights) to practice moves, build custom combos, and view achievements/trophies.
4. **WORLD CHAMPION (Phase 4 — Unlocks after Career Floor 10):**
   - Grand stadium championship arena featuring **5 absurdly powerful league champions**.

---

## 3. What Is Already Built (Home Page — Complete)
The project lives in `/home/antigravity/still-human` (or your cloned repo root):

- **[index.html](index.html):** Landscape viewport shell, Google Fonts (`Cinzel`, `Teko`, `Rajdhani`), `<canvas id="bg-canvas">` behind `#ui-root`, angled metallic top HUD, SVG gear-claw-fist **STILL HUMAN** emblem, 4 mode cards, **Career Power Tower Preview** modal, and **Fighter Settings** modal.
- **[src/styles.css](src/styles.css):** Responsive landscape fighting-game UI, metallic slate plates (`clip-path`), golden card sheen, locked-mode scrims, and compact-phone media queries.
- **[src/home/HomeScene.ts](src/home/HomeScene.ts):** 60fps Canvas 2D dynamic jungle background engine layered over `public/assets/home_bg.jpg`:
  - Animated waterfall streaks, rising base mist, and expanding pool ripples
  - Volumetric pulsing sunbeams, floating golden dust motes, and drifting jungle leaves
  - Pointer parallax and interactive tap effects (tap pool = ripple + splash SFX; tap fighter = grit flash)
- **[src/audio/SoundEngine.ts](src/audio/SoundEngine.ts):** Zero-asset Web Audio API synthesizer (soft waterfall ambience, UI clicks, water splash, locked-mode alert).
- **[src/main.ts](src/main.ts):** App entry point, `localStorage` player profile (`name`, `level`, `coins`, `scrap`, `muted`, `density`), modal wiring, and interactive toast feedback.
- **[public/assets/](public/assets/):**
  - `home_bg.jpg` — Jungle waterfall & fighter curling stone dumbbell
  - `card_career.jpg` — Fighter approaching fortress with cyborgs & beasts
  - `card_tagteam.jpg` — Two fighters back-to-back
  - `card_champion.jpg` — Grand championship stadium ring
  - `card_train.jpg` — Forest gym with Wing Chun dummy & dumbbell

---

## 4. How to Run Locally
```bash
npm install
npm run dev
```
Then open the printed `http://localhost:5173` URL in your local browser (and use browser DevTools in **Landscape Mobile** mode, e.g., `844×390` or `1280×720`, to test!).

To typecheck and build for production:
```bash
npm run build
```

---

## 5. Next Steps for the New Conversation
1. **Build the Career Mode 10-Floor Power Tower Map** (clicking **CAREER** transitions from the Home Page into the 10-floor ladder).
2. **Build Floor 1 — Beach Brawl Arena & Core 1v1 Combat Engine (`<canvas>`):**
   - Elevated beach deck stage, animated ocean/palms, live cheering & camera-flashing crowd, and tournament HUD (top health bars, round pips, timer, combo counter, bottom Power/Burst meters + multi-touch landscape controls).
   - 2D/skeletal fighter movement, punch/kick/block/special/burst combat, hit-stop, screen shake, and Floor 1 AI opponent.
3. **Add Capacitor (`@capacitor/android`)** once Floor 1 combat feels great to export a landscape Android APK.
