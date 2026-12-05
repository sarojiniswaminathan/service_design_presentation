# Nivritti · Har Kadam, Aapke Saang

A scroll-driven zoom presentation for the Nivritti service design project. It's plain HTML, CSS and JS, with no build step. The talk is planned for 8 minutes.

## Flow (65 steps)
1. **Logo**
2. **Context numbers**: three slides, each number with a caption and source
3. **The service today**: SBI Pension Funds website audit, with circles popping in one at a time
4. **Service map**
   - Full research board, then the current service blueprint, with three empty buckets: Accessibility · Communication · Transparency
   - For each of 9 friction points: zoom in on the blue sticky on the blueprint, then an explainer card, then the sticky flies into its bucket
   - All three buckets filled
   - Ideal blueprint, with one "How Nivritti fixes it" card per bucket
   - Prototype film shot list (from `data/film-assets.csv`)
   - Closing logo

## Controls
| Action | Input |
|---|---|
| Next | scroll down · ↓ · → · Space · Enter · PageDown (clickers work) |
| Back | scroll up · ↑ · ← · PageUp |
| Jump | add `#42` to the URL to open step 42 |
| Fullscreen | `F` |

## Host on GitHub Pages
1. Create a new repository on GitHub (e.g. `nivritti`).
2. Upload everything in this folder (keep the folder structure), or:
   ```bash
   git init && git add . && git commit -m "Nivritti presentation"
   git branch -M main
   git remote add origin https://github.com/<your-username>/nivritti.git
   git push -u origin main
   ```
3. In the repo, go to **Settings → Pages**, choose **Deploy from a branch**, set it to **main / (root)**, then Save.
4. After about a minute it's live at `https://<your-username>.github.io/nivritti/`.

To preview locally, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Editing (everything is in `js/data.js`)
- `why`: the context numbers. Each number has a `cap` (caption), and each slide has a `source`.
- `issues`: the friction points. `bucket`, `at` (sticky position on the full board), `sticky` (the board wording), `title`, `why` (the explainer line) and `fix` (what Nivritti changes). Keep it to 3–4 per bucket.
- `buckets`: names and colours, taken from the logo.
- `audit`: the website screenshots and their circles.

`at` coordinates are pixels on the full FigJam export `Service_Design.jpg` (32768 × 24612). The board is shipped as image tiles in `assets/board/`: a low-res overview, plus full-resolution strips of the current and ideal blueprints. That keeps the page light while zooms stay sharp. If you zoom into a part of the board that isn't in a high-res tile, export that area and add it to `board.tiles`.
