# Nivritti · Har Kadam, Aapke Saang

A scroll-driven zoom presentation for the Nivritti service design project. It's plain HTML, CSS and JS, with no build step.

## Flow
1. **Title**
2. **Why pensions**: three number-only slides
3. **The service today**: SBI Pension Funds audit. Each screenshot comes in first, then each scroll pops in one circle and its label.
4. **The Research Board**: the FigJam board zooms out in full. In Act I (beats 01–05) it zooms in on one area with a magnifier and speech bubble, then back out to the whole board. In Act II (beats 06–10) it glides from beat to beat.
5. **Closing**

## Controls
| Action | Input |
|---|---|
| Next | scroll down · ↓ · → · Space · Enter · PageDown (works with clickers) |
| Back | scroll up · ↑ · ← · PageUp |
| Jump | add `#20` to the URL to open step 20 (handy for rehearsal) |
| Fullscreen | `F` |

Each scroll gesture moves one step, so a hard trackpad flick won't skip slides.

## Host on GitHub Pages
1. Create a new repository on GitHub (e.g. `nivritti`).
2. Upload everything in this folder (keep the folder structure), or:
   ```bash
   git init && git add . && git commit -m "Nivritti presentation"
   git branch -M main
   git remote add origin https://github.com/<your-username>/nivritti.git
   git push -u origin main
   ```
3. In the repo, go to **Settings → Pages → Build and deployment**, set Source to **Deploy from a branch** and Branch to **main / (root)**, then Save.
4. After about a minute it's live at `https://<your-username>.github.io/nivritti/`.

To preview locally, run `python3 -m http.server` in this folder and open http://localhost:8000. Double-clicking `index.html` also works.

## Editing
All content is in **`js/data.js`**:
- `why`: the numbers. Add a short `label` under any slide if you want one.
- `audit`: the screenshots and their circles. `cx/cy/rx/ry` place the circle as a % of the screenshot. `lx/ly` place the label.
- `beats`: the board zoom targets. `rect: [x, y, w, h]` is measured on the 2576 × 1013 board screenshot.
- `board.stats`: the numbers in the banner.

## Swapping in sharper images
- **Board**: export the FigJam board as PNG at 3–4x with the same framing and replace `assets/board.png`. The zoom targets scale with it automatically.
- **Screenshots**: replace the files in `assets/screens/` with your full-size originals, keeping the same file names.

`data/film-assets.csv` feeds the shot list on the Prototype Film beat.
