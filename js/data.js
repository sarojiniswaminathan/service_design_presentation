/* ============================================================
   NIVRITTI PRESENTATION: ALL CONTENT LIVES HERE
   Coordinates ([x, y] or [x, y, w, h]) are pixels on the full FigJam
   export Service_Design.jpg (32768 × 24612).
   ============================================================ */

window.DECK = {

  logo: "assets/logo/nivritti-logo.png",
  video: "nivritti-film.mp4",

  /* ---------- OPENING: WHAT IS A PENSION ---------- */
  intro: {
    kicker: "What is a pension?",
    statement: "A regular income after you stop working.",
    sub: "Usually for life, and often for your spouse after you."
  },

  /* ---------- WHY PENSIONS (context numbers) ---------- */
  why: [
    {
      kicker: "India is ageing",
      parts: [
        { n: "8.6%", cap: "of Indians were 60+ in 2011" },
        { arrow: true },
        { n: "10.5%", cap: "in 2022" },
        { arrow: true },
        { n: "14.9%", cap: "projected by 2036", accent: true }
      ],
      source: "Census 2011 · India Ageing Report 2023 (UNFPA, IIPS) · Youth in India 2022 (MoSPI)"
    },
    {
      kicker: "So India chases the one job that comes with a pension",
      parts: [
        { n: "0.3%", cap: "of applications for central government jobs led to a hire (7.2 lakh of 22 crore, 2014–22)", accent: true },
        { sep: "·" },
        { n: "~4%", cap: "of all work in India is a government job" }
      ],
      source: "Government reply in Parliament (Deccan Herald) · Business Today, citing economist Santosh Mehrotra (2024)"
    }
  ],

  /* ---------- THE BOARD: image tiles (coarse first, sharp last) ---------- */
  board: {
    tiles: [
      { src: "assets/board/board.jpg",       x: 7,     y: 110,  w: 45198, h: 11678 },   // new full-board export (base layer)
      { src: "assets/board/research.jpg",    x: 2688,  y: 2608, w: 3636,  h: 4341 },
      { src: "assets/board/people.jpg",      x: 6544,  y: 3024, w: 4783,  h: 2801 },
      { src: "assets/board/blueprints.jpg",  x: 11136, y: 2944, w: 5438,  h: 3768 },
      { src: "assets/board/affinity11.jpg",  x: 2784,  y: 5536, w: 1703,  h: 458 },
      { src: "assets/board/affinity12.jpg",  x: 4448,  y: 5536, w: 1703,  h: 458 },
      { src: "assets/board/affinity21.jpg",  x: 2784,  y: 6384, w: 1703,  h: 458 },
      { src: "assets/board/affinity22.jpg",  x: 4448,  y: 6384, w: 1703,  h: 458 },
      { src: "assets/board/persona1.jpg",    x: 6608,  y: 3248, w: 1178,  h: 819 },
      { src: "assets/board/persona2.jpg",    x: 6608,  y: 4112, w: 1178,  h: 835 },
      { src: "assets/board/persona3.jpg",    x: 6608,  y: 4944, w: 1178,  h: 835 },
      { src: "assets/board/genjourney1.jpg", x: 7888,  y: 4384, w: 1686,  h: 737 },
      { src: "assets/board/genjourney2.jpg", x: 9536,  y: 4384, w: 1686,  h: 737 },
      { src: "assets/board/friction1.jpg",   x: 11296, y: 4784, w: 2309,  h: 851 },
      { src: "assets/board/friction2.jpg",   x: 13568, y: 4784, w: 2309,  h: 851 },
      { src: "assets/board/ideal1.jpg",      x: 11296, y: 5664, w: 2039,  h: 802 },
      { src: "assets/board/ideal2.jpg",      x: 13296, y: 5664, w: 2039,  h: 802 }
    ],
    overview: { rect: [2700, 2800, 42200, 6000], label: "Our research board" },
    current:  { rect: [11296, 4784, 4581, 851], title: "Current service blueprint", sub: "Every blue note is a friction point" },
    ideal:    { rect: [11296, 5664, 4039, 802] }
  },

  /* ---------- INTERVIEWS → INSIGHTS ----------
     Quotes and P-tags checked against data/service-design-board.csv (the FigJam sticky export). */
  research: {
    interviews: { rect: [2818, 2867, 3441, 2310], start: [2851, 3277, 900, 740], label: "9 interviews" },
    affinity:   { rect: [2785, 5489, 3342, 1360], label: "18 insight clusters" },
    insights: [
      { rect: [3472, 5685, 223, 180], bucket: "trans", title: "Waiting and chasing",
        line: "Files sit at the AG office for months. Retirees chase them themselves.",
        quote: "Ridiculous coordination.", by: "P7" },
      { rect: [5190, 5685, 246, 180], bucket: "access", title: "The in-person burden",
        line: "November queues, photocopies, and paid shortcuts like e-Seva.",
        quote: "It's really troublesome submitting the life certificates.", by: "P2" },
      { rect: [3201, 6537, 256, 180], bucket: "comm", title: "Information isn't understanding",
        line: "Circulars, PPOs, helplines, YouTube. Available, but not explained.",
        quote: "Nobody showed me the numbers side by side.", by: "P6" },
      { rect: [3482, 6537, 257, 180], bucket: "comm", title: "Family does the work",
        line: "Paperwork has moved onto children and relatives.",
        quote: "I usually need help from my children for pension-related tasks.", by: "P3" }
    ]
  },

  /* ---------- PERSONAS & GENERALISED JOURNEY ---------- */
  people: {
    overview: { rect: [6619, 3260, 1147, 2523], title: "Three personas" },
    detail: [0, 1],   // which personas get their own slide (0 = Meera, 1 = Lakshmi)
    personas: [
      { rect: [6608, 3248, 1178, 819], emoji: "👵", name: "Meera", age: 72, role: "Long-retired pensioner",
        quote: "I don't mind going to the bank. What I mind is going three times for the same thing.",
        scales: [["Digital confidence", 3], ["Trust in pension offices", 2], ["Physical mobility", 3]],
        total: "7 hours, 2 days, ₹450 for one life certificate" },
      { rect: [6608, 4112, 1178, 835], emoji: "👩", name: "Lakshmi", age: 59, role: "Recently retired govt employee",
        quote: "I know the process. I just want to know where my file is.",
        scales: [["Knowledge of the process", 5], ["Visibility of her file", 1], ["Worry about delays", 4]],
        total: "6 months and a dozen visits to her first pension" },
      { rect: [6608, 4944, 1178, 835], emoji: "👦", name: "Kabir", age: 21, role: "Family caregiver",
        quote: "She's not the one worrying about it. I am.",
        scales: [["Digital confidence", 5], ["Knowledge of pension terms", 2], ["Grandmother's independence", 1]],
        total: "2–3 days for a one-day task" }
    ],
    journey: { rect: [7888, 4384, 3334, 737], label: "Pension journey map, generalised",
      title: "One journey, nine stages",
      phases: [
        ["A", "Working life", "#8B5CF6"], ["B", "Retiring", "#38A3F1"], ["C", "First payments", "#F5821F"],
        ["D", "Living on it", "#3A9B4A"], ["E", "Life certificate", "#E5402E"], ["F", "Getting help", "#2BB3A8"],
        ["G", "Growing older", "#6B6F7B"], ["H", "After a death", "#E8A820"], ["I", "Closing", "#B4237B"]
      ],
      low: ["A", "B", "C", "E"], line: "Where it hurts most: planning, retiring, the first payments and the life certificate." },

    /* phase deep dive: zoom on the phase, then on its lowest point of the "How they feel today" curve */
    phaseDives: [
      { phase: "A", name: "Working life & planning", color: "#8B5CF6", time: "Career → 6 months before",
        stages: [["A1", "Choosing a scheme", 1], ["A2", "Keeping the service record", 1], ["A3", "Knowing what to expect", 1], ["A4", "Getting records right", 2]], rect: [8000, 4544, 290, 500], low: [8253, 4849],
        stage: "A4 · Getting records right", issue: "Mismatches in name, dates and records only surface at claim time",
        improve: "One mismatch checklist, fixed at one desk, years before retirement",
        quote: "Found a wrong date of joining in his service record; fixing it took three weeks.", by: "P6" },
      { phase: "B", name: "Retiring", color: "#38A3F1", time: "6 months before → last day",
        stages: [["B1", "Giving notice", 1], ["B2", "Filling the forms", 1], ["B3", "Service check", 2], ["B4", "No-dues", 2], ["B5", "Verification", 1],
                 ["B6", "One-time choices", 2], ["B7", "File sent", 1], ["B8", "Waiting & chasing", 3], ["B9", "Pension order", 0], ["B10", "Last working day", 1]], rect: [8313, 4544, 721, 500], low: [8858, 4877],
        stage: "B8 · Waiting & chasing", issue: "No status on the file; progress depends on goodwill",
        improve: "A status tracker with a named owner",
        quote: "A file can get stuck with someone who is sitting on the paper.", by: "P1" },
      { phase: "C", name: "First payments", color: "#F5821F", time: "First 3 months",
        stages: [["C1", "Lump sums", 1], ["C2", "Setting up at the bank", 1], ["C3", "First pension", 2], ["C4", "Making sense of the slip", 2], ["C5", "Using the money", 2]], rect: [9062, 4544, 360, 500], low: [9242, 4849],
        stage: "C3 · First pension", issue: "An income gap after the last salary; delays are paid later as arrears",
        improve: "First pension on time, with the date told ahead",
        quote: "I had difficulty receiving my pension within the first two months after retirement.", by: "P3" },
      { phase: "E", name: "Yearly life certificate", color: "#E5402E", time: "Every year",
        stages: [["E1", "Reminder & due date", 2], ["E2", "Choosing how to give it", 2], ["E3", "Getting there", 3], ["E4", "Biometrics", 3], ["E5", "Certificate submitted", 2], ["E6", "Acknowledgement", 3]], rect: [9832, 4544, 433, 500], low: [10084, 4877],
        stage: "E4 · Biometrics", issue: "Fingerprint and face devices fail, and a mismatch means no certificate",
        improve: "Several ways to verify, at one counter",
        quote: "Jeevan Pramaan online is not coming at all.", by: "P2" }
    ]
  },

  /* ---------- BUCKETS (root causes) ---------- */
  buckets: [
    { id: "access", name: "Accessibility", color: "#178A43" },
    { id: "comm",   name: "Communication", sub: "support system", color: "#F89939" },
    { id: "trans",  name: "Transparency",  sub: "of process", color: "#233E92" }
  ],

  /* ---------- TOUCHPOINT GRIEVANCES (the website audit sits here) ---------- */
  touch: { at: [11628, 4958], chip: "Touchpoint: pension portal",
    title: "Government-provided online touchpoints",
    items: [ { icon: "web", name: "Pensioner's Portal" }, { icon: "finger", name: "Jeevan Pramaan" }, { icon: "saathi", name: "SBI's Pension Saathi" } ] },

  /* common problems older users face across these interfaces */
  elderly: {
    title: "Where older users get stuck",
    items: [
      { t: "Jargon, in English first", d: "CRA, PPO, DR: terms nobody explains, and translations that don't read right." },
      { t: "Crowded screens", d: "Pop-ups, banners and small text hide the one thing you came to do." },
      { t: "Biometrics that fail", d: "Dry fingers and poor light make fingerprint and face checks fail." },
      { t: "Built for new phones", d: "Apps that won't run on older phones, so family has to step in." }
    ]
  },

  audit: [
    { stage: "1 · Arriving", id: "01", name: "Landing pop-up", img: "assets/screens/01_landing_popup.png", device: "desktop",
      notes: [
        { cx: 50, cy: 50, rx: 23, ry: 47, text: "A promo pop-up blocks the homepage", lx: 104, ly: 40 }
      ] },
    { stage: "2 · Trying to act", id: "03", name: "Open NPS A/C", img: "assets/screens/03_open_nps_modal.png", device: "desktop",
      notes: [
        { cx: 48.5, cy: 48.5, rx: 18.5, ry: 4.5, text: "CAMS / KFintech / Protean? Jargon with no explanation", lx: 104, ly: 50 }
      ] },
    { stage: "3 · When something goes wrong", id: "08", name: "Grievance redressal", img: "assets/screens/08_grievance_redressal.png", device: "desktop",
      notes: [
        { cx: 50, cy: 57, rx: 47, ry: 19, text: "A static list of officers. No way to file or track", lx: 50, ly: 108 }
      ] },
    { stage: "4 · Language", id: "12", name: "Hindi version", img: "assets/screens/12_hindi_version.png", device: "desktop",
      notes: [
        { cx: 36, cy: 48, rx: 33, ry: 9, text: "Literal machine translation", lx: 104, ly: 48 }
      ] }
  ],

  /* ---------- ISSUES: in blueprint order, left to right ---------- */
  issues: [
    { bucket: "access", at: [11611, 4988], stage: "Knowing what to expect",
      sticky: "Lack of resources and digital literacy",
      title: "It assumes digital skills", why: "No assisted route for retirees who aren't online.",
      fix: "A help desk or kiosk for anyone not online." },
    { bucket: "comm", at: [11543, 5063], stage: "Knowing what to expect",
      sticky: "Information gap",
      title: "Nobody tells you what's coming", why: "You find out what to do, and when, on your own.",
      fix: "The process starts itself: SMS, checklist, one orientation call." },
    { bucket: "access", at: [12300, 5035], stage: "Service check",
      sticky: "Travel and confirmation could take several trips",
      title: "Every step is another trip", why: "Forms, photos and bank details go in separately.",
      fix: "One form for everything. No repeat trips." },
    { bucket: "comm", at: [12370, 5166], stage: "Service check",
      sticky: "No designated POC to go to for information — left waiting in the dark",
      title: "No one to ask", why: "Nobody owns your case, so you keep following up.",
      fix: "A named case officer who updates you." },
    { bucket: "trans", at: [12711, 5080], stage: "Waiting for accounts",
      sticky: "Pensioner does not know what is happening with their paperwork",
      title: "Your file is a black box", why: "No way to see where it is or what's holding it up.",
      fix: "A live status page and milestone SMS." },
    { bucket: "trans", at: [13357, 5303], stage: "Commutation",
      sticky: "Sometimes why pension is not approved is unclear",
      title: "Rejections without reasons", why: "You can't fix what nobody explains.",
      fix: "A reason code, in plain language." },
    { bucket: "trans", at: [13560, 5160], stage: "First credit",
      sticky: "No clarity on when the first pension will be credited",
      title: "When does the money come?", why: "No date for the first pension, and a confusing breakup.",
      fix: "A fixed payment timeline and a clear breakup." },
    { bucket: "comm", at: [13861, 5170], stage: "Life certificate reminder",
      sticky: "No reminder system actively exists — dependent pensioners may not be able to come",
      title: "Reminders don't reach people", why: "No active reminder, and numbers change.",
      fix: "Reminders 30 and 7 days before, a call, and family in the loop." },
    { bucket: "access", at: [14081, 5076], stage: "Giving the life certificate",
      sticky: "Biometric authentication may fail due to worn fingerprints, technical issues or machine errors",
      title: "The life certificate shuts people out", why: "Worn fingerprints, failed scans, apps that won't run.",
      fix: "Face or fingerprint, plus a doorstep visit." }
  ],

  summary: { kicker: "The nine we focused on", title: "Many issues, 3 root causes" },

  /* problem statement: the three highlighted phrases take their bucket's colour */
  problem: {
    kicker: "Problem statement",
    parts: [
      { t: "How might we design a senior-first service design solution for senior citizens in India who are eligible for but struggle to access, understand, or maintain their pension benefits that primarily " },
      { t: "clarifies what they're eligible for", bucket: "trans" },
      { t: ", " },
      { t: "provides someone to turn to for guidance", bucket: "comm" },
      { t: ", and " },
      { t: "reduces the documentation and travel burden that takes a toll on their health", bucket: "access" },
      { t: "?" }
    ]
  },
  fixIntro: "How Nivritti fixes it",
  closing: true
};
