# Zhance Xu · a small world

My personal website, rebuilt as a small 3D world you can travel through.
Seven paper-model islands stand in a mirror sea; each one is a chapter.

| Island | Chapter |
| --- | --- |
| The pearl | Prologue, and my AI twin |
| Two campuses joined by an arc | Education: Edinburgh and HKU, 9,520 km apart |
| Four plinths | Skills (the die really rolls) |
| Four islets | Experience: Beijing, Edinburgh, Hong Kong, Milan |
| The orbiting globe | Projects: Skill Orbit, the WeChat AI service, research |
| Table, rack, signpost, canvas | Off the clock |
| The lighthouse | Contact |

## Ways to move

- **Tour**: scroll, swipe, arrow keys or `1`–`7` fly the camera from island to island. Drag to look around.
- **Sail**: press `B` (or the Sail button) to take the paper boat. Click the sea and it heads there, or steer with `W A S D`. Islands wake up as you come close.
- **Touch things**: every labelled object opens its story and reacts. Click the sea for ripples, the lighthouse lamp (or `N`) for night.
- **Map**: the small map jumps, or sails, to any island.
- English / 中文 switch in the top bar.

## How it is built

Plain static files, no build step:

- `index.html`, `css/style.css` — the interface
- `js/world.js` — the whole world in [three.js](https://threejs.org) (loaded from jsDelivr): geometry is generated in code, no model or texture files
- `js/app.js` — chapters, labels, drawers, the twin, input
- `js/content.js` — bilingual content and the AI twin's knowledge base

The AI twin answers from a built-in knowledge base, so it works offline and needs no API key.

## Run locally

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

University crests in `assets/` belong to their universities.

© 2026 Zhance (Leo) Xu
