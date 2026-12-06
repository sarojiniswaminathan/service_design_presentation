# Nivritti · Har Kadam, Aapke Saang

Scroll-driven presentation for the Nivritti service design project (8 minutes, 47 steps).

## What's in this repo
| Path | What it is |
|---|---|
| `index.html` | The page |
| `css/style.css` | All styles |
| `js/data.js` | **All content**: text, numbers, quotes, issues, zoom positions |
| `js/app.js` | The engine (camera, pop-ups, buckets, film) |
| `assets/board/` | The FigJam board: `board.jpg` (base) + sharp tiles for zoom-ins |
| `assets/logo/` | Nivritti logo and icon |
| `assets/fonts/` | Montserrat + Atkinson Hyperlegible (bundled, no internet needed) |
| `assets/screens/` | Website screenshots (kept for reference) |
| `data/service-design-board.csv` | FigJam sticky export: source of every quote and P-tag |
| `nivritti-film.mp4` | The prototype film |
| `standalone/index.html` | Backup: the whole deck in one file (uses the film in the folder above) |

## Present
- **Next:** scroll down, ↓, →, Space, Enter or a clicker
- **Back:** scroll up, ↑, ←
- **Fullscreen:** F
- **Jump to a step:** add `#20` to the URL

## Host on GitHub Pages
1. Upload everything, keeping the folder structure. GitHub Desktop, or dragging the whole unzipped folder's contents into "Upload files" in Chrome, both keep the folders.
2. Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.
3. Live in about a minute at `https://<username>.github.io/<repo>/`.

To preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
