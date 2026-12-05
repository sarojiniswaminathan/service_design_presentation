/* ============================================================
   NIVRITTI PRESENTATION: ALL CONTENT LIVES HERE
   Edit this file to change text, numbers, circles or zoom targets.
   ============================================================ */

window.DECK = {

  logo: "assets/logo/nivritti-logo.png",

  /* ---------- CONTEXT NUMBERS ----------
     Each number has a caption underneath. "source" shows small at the bottom. */
  why: [
    {
      kicker: "India is ageing",
      parts: [
        { n: "10.4 crore", cap: "Indians aged 60+ in 2011" },
        { arrow: true },
        { n: "23 crore", cap: "projected by 2036", accent: true }
      ],
      source: "Census 2011 · Technical Group on Population Projections (2020)"
    },
    {
      kicker: "ADD CONTEXT FOR THESE NUMBERS",            // <-- edit in js/data.js
      parts: [
        { n: "22 crore", cap: "caption needed" },
        { vs: true },
        { n: "7.2 lakh", cap: "caption needed" },
        { n: "~4%", cap: "caption needed", accent: true }
      ],
      source: ""
    },
    {
      kicker: "Who depends on a pension process",
      parts: [
        { n: "68.7 lakh", cap: "central government pensioners" },
        { plus: true },
        { n: "82.1 lakh", cap: "EPS-95 (EPFO) pensioners" },
        { eq: true },
        { n: "1.5 crore", cap: "people relying on a pension being paid on time", accent: true }
      ],
      source: "Dept. of Pension & Pensioners' Welfare · EPFO dashboard"
    }
  ],

  /* ---------- PART 1: CURRENT WEBSITE AUDIT ----------
     Circle coordinates are % of the screenshot: cx, cy = centre; rx, ry = radius.
     lx, ly = where the label sits. Circles pop in one per scroll. */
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

  /* ---------- PART 2: THE SERVICE MAP ----------
     All coordinates are pixels on the full FigJam export (Service_Design.jpg, 32768 × 24612).
     The board is split into image tiles so the browser can zoom into it sharply. */
  board: {
    tiles: [
      { src: "assets/board/overview.jpg",   x: 1800,  y: 0,    w: 30968, h: 9920 },
      { src: "assets/board/blueprints.jpg", x: 11136, y: 2944, w: 5438,  h: 3768 },
      { src: "assets/board/friction1.jpg",  x: 11296, y: 4784, w: 2309,  h: 851 },
      { src: "assets/board/friction2.jpg",  x: 13568, y: 4784, w: 2309,  h: 851 },
      { src: "assets/board/ideal1.jpg",     x: 11296, y: 5664, w: 2039,  h: 802 },
      { src: "assets/board/ideal2.jpg",     x: 13296, y: 5664, w: 2039,  h: 802 }
    ],
    overview:  { rect: [1800, 0, 30968, 9920],    label: "Our research board" },
    current:   { rect: [11296, 4784, 4581, 851],  label: "Current service blueprint · the blue notes are friction points" },
    ideal:     { rect: [11296, 5664, 4039, 802],  label: "Ideal service blueprint" }
  },

  /* ---------- THE THREE BUCKETS ---------- */
  buckets: [
    { id: "access", name: "Accessibility", color: "#178A43" },
    { id: "comm",   name: "Communication", sub: "support system", color: "#F89939" },
    { id: "trans",  name: "Transparency",  sub: "of process", color: "#233E92" }
  ],

  /* ---------- ISSUES (max 3–4 per bucket) ----------
     at: [x, y] centre of the friction sticky on the full board.
     sticky: wording on the board. title/why: what you say. fix: what Nivritti changes (ideal blueprint). */
  issues: [
    { bucket: "access", at: [11611, 4988], stage: "Knowing what to expect",
      sticky: "Lack of resources and digital literacy",
      title: "The process assumes digital skills",
      why: "Clerks, portals and forms expect retirees to be comfortable online. Many aren't, and there is no assisted route.",
      fix: "A help desk or kiosk for assisted users, for anyone who isn't online." },
    { bucket: "access", at: [12300, 5035], stage: "Service check",
      sticky: "Travel and confirmation could take several trips",
      title: "Every step means another trip",
      why: "Forms, photos and bank details go in separately, and confirming each one can mean another journey to an office.",
      fix: "One form replaces the SA, joint photo, spouse and bank details. No repeat trips." },
    { bucket: "access", at: [14081, 5076], stage: "Giving the life certificate",
      sticky: "Biometric authentication may fail due to worn fingerprints, technical issues or machine errors",
      title: "The life certificate shuts people out",
      why: "Worn fingerprints, failed face scans, online slot booking and apps that don't run on old phones can all block the yearly proof of life.",
      fix: "Face or biometric options, plus a doorstep service." },

    { bucket: "comm", at: [11543, 5063], stage: "Knowing what to expect",
      sticky: "Information gap",
      title: "Nobody tells you what's coming",
      why: "Retirement starts with an information gap. The employee has to find out what to do, and when, on their own.",
      fix: "The process starts itself: HRMS opens the case, an SMS and checklist go out, then one orientation call." },
    { bucket: "comm", at: [12370, 5166], stage: "Service check",
      sticky: "No designated POC to go to for information — left waiting in the dark",
      title: "No one to ask",
      why: "Employees make repeated follow-ups because no single person is responsible for their case.",
      fix: "A named case officer who updates the pensioner and handles follow-ups." },
    { bucket: "comm", at: [13861, 5170], stage: "Reminder for life certificate",
      sticky: "No reminder system actively exists — dependent pensioners may not be able to come",
      title: "Reminders don't reach people",
      why: "There is no active reminder for the yearly life certificate, and text reminders get missed if the number has changed.",
      fix: "Reminders 30 and 7 days before, a call in the pensioner's language, a family member in the loop, and ASHA workers spreading the word." },

    { bucket: "trans", at: [12711, 5080], stage: "Waiting for accounts to be processed",
      sticky: "Pensioner does not know what is happening with their paperwork",
      title: "Paperwork disappears into a black box",
      why: "Once the file leaves for the AG office, the pensioner can't see where it is or what is holding it up.",
      fix: "A live status page and milestone SMS. Status can be checked any time." },
    { bucket: "trans", at: [13357, 5303], stage: "Commutation after PPO + AG authority",
      sticky: "Sometimes why pension is not approved is unclear",
      title: "Rejections come without reasons",
      why: "When a pension isn't approved, the reason is often unclear, so the pensioner can't fix the problem.",
      fix: "A reason code if not approved, and plain-language reasons if delayed." },
    { bucket: "trans", at: [13560, 5160], stage: "Checking for first credit",
      sticky: "No clarity on when the first pension will be credited",
      title: "When will the money arrive?",
      why: "There is no clear date for the first pension, and the DA and commutation cut are hard to understand.",
      fix: "A fixed payment timeline, and a digital PPO whose breakup explains DA and the commutation cut." }
  ],

  summary: { kicker: "What we're fixing", title: "Nine friction points, three buckets" },
  fixIntro: "How Nivritti fixes it",

  /* Shot list for the Prototype Film, read from data/film-assets.csv */
  film: { kicker: "Next", title: "The prototype film" },
  filmCsv: "data/film-assets.csv",
  filmFallback: [
    ["Avani Tejasvi", "Universal application form / form-merging animation — Shot 04"],
    ["Keyara Fernandes", "Life certificate camp SMS — Shot 12"],
    ["Keyara Fernandes", "Payment timeline — Shot 10"],
    ["Keyara Fernandes", "Bank SMS / checklist — Shot 12–13"],
    ["Keyara Fernandes", "Pension received SMS — Shot 11"],
    ["Keyara Fernandes", "Pension order — Shot 08"],
    ["Keyara Fernandes", "Digital service record screen — Shot 03"],
    ["Swaroop Sunil", "Additional filming / time-jump coordination"]
  ]
};
