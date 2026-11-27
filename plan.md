# Dropify PC v3.0 & Website Liquid Glass Master Implementation Plan

## 1. Goal Description
Upgrade Dropify PC from v2.0.2 to **v3.0 ("Liquid Glass Beta / Atelier Edition")** to achieve 1:1 visual, token, and functional alignment with Dropify Android 3.0. In parallel, update the Dropify landing page website (`dropify/frontend/src/landing/`) to announce and distribute the Dropify PC v3.0 Beta with the new Atelier design system.

---

## 2. Core Architectural & Aesthetic Upgrades

### A. Color & Design Token Overhaul (Atelier Slate & Liquid Glass)
* **Eliminate Neon Cyan:** Strip all `#00f0ff` / `#00e5ff` cyan borders, active pills, box shadows, and button highlights across the entire PC client.
* **Smoked Titanium Dark Canvas:** `#0B0B0D` canvas background, `#18191F` card surface, `#1C1D23` frosted glass container with 18px backdrop blur.
* **Obsidian AMOLED Canvas:** Pure `#000000` with high-contrast subtle zinc borders (`#22242C`).
* **Platinum Mist Light Canvas:** Replace legacy beige/yellow paper (`#FAF7F2` + `#FFE500`) with **Platinum Mist (`#ECEEF2`)** cool-grey studio SaaS.
* **Primary Accent:** **Silver Lavender (`#CFD4EA`)** and soft silver-white (`#F2F4F8`).
* **Functional Accents:** Crimson (`#FF5A5F`), Ice Blue (`#52A9FF`), Emerald (`#22C55E`).

### B. Top Navigation Bar Simplification
* **De-clutter Navigation:** Reduce to 3 primary navigation tabs: `Home`, `Search`, and `Library`.
* **Remove Trailing Icon Cluster:** Remove the 6 overlapping glass circle buttons (`Mic`, `Command`, `Download`, `Queue`, `DSP`, `Settings`) from the top bar.
* **Audio & Tool Popover:** Move DSP Equalizer, Varispeed, Sleep Timer, and Keyboard Shortcuts into a unified secondary popover and the Settings view.
* **Fix CSS Glitch:** Eliminate the concentric circular border overlap on icon buttons.

### C. Dynamic Island / Top Notch Window
* **Google AI-Style Perimeter Glow:** Replace flat colored borders with a subtle multi-color gradient border sheen that breathes when music plays.
* **Liquid Expansion Physics:** Smooth CSS spring expansion from a 260px compact notch to a 480px media pill on hover; smooth collapse when mouse leaves.
* **Spectrum Visualizer:** Replace harsh yellow/cyan bars with silver lavender audio-reactive bars synchronized with WebAudio FFT data.
* **Controls & Interactions:** Ensure Play/Pause, Next, and expand/collapse actions respond immediately without lag.

### D. Bottom Player Bar Streamlining
* **Reorganize into a 3-Column Dock:**
  * **Left (Metadata):** 48px rounded album art with subtle shadow, scrolling Track Title, Artist, and Heart favorite toggle.
  * **Center (Playback & Seekbar):** Previous track, Play/Pause (capsule button with soft glow), Next track, and the **Tip-Glow Seekbar** (ultra-thin 3px rail with a glowing droplet handle and timestamps).
  * **Right (Utilities):** Volume speaker icon with hover slider, Up Next Queue button with item count, and a single `•••` More Options trigger.
* **Eliminate Clutter:** Remove 7 redundant buttons (`1x`, `Moon`, `Share`, `Lyrics`, `EQ`, `Fullscreen`, `Mini-settings`) from the primary horizontal bar.

### E. Fullscreen Player & Lyrics Remap
* **Retire Vinyl Turntable:** Replace the retro skeuomorphic vinyl record player with an immersive full-bleed blurred album-art wallpaper (`backdrop-filter: blur(48px) saturate(180%)`).
* **360° Rotary Dial Scrubber:** Implement the circular rotary scrub wheel (`RotaryDial`) alongside the standard linear seekbar.
* **Synchronized Lyrics Overhaul:** Add word-by-word karaoke highlighting, timing offset tuner (`±500ms`), and romanization toggle.

### F. Queue & Playback Mechanics (Android 3.0 Parity)
* **Draggable Reordering:** Enable drag-and-drop reordering for tracks in the Up Next queue sheet.
* **Same-Vibe Radio Synthesis:** When clicking a track from Search results, clear the transient search list and immediately synthesize a dedicated radio queue anchored on the chosen track.
* **Official Studio Catalog Search:** Filter YouTube Music search queries to prioritize official studio tracks and verified artist releases over fan videos.

### G. Website & Download Center Update
* **Update `releases.json`:** Add Windows PC v3.0 (Liquid Glass Beta) release metadata, installer link, portable link, and release notes.
* **Update `DownloadCenter.jsx` & `HeroSection.jsx`:**
  * Display Dropify PC v3.0 Beta card with Liquid Glass branding.
  * Add features summary: "Liquid Glass Dock, Dynamic Island Notch, 10-Band DSP, 360° Rotary Dial".
  * Update SHA-256 and file size displays.

---

## 3. Proposed File Modifications

### Component 1: PC Design Tokens & Theme Engine
* **`dropify/frontend/src/index.css`** & **`dropify/frontend/src/App.css`**:
  * Replace neon cyan rules with Atelier Slate palette (`#0B0B0D`, `#18191F`, `#1C1D23`, `#CFD4EA`).
  * Rewrite Light Mode variables to Platinum Mist (`#ECEEF2`).
  * Add Liquid Glass frosted container utility classes (`.atelier-glass`, `.liquid-dock`).

### Component 2: Top Navigation & Desktop Chrome
* **`dropify/frontend/src/components/Navbar.jsx`** (or main header in `App.jsx`):
  * Remove redundant trailing icon clusters.
  * Keep `Home`, `Search`, `Library` tabs.
  * Add unified `Settings` / `Studio Tools` access point.

### Component 3: Dynamic Island Notch Window
* **`dropify/frontend/src/components/DynamicIsland.jsx`**:
  * Add perimeter ambient glow effect.
  * Wire hover expand/collapse transitions with smooth easing.
  * Connect silver-lavender visualizer bars to WebAudio analyzer.

### Component 4: Bottom Player Bar & Scrubber
* **`dropify/frontend/src/components/PlayerBar.jsx`**:
  * Redesign into clean 3-column dock.
  * Integrate tip-glow seekbar with live buffer and progress indicator.
  * Consolidate extra controls into a `•••` popup menu.

### Component 5: Fullscreen Player & Lyrics Engine
* **`dropify/frontend/src/components/FullscreenPlayer.jsx`** & **`LyricsView.jsx`**:
  * Replace vinyl turntable with full-bleed blurred art backdrop.
  * Add 360° Rotary Dial component.
  * Add word-by-word synced karaoke lyrics display with offset calibration slider.

### Component 6: Search & Queue Logic
* **`dropify/frontend/src/components/QueueSheet.jsx`** & **`App.jsx`**:
  * Add drag-to-reorder capability.
  * Implement Same-Vibe Radio queue creation when selecting songs from search.

### Component 7: Landing Page & Download Center
* **`dropify/frontend/public/releases.json`**:
  * Bump Windows version to `3.0.0-beta.1` with Liquid Glass Beta details.
* **`dropify/frontend/src/landing/DownloadCenter.jsx`** & **`HeroSection.jsx`**:
  * Update download cards, badges, and feature highlights for PC 3.0 Beta.

---

## 4. Verification Plan

### Automated Verification:
* Run `npm run build` in `dropify/frontend` to verify TypeScript/JSX compilation with zero errors.
* Verify `releases.json` validity using JSON schema parse test.

### Manual Verification:
* Launch Dropify PC (`npm run electron:dev` or `npm run dev`) and verify:
  1. No neon cyan artifacts exist anywhere in the app.
  2. Dark theme matches Smoked Titanium (`#0B0B0D`); Light theme matches Platinum Mist (`#ECEEF2`).
  3. Dynamic Island notch floats at top, expands smoothly on hover, and displays silver-lavender visualizer.
  4. Bottom player bar is streamlined to 3 columns without button clutter.
  5. Fullscreen player displays blurred art wallpaper and 360° Rotary Dial.
  6. Queue supports drag reordering and search creates a dedicated radio queue.
  7. Landing page download section offers Dropify PC v3.0 Liquid Glass Beta.
