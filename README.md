# SILENT VIPER — Three.js Field Operations

**Live browser preview:** https://aman482006-beep.github.io/game-viper/

A cinematic browser-based target-identification game built with Three.js and Vite.

## Features
- Procedural low-poly old-quarter plaza with architecture, streets, street lamps, kiosks, benches, trees, and skyline.
- Animated crowd, patrol route, moving target and visual decoy.
- Mission briefings and mission-specific visual profiles.
- Target profile / clue HUD, wind and range instruments.
- Mouse camera pan, keyboard movement, zoom, and one-shot interaction.
- Ballistic curved tracer with slow-motion camera follow.
- After-action report with hit / miss state and mission replay / progression.
- Responsive tactical interface and tone-mapped WebGL rendering.

## Run locally
Requires Node.js 18+.

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

## Build
```bash
npm run build
npm run preview
```

## Controls
- Mouse: point / inspect the world.
- Click-drag: pan the camera.
- Mouse wheel: optical zoom.
- WASD: camera movement.
- Space or TAKE THE SHOT: commit the single shot.

## GitHub Pages deployment
The project is configured for GitHub Pages using Vite's `/game-viper/` base path. The GitHub Actions workflow in `.github/workflows/deploy.yml` builds and deploys the site automatically on pushes to `main`.

## YouTube Playables readiness
Three.js is a supported technology for YouTube Playables, but this repository is currently a browser prototype and is **not yet Playables-certified**. Before submission, it needs Playables SDK integration, mobile and mouse interaction validation, performance testing, age rating, metadata and thumbnail assets, and YouTube review.

## Notes
The game is a stylized arcade prototype, not a realistic weapon simulator. Mission logic, target identity, wind and ballistic presentation are game abstractions. Models and world geometry are generated procedurally in code; no external model assets are required.
