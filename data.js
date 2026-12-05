/* ============================================================
   NIVRITTI PRESENTATION: ALL CONTENT LIVES HERE
   Edit this file to change text, numbers, circles or zoom targets.
   You never need to touch app.js for content changes.
   ============================================================ */

window.DECK = {

  title: {
    name: "Nivritti",
    devanagari: "निवृत्ति",
    tagline: "Har Kadam, Aapke Saang.",
    kicker: "Service Design · Retirement Pension Journey"
  },

  /* ---------- WHY PENSIONS: numbers only ----------
     "label" is optional small text under the numbers. Leave "" to show numbers only. */
  why: [
    { kicker: "Why pensions", parts: [ { n: "10.4 crore" }, { arrow: true }, { n: "23 crore" } ], label: "" },
    { kicker: "Why pensions", parts: [ { n: "22 crore" }, { vs: true }, { n: "7.2 lakh" }, { n: "~4%", accent: true } ], label: "" },
    { kicker: "Why pensions", parts: [ { n: "68.7 lakh" }, { n: "82.1 lakh" }, { n: "1.5 crore", accent: true } ], label: "" }
  ],

  /* ---------- PART 1: CURRENT WEBSITE AUDIT ----------
     Circle coordinates are % of the screenshot: cx, cy = centre; rx, ry = radius.
     lx, ly = where the label sits (% of screenshot; can go below 0 or above 100 to sit outside).
     Circles pop in one per scroll. */
  auditIntro: { kicker: "Part 01", title: "The service today", sub: "SBI Pension Funds · website audit" },

  audit: [
    { stage: "1 · Arriving", id: "01", name: "Landing pop-up", img: "assets/screens/01_landing_popup.png", device: "desktop",
      notes: [
        { cx: 50, cy: 50, rx: 23, ry: 47, text: "Promo pop-up blocks the homepage", lx: 104, ly: 30 },
        { cx: 70.5, cy: 8.5, rx: 3, ry: 4.5, text: "Tiny close button", lx: 104, ly: 8 },
        { cx: 2.5, cy: 64, rx: 3, ry: 6, text: "Carousel keeps moving behind it", lx: -4, ly: 88 }
      ] },
    { stage: "1 · Arriving", id: "02", name: "Home carousel", img: "assets/screens/02_home_carousel.png", device: "desktop",
      notes: [
        { cx: 25, cy: 33, rx: 22, ry: 13, text: "Homepage sells agent jobs", lx: -4, ly: 60 },
        { cx: 50.5, cy: 91.5, rx: 19, ry: 5, text: "Three CTAs, no guidance", lx: 104, ly: 84 },
        { cx: 56.5, cy: 3, rx: 4, ry: 3, text: "Contact loops back", lx: 104, ly: 10 }
      ] },
    { stage: "2 · Trying to act", id: "03", name: "Open NPS A/C", img: "assets/screens/03_open_nps_modal.png", device: "desktop",
      notes: [
        { cx: 50, cy: 35, rx: 20, ry: 9.5, text: "Personal data before any explanation", lx: -4, ly: 30 },
        { cx: 48.5, cy: 48.5, rx: 18.5, ry: 4.5, text: "CAMS / KFintech / Protean?", lx: 104, ly: 50 }
      ] },
    { stage: "2 · Trying to act", id: "04", name: "Make NPS contribution", img: "assets/screens/04_make_contrib_modal.png", device: "desktop",
      notes: [
        { cx: 50, cy: 45.5, rx: 20, ry: 6, text: "Pick a CRA just to pay", lx: 104, ly: 40 },
        { cx: 50, cy: 56, rx: 18, ry: 4, text: "No hint which one holds my account", lx: -4, ly: 70 }
      ] },
    { stage: "3 · My scheme & leaving", id: "05", name: "Government NPS", img: "assets/screens/05_govt_nps.png", device: "desktop",
      notes: [
        { cx: 70, cy: 50, rx: 27, ry: 21, text: "Stock photo, no information", lx: 104, ly: 40 },
        { cx: 50, cy: 89.5, rx: 14, ry: 4, text: "Title repeated", lx: -4, ly: 75 },
        { cx: 69.5, cy: 9.5, rx: 5.5, ry: 3, text: "Open A/C pushed on existing members", lx: 104, ly: 12 }
      ] },
    { stage: "3 · My scheme & leaving", id: "11", name: "Exit from NPS", img: "assets/screens/11_exit_nps.png", device: "desktop",
      notes: [
        { cx: 50, cy: 93.5, rx: 19, ry: 4.5, text: "Sales bar floats over exit rules", lx: 104, ly: 80 }
      ] },
    { stage: "4 · Planning", id: "10", name: "Pension projector", img: "assets/screens/10_pension_projector.png", device: "desktop",
      notes: [
        { cx: 25.5, cy: 43, rx: 4, ry: 7, text: "Slider values overlap labels", lx: -4, ly: 35 },
        { cx: 76, cy: 72, rx: 9, ry: 6, text: "₹76.71 Cr — means nothing", lx: 104, ly: 60 }
      ] },
    { stage: "4 · When something goes wrong", id: "08", name: "Grievance redressal", img: "assets/screens/08_grievance_redressal.png", device: "desktop",
      notes: [
        { cx: 50, cy: 57, rx: 47, ry: 19, text: "A static list of officers. No way to file or track", lx: 50, ly: 108 }
      ] },
    { stage: "5 · Language & device", id: "12", name: "Hindi version", img: "assets/screens/12_hindi_version.png", device: "desktop",
      notes: [
        { cx: 79, cy: 3, rx: 11, ry: 3.5, text: "Accessibility controls stay in English", lx: 104, ly: 10 },
        { cx: 36, cy: 48, rx: 33, ry: 9, text: "Literal machine translation", lx: -4, ly: 70 }
      ] },
    { stage: "5 · Language & device", id: "13", name: "Mobile pop-up", img: "assets/screens/13_mobile_popup.png", device: "mobile",
      notes: [
        { cx: 50, cy: 50, rx: 47, ry: 48, text: "Pop-up takes the whole screen", lx: 125, ly: 40 },
        { cx: 94, cy: 2.5, rx: 6, ry: 3, text: "Close button off the edge", lx: 125, ly: 6 }
      ] },
    { stage: "5 · Language & device", id: "14", name: "Mobile home", img: "assets/screens/14_mobile_home.png", device: "mobile",
      notes: [
        { cx: 50, cy: 58, rx: 49, ry: 10, text: "Arrows overlap the content", lx: -25, ly: 50 },
        { cx: 73, cy: 94, rx: 22, ry: 5, text: "Floating buttons cover the page", lx: 125, ly: 90 }
      ] }
  ],

  /* ---------- PART 2: THE RESEARCH BOARD ----------
     The FigJam board screenshot is the zoom canvas.
     Rects are in the coordinates of the 2576 × 1013 reference screenshot [x, y, w, h].
     If you export a sharper board (recommended: FigJam → Export → PNG at 4x, same crop),
     just replace assets/board.png. The rects scale automatically. */
  board: {
    img: "assets/board.png",
    ref: [2576, 1013],
    title: "The Research Board",
    stats: [
      { n: 9, label: "interviews" },
      { n: 6, label: "personas" },
      { n: 5, label: "journey maps" },
      { n: 4, label: "service blueprints" }
    ]
  },

  /* Each beat zooms into one area of the board and shows a magnifier + speech bubble.
     act 1 = zoom out to the full board between beats (research magnitude).
     act 2 = glide straight from beat to beat (the solution). */
  beats: [
    { act: 1, kicker: "01", title: "Context",              rect: [55, 110, 430, 245] },   // P1–P9 interview post-its
    { act: 1, kicker: "02", title: "The Paper Trail",      rect: [690, 115, 410, 135] },  // journey map (persona 1)
    { act: 1, kicker: "03", title: "Waiting in the Dark",  rect: [1125, 315, 555, 88] },  // service blueprint with friction points
    { act: 1, kicker: "04", title: "The November Ritual",  rect: [55, 365, 405, 232] },   // affinity maps
    { act: 1, kicker: "05", title: "Who We Designed For",  rect: [530, 115, 145, 312] },  // personas 1–3
    { act: 2, kicker: "06", title: "Introducing Nivritti", rect: [1000, 558, 268, 128] }, // ideation + hmw
    { act: 2, kicker: "07", title: "Ideal Segment A & B",  rect: [692, 355, 232, 115] },  // ideal journey map
    { act: 2, kicker: "08", title: "Ideal Segment C",      rect: [692, 490, 232, 145] },  // ideal journey map
    { act: 2, kicker: "09", title: "Ideal Segment D",      rect: [1125, 425, 488, 82] },  // service blueprint ideal
    { act: 2, kicker: "10", title: "The Prototype Film",   rect: [2348, 345, 228, 140], film: true } // ideal journey map (right)
  ],

  /* Shot list for the Prototype Film beat, read from data/film-assets.csv */
  filmCsv: "data/film-assets.csv",
  /* Copy of the CSV, used if the page is opened straight from disk (browsers block fetch there) */
  filmFallback: [
    ["Avani Tejasvi", "Universal application form / form-merging animation — Shot 04"],
    ["Keyara Fernandes", "Life certificate camp SMS — Shot 12"],
    ["Keyara Fernandes", "Payment timeline — Shot 10"],
    ["Keyara Fernandes", "Bank SMS / checklist — Shot 12–13"],
    ["Keyara Fernandes", "Pension received SMS — Shot 11"],
    ["Keyara Fernandes", "Pension order — Shot 08"],
    ["Keyara Fernandes", "Digital service record screen — Shot 03"],
    ["Swaroop Sunil", "Additional filming / time-jump coordination"]
  ],

  closing: { line: "Har Kadam, Aapke Saang.", name: "Nivritti" }
};
