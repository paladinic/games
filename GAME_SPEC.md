# Vibe Games — Game Spec

This document defines everything a vibe-coded game must follow to work inside the gallery.  
Pass this file (or its relevant sections) to your AI when building a new game.

---

## What you're building

A **self-contained browser game** that runs inside an `<iframe>` embedded in the gallery.  
No server, no build step — just files in a folder.

---

## Folder structure

Create a folder under `games/` using a short, lowercase, hyphenated slug:

```
games/
└── your-game-name/
    ├── index.html       ← required — game entry point
    ├── meta.json        ← required — gallery metadata
    ├── thumbnail.png    ← required — gallery card image (16:9, min 640×360px)
    └── ...              ← any other assets (js, css, audio, textures, etc.)
```

> All asset paths must be **relative** to the game folder. No absolute paths, no external asset dependencies (bundle or inline everything).

---

## meta.json

```json
{
  "title":       "Your Game Title",
  "description": "One sentence. What is this game? How do you play?",
  "tags":        ["arcade", "puzzle", "canvas", "3d", "multiplayer"],
  "icon":        "🎮",
  "author":      "your name / handle"
}
```

| Field | Required | Notes |
|---|---|---|
| `title` | ✓ | Shown on the card. Keep it short. |
| `description` | ✓ | One line shown under the title. |
| `tags` | ✓ | Array of lowercase strings. Used for filtering. |
| `icon` | — | Emoji shown when no thumbnail loads. Default: 🎮 |
| `author` | — | Credit shown in future detail views. |

---

## thumbnail.png

- **Ratio:** 16:9 (e.g. 640×360 or 1280×720)
- **Format:** PNG, JPG, or WebP
- **Filename:** `thumbnail.png` / `thumbnail.jpg` / `thumbnail.webp`
- Represents actual gameplay — not a logo or splash screen
- The gallery crops it to fit, so keep important content centered

---

## index.html requirements

### Must-haves

1. **Standalone** — the game must work with no internet connection (or use CDN links only for libraries, not game assets).
2. **Fits the iframe** — the game must fill `100vw × 100vh` without scroll bars.
3. **No page navigation** — do not redirect or open new tabs from within the game.
4. **Responsive** — handle `window.resize` so the game adapts when the iframe is resized.

### Boilerplate pattern

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your Game Title</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #0d0d0d;
      width: 100vw;
      height: 100vh;
      overflow: hidden;
    }
    canvas { display: block; }
  </style>
</head>
<body>
  <canvas id="canvas"></canvas>
  <script>
    const canvas = document.getElementById('canvas');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    });
    // ... your game
  </script>
</body>
</html>
```

---

## Approved tech stack

Use any combination of the following. No build tools required — CDN imports are fine.

| Tech | CDN |
|---|---|
| Vanilla JS / Canvas 2D | — built-in |
| **Three.js** | `https://cdn.jsdelivr.net/npm/three@0.166.1/build/three.module.js` |
| **Bulma** (for UI overlays) | `https://cdn.jsdelivr.net/npm/bulma@1.0.2/css/bulma.min.css` |
| Cannon-es (physics) | `https://cdn.jsdelivr.net/npm/cannon-es@0.20.0/dist/cannon-es.js` |
| Howler.js (audio) | `https://cdn.jsdelivr.net/npm/howler@2.2.4/dist/howler.min.js` |
| GSAP (animation) | `https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js` |
| Tone.js (generative audio) | `https://cdn.jsdelivr.net/npm/tone@14.7.77/build/Tone.js` |
| dat.GUI (debug UI) | `https://cdn.jsdelivr.net/npm/dat.gui@0.7.9/build/dat.gui.min.js` |

**Three.js importmap pattern** (recommended for module-style Three.js):

```html
<script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.166.1/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.166.1/examples/jsm/"
    }
  }
</script>
<script type="module">
  import * as THREE from 'three';
  import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
  // ...
</script>
```

---

## Design guidelines

- **Background:** `#0d0d0d` (match the gallery dark theme)
- **Accent:** `#7c3aed` (purple) — use for highlights, effects, UI accents
- **Font (if any):** system monospace or load from Google Fonts
- **Audio:** must be triggered by user interaction (click/keypress), not auto-play on load
- **Game over / restart:** always provide a way to restart without reloading the page
- **Mobile:** keyboard games should add on-screen controls for touch devices

---

## Adding a game to the gallery

```bash
# 1. Create the folder
mkdir games/your-game-name

# 2. Add your files
#    games/your-game-name/index.html
#    games/your-game-name/meta.json
#    games/your-game-name/thumbnail.png

# 3. Rebuild the manifest
npm run manifest

# 4. Preview
npm run dev
```

The manifest script (`scripts/build-manifest.js`) scans all subdirectories under `games/`,  
skips `_template`, and regenerates `games.json` automatically.

---

## Suggested tags

Use lowercase. Combine freely.

`arcade` `puzzle` `platformer` `shooter` `strategy` `idle` `horror`  
`canvas` `3d` `webgl` `physics` `generative` `multiplayer` `one-button`  
`ambient` `infinite` `time-attack` `clicker`

---

## Tips for vibe coding

- Keep your game loop simple: `update(dt)` → `draw()` → `requestAnimationFrame`
- Use `dt` (delta time in seconds) for frame-rate-independent movement
- For Three.js games, put your scene setup in an `init()` function and your tick logic in `animate()`
- Test at 800×600 (iframe size on most monitors) before adding fancy responsive layouts
- Keep all sounds short and under 200KB — use Web Audio API oscillators for chiptune SFX when possible

---

*Gallery app: `index.html` · Manifest: `games.json` · Manifest script: `scripts/build-manifest.js`*
