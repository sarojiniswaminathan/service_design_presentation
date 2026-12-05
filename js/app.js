/* Nivritti presentation engine. Content lives in data.js. */
(() => {
  "use strict";
  const D = window.DECK;
  const $ = (id) => document.getElementById(id);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const bucketById = Object.fromEntries(D.buckets.map((b) => [b.id, b]));

  /* ------------------------------------------------------------
     1. Steps
     ------------------------------------------------------------ */
  const steps = [];
  steps.push({ type: "title" });
  D.why.forEach((w, i) => steps.push({ type: "card", mode: "why", i }));
  steps.push({ type: "card", mode: "intro" });
  D.audit.forEach((scr, s) => { for (let k = 0; k <= scr.notes.length; k++) steps.push({ type: "audit", s, k }); });
  steps.push({ type: "board", view: "overview" });
  steps.push({ type: "board", view: "current" });
  const explainIndex = [];
  D.issues.forEach((iss, i) => {
    steps.push({ type: "board", view: "issue", i });
    explainIndex[i] = steps.length;
    steps.push({ type: "board", view: "explain", i });
  });
  steps.push({ type: "board", view: "summary" });
  D.buckets.forEach((b) => steps.push({ type: "board", view: "fix", b: b.id }));
  steps.push({ type: "board", view: "film" });
  steps.push({ type: "board", view: "closing" });

  /* ------------------------------------------------------------
     2. Static content
     ------------------------------------------------------------ */
  $("t-logo").src = D.logo;
  $("cl-logo").src = D.logo;
  $("fm-kicker").textContent = D.film.kicker;
  $("fm-title").textContent = D.film.title;
  $("summary-head").querySelector(".kicker").textContent = D.summary.kicker;
  $("summary-head").querySelector("h2").textContent = D.summary.title;

  /* Film shot list from CSV */
  let filmRows = D.filmFallback.slice();
  function parseCSV(text) {
    const rows = []; let row = [], f = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows.filter((r) => r.some((x) => x.trim()));
  }
  function renderFilm() {
    const items = filmRows.map(([who, what]) => {
      const m = /Shot\s*([\d–-]+)/i.exec(what || "");
      return { who: (who || "").trim(), what: (what || "").replace(/\s*[—-]\s*Shot\s*[\d–-]+\s*$/i, "").trim(),
               shot: m ? m[1] : "", order: m ? parseFloat(m[1]) : 999 };
    }).sort((a, b) => a.order - b.order);
    $("film-list").innerHTML = items.map((it, i) =>
      `<li style="animation-delay:${.15 + i * .06}s"><span class="shotno">${it.shot ? "Shot " + esc(it.shot) : "+"}</span>` +
      `<span>${esc(it.what)}</span><span class="who">${esc(it.who)}</span></li>`).join("");
  }
  renderFilm();
  fetch(D.filmCsv).then((r) => (r.ok ? r.text() : Promise.reject())).then((t) => {
    const rows = parseCSV(t); if (rows.length > 1) { filmRows = rows.slice(1); renderFilm(); }
  }).catch(() => {});

  /* ------------------------------------------------------------
     3. Layers
     ------------------------------------------------------------ */
  const layers = { title: $("layer-title"), card: $("layer-card"), audit: $("layer-audit"), board: $("layer-board") };
  let currentLayer = null;
  function setLayer(name, dir) {
    if (currentLayer === name) return;
    Object.entries(layers).forEach(([k, el]) => {
      if (k === name) { el.classList.remove("leaving-fwd", "leaving-back"); el.classList.add("active"); }
      else if (el.classList.contains("active")) {
        el.classList.remove("active");
        el.classList.add(dir >= 0 ? "leaving-fwd" : "leaving-back");
        setTimeout(() => el.classList.remove("leaving-fwd", "leaving-back"), 900);
      }
    });
    currentLayer = name;
  }

  /* ------------------------------------------------------------
     4. Number cards
     ------------------------------------------------------------ */
  function showCard(step) {
    const body = $("c-body");
    body.classList.remove("in"); void body.offsetWidth;
    if (step.mode === "why") {
      const w = D.why[step.i];
      $("c-kicker").textContent = w.kicker;
      let d = 0;
      body.innerHTML = w.parts.map((p) => {
        d += .16;
        const sep = p.arrow ? "→" : p.vs ? "vs" : p.plus ? "+" : p.eq ? "=" : null;
        if (sep) return `<span class="sep" style="animation-delay:${d}s">${sep}</span>`;
        return `<span class="fig${p.accent ? " accent" : ""}" style="animation-delay:${d}s"><span class="num">${esc(p.n)}</span>` +
               (p.cap ? `<span class="cap">${esc(p.cap)}</span>` : "") + `</span>`;
      }).join("");
      $("c-source").textContent = w.source ? "Source: " + w.source : "";
    } else {
      $("c-kicker").textContent = D.auditIntro.kicker;
      body.innerHTML = `<span class="title">${esc(D.auditIntro.title)}</span><span class="sub" style="animation-delay:.25s">${esc(D.auditIntro.sub)}</span>`;
      $("c-source").textContent = "";
    }
    requestAnimationFrame(() => body.classList.add("in"));
  }

  /* ------------------------------------------------------------
     5. Audit screens with pop-in circles
     ------------------------------------------------------------ */
  const auditStage = $("audit-stage");
  const shots = [];
  const SVGNS = "http://www.w3.org/2000/svg";
  function buildAudit() {
    auditStage.innerHTML = ""; shots.length = 0;
    const W = auditStage.clientWidth, H = auditStage.clientHeight;
    D.audit.forEach((scr) => {
      const el = document.createElement("div"); el.className = "shot";
      const frame = document.createElement("div"); frame.className = "frame " + scr.device;
      const img = new Image(); img.src = scr.img; img.alt = `${scr.name}: screenshot of the SBI Pension Funds website`;
      frame.appendChild(img); el.appendChild(frame); auditStage.appendChild(el);
      let iw, ih;
      if (scr.device === "desktop") { const ar = 1.6; iw = Math.min(W * .62, (H * .9 - 30) * ar); ih = iw / ar; }
      else { const ar = 237 / 512; ih = Math.min(H * .94 - 20, 820); iw = ih * ar; }
      img.style.width = iw + "px"; img.style.height = ih + "px";
      const ov = document.createElement("div"); ov.className = "overlay";
      const top = scr.device === "desktop" ? 30 : 10, left = scr.device === "desktop" ? 0 : 10;
      Object.assign(ov.style, { left: left + "px", top: top + "px", width: iw + "px", height: ih + "px" });
      const svg = document.createElementNS(SVGNS, "svg");
      svg.setAttribute("width", iw); svg.setAttribute("height", ih); svg.style.overflow = "visible";
      ov.appendChild(svg); frame.appendChild(ov);
      const marks = [], notes = [];
      scr.notes.forEach((n, i) => {
        const cx = n.cx / 100 * iw, cy = n.cy / 100 * ih, rx = n.rx / 100 * iw + 6, ry = n.ry / 100 * ih + 6;
        const lx = n.lx / 100 * iw, ly = n.ly / 100 * ih;
        const g = document.createElementNS(SVGNS, "g"); g.setAttribute("class", "mark");
        const a = Math.atan2((ly - cy) / ry, (lx - cx) / rx);
        const ex = cx + rx * Math.cos(a), ey = cy + ry * Math.sin(a);
        const inside = n.lx >= 0 && n.lx <= 100 && n.ly >= 0 && n.ly <= 100;
        if (!inside) {
          const line = document.createElementNS(SVGNS, "line");
          let tx = lx, ty = ly;
          if (n.lx > 100) tx = lx - 4; else if (n.lx < 0) tx = lx + 4; else ty = ly - 18;
          line.setAttribute("x1", ex); line.setAttribute("y1", ey); line.setAttribute("x2", tx); line.setAttribute("y2", ty);
          g.appendChild(line);
        }
        const e2 = document.createElementNS(SVGNS, "ellipse");
        e2.setAttribute("cx", cx); e2.setAttribute("cy", cy); e2.setAttribute("rx", rx); e2.setAttribute("ry", ry);
        e2.setAttribute("pathLength", "1");
        e2.setAttribute("transform", `rotate(${(i % 2 ? 2.5 : -3)} ${cx} ${cy})`);
        e2.style.strokeDasharray = "1.08 1"; e2.style.strokeDashoffset = "1.08";
        e2.style.transition = "stroke-dashoffset .7s cubic-bezier(.65,0,.35,1)";
        g.appendChild(e2); svg.appendChild(g);
        marks.push({ g, ell: e2 });
        const note = document.createElement("div"); note.className = "note"; note.textContent = n.text;
        note.style.left = lx + "px"; note.style.top = ly + "px";
        note.style.setProperty("--tx", n.lx > 100 ? "0%" : n.lx < 0 ? "-100%" : "-50%");
        note.classList.add(n.lx < 0 ? "left" : "right");
        ov.appendChild(note); notes.push(note);
      });
      shots.push({ el, marks, notes });
    });
  }
  function showAudit(step) {
    const scr = D.audit[step.s];
    $("a-stage").textContent = scr.stage;
    $("a-name").textContent = `${scr.id} · ${scr.name}`;
    shots.forEach((sh, s) => {
      sh.el.classList.toggle("on", s === step.s);
      sh.el.classList.toggle("past", s < step.s);
      const k = s === step.s ? step.k : s < step.s ? 99 : 0;
      sh.marks.forEach((m, i) => {
        const on = i < k;
        m.g.classList.toggle("on", on);
        m.g.classList.toggle("old", on && s === step.s && i < k - 1);
        m.ell.style.strokeDashoffset = on ? "0" : "1.08";
      });
      sh.notes.forEach((n, i) => { const on = i < k; n.classList.toggle("on", on); n.classList.toggle("old", on && i < k - 1); });
    });
  }

  /* ------------------------------------------------------------
     6. Service map: tiled board + camera
     ------------------------------------------------------------ */
  const canvas = $("board-canvas"), ctx = canvas.getContext("2d");
  let VW = innerWidth, VH = innerHeight, DPR = 1;
  const tiles = D.board.tiles.map((t) => { const img = new Image(); img.onload = requestDraw; img.src = t.src; return { ...t, img }; });

  const BAR = () => (VW < 760 ? 120 : 150);   // space kept free for the bucket bar
  function fitRect([x, y, w, h], reserve = 0, pad = .92) {
    const availH = VH - reserve - 90;
    const s = Math.min(VW * pad / w, availH * pad / h);
    const cyScreen = 70 + availH / 2;
    return { x: x + w / 2, y: y + h / 2 + (VH / 2 - cyScreen) / s, s };
  }
  function pointCam([px, py]) {
    const availH = VH - BAR() - 70;
    const s = Math.min(VW * .62 / 470, availH * .7 / 290);
    const cyScreen = 60 + availH / 2;
    return { x: px, y: py + (VH / 2 - cyScreen) / s, s };
  }
  function camFor(step) {
    switch (step.view) {
      case "overview": case "closing": return fitRect(D.board.overview.rect, 0, .96);
      case "current": case "summary": return fitRect(D.board.current.rect, BAR());
      case "issue": case "explain": return pointCam(D.issues[step.i].at);
      default: return fitRect(D.board.ideal.rect, 0);
    }
  }

  let cam = { x: 0, y: 0, s: 1 }, tween = null, drawPending = false;
  let ring = { at: null, amt: 0, from: 0, to: 0, t0: 0, dur: 1 };

  function startTween(to, dur, arc) {
    tween = { from: { ...cam }, to, t0: performance.now(), dur: reduceMotion ? 250 : dur, arc };
    requestDraw();
  }
  function setRing(at, on, delay) {
    if (on) ring.at = at;
    ring.from = ring.amt; ring.to = on ? 1 : 0;
    ring.t0 = performance.now() + (delay || 0); ring.dur = on ? 500 : 220;
    requestDraw();
  }
  const w2s = (x, y) => [(x - cam.x) * cam.s + VW / 2, (y - cam.y) * cam.s + VH / 2];

  function requestDraw() { if (!drawPending) { drawPending = true; requestAnimationFrame(frame); } }
  function frame(now) {
    drawPending = false;
    let more = false;
    if (tween) {
      const p = clamp((now - tween.t0) / tween.dur, 0, 1), e = ease(p);
      const a = tween.from, b = tween.to;
      let ls = lerp(Math.log(a.s), Math.log(b.s), e);
      if (tween.arc) ls -= tween.arc * Math.sin(Math.PI * e);
      cam = { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), s: Math.exp(ls) };
      if (p >= 1) tween = null; else more = true;
    }
    if (now >= ring.t0) {
      const p = clamp((now - ring.t0) / ring.dur, 0, 1);
      ring.amt = lerp(ring.from, ring.to, ease(p));
      if (p < 1) more = true;
    } else more = true;
    draw();
    if (more) requestDraw();
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = "#F6F6F4"; ctx.fillRect(0, 0, VW, VH);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    tiles.forEach((t, i) => {
      if (!t.img.complete || !t.img.naturalWidth) return;
      const [x, y] = w2s(t.x, t.y), w = t.w * cam.s, h = t.h * cam.s;
      if (x > VW || y > VH || x + w < 0 || y + h < 0) return;
      // finer tiles only matter once we are zoomed in past the overview's own resolution
      if (i > 0 && cam.s < .09) return;
      if (i === 0) { ctx.save(); ctx.shadowColor = "rgba(27,35,64,.10)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; }
      ctx.drawImage(t.img, x, y, w, h);
      if (i === 0) ctx.restore();
    });
    if (ring.at && ring.amt > .001) {
      const [cx, cy] = w2s(ring.at[0], ring.at[1]);
      const r = (44 * cam.s + 14) * (.8 + .2 * ring.amt), a = ring.amt;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, VW, VH); ctx.arc(cx, cy, r, 0, Math.PI * 2, true);
      ctx.fillStyle = `rgba(246,246,244,${.4 * a})`; ctx.fill("evenodd");
      ctx.globalAlpha = a;
      ctx.strokeStyle = "#233E92"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#F89939"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, r - 6, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  /* ---------- Buckets ---------- */
  const bucketRow = $("bucket-row");
  const slotEls = []; // by issue index
  const bucketEls = {};
  D.buckets.forEach((b) => {
    const el = document.createElement("div"); el.className = "bucket"; el.style.setProperty("--c", b.color);
    el.innerHTML = `<div class="bucket-name">${esc(b.name)}${b.sub ? `<small>${esc(b.sub)}</small>` : ""}</div><div class="slots"></div>`;
    const slots = el.querySelector(".slots");
    D.issues.forEach((iss, i) => {
      if (iss.bucket !== b.id) return;
      const s = document.createElement("div"); s.className = "slot"; s.innerHTML = `<span class="t">${esc(iss.title)}</span>`;
      slots.appendChild(s); slotEls[i] = s;
    });
    bucketRow.appendChild(el); bucketEls[b.id] = el;
  });
  function renderBuckets(filled, hotBucket) {
    slotEls.forEach((s, i) => s && s.classList.toggle("full", filled.has(i)));
    Object.entries(bucketEls).forEach(([id, el]) => el.classList.toggle("hot", id === hotBucket));
  }
  function flyToBucket(i, done) {
    const src = $("x-sticky").getBoundingClientRect();
    const dst = slotEls[i].getBoundingClientRect();
    if (!src.width || reduceMotion) { done(); return; }
    const f = document.createElement("div"); f.className = "flyer"; f.textContent = D.issues[i].sticky;
    Object.assign(f.style, { width: src.width + "px", height: src.height + "px", transform: `translate(${src.left}px, ${src.top}px) rotate(-2deg)` });
    $("flyers").appendChild(f);
    const sx = dst.width / src.width, sy = dst.height / src.height;
    f.animate([
      { transform: `translate(${src.left}px, ${src.top}px) rotate(-2deg) scale(1)`, opacity: 1 },
      { transform: `translate(${(src.left + dst.left) / 2}px, ${Math.min(src.top, dst.top) - 40}px) rotate(4deg) scale(${(1 + sx) / 2}, ${(1 + sy) / 2})`, opacity: 1, offset: .45 },
      { transform: `translate(${dst.left}px, ${dst.top}px) rotate(0deg) scale(${sx}, ${sy})`, opacity: .9 }
    ], { duration: 850, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" }).onfinish = () => { f.remove(); done(); };
  }

  /* ---------- Board step ---------- */
  function showBoard(step, prev, dir) {
    const entering = !prev || prev.type !== "board";
    const v = step.view;

    // label / stage chip
    const label = v === "overview" ? D.board.overview.label : (v === "current" ? D.board.current.label : (v === "fix" || v === "film") ? D.board.ideal.label : "");
    $("board-label").textContent = label; $("board-label").classList.toggle("on", !!label && v !== "fix" && v !== "film");
    const chip = $("stage-chip");
    if (v === "issue") { chip.textContent = D.issues[step.i].stage; chip.classList.add("on"); } else chip.classList.remove("on");

    // overlays
    const scrimOn = v === "explain" || v === "summary" || v === "fix" || v === "film";
    $("scrim").classList.toggle("on", scrimOn);
    $("explain").classList.toggle("on", v === "explain");
    $("fixes").classList.toggle("on", v === "fix");
    $("film-card").classList.toggle("on", v === "film");
    $("closing").classList.toggle("on", v === "closing");
    if (v === "closing") $("scrim").classList.add("on");

    if (v === "explain") {
      const iss = D.issues[step.i], b = bucketById[iss.bucket];
      $("x-sticky").textContent = iss.sticky;
      $("x-tag").textContent = b.name; $("x-tag").style.background = b.color;
      $("x-title").textContent = iss.title;
      $("x-why").textContent = iss.why;
      $("x-stage").textContent = "Journey stage: " + iss.stage;
    }
    if (v === "fix") {
      const b = bucketById[step.b];
      $("f-tag").textContent = b.name; $("f-tag").style.background = b.color;
      $("f-title").textContent = D.fixIntro;
      $("f-rows").innerHTML = D.issues.filter((x) => x.bucket === step.b).map((x, k) =>
        `<li style="animation-delay:${.15 + k * .12}s"><span class="was">${esc(x.title)}</span><span class="arrow">→</span><span class="now">${esc(x.fix)}</span></li>`).join("");
      const fx = $("fixes"); fx.classList.remove("on"); void fx.offsetWidth; fx.classList.add("on");
    }

    // buckets
    const showBuckets = ["current", "issue", "explain", "summary"].includes(v);
    const bk = $("buckets");
    bk.classList.toggle("on", showBuckets);
    bk.classList.toggle("big", v === "summary");
    const filled = new Set();
    D.issues.forEach((_, i) => { if (index > explainIndex[i]) filled.add(i); });
    const hot = (v === "issue" || v === "explain") ? D.issues[step.i].bucket : null;
    const flying = prev && prev.view === "explain" && dir > 0 && index === explainIndex[prev.i] + 1 ? prev.i : -1;
    if (flying >= 0) {
      filled.delete(flying);
      renderBuckets(filled, bucketById[D.issues[flying].bucket].id);
      flyToBucket(flying, () => { if (index > explainIndex[flying]) { filled.add(flying); renderBuckets(filled, hot); } });
    } else renderBuckets(filled, hot);

    // ring
    if (v === "issue" || v === "explain") {
      const at = D.issues[step.i].at;
      if (ring.at !== at) { ring.amt = 0; ring.at = at; }
      setRing(at, true, prev && prev.view === "explain" && prev.i === step.i ? 0 : 900);
    } else setRing(null, false);

    // camera
    const to = camFor(step);
    if (entering) {
      if (v === "overview" && dir >= 0) {
        // arrive close on the current blueprint, then pull back to show the whole board
        const near = fitRect(D.board.current.rect, 0); cam = { ...near, s: near.s * 1.2 };
        startTween(to, 2200, 0);
      } else { cam = to; tween = null; requestDraw(); }
      return;
    }
    const same = Math.abs(to.x - cam.x) < 1 && Math.abs(to.y - cam.y) < 1 && Math.abs(to.s / cam.s - 1) < .01;
    if (same) { requestDraw(); return; }
    const bothPoints = (prev.view === "issue" || prev.view === "explain") && (v === "issue" || v === "explain");
    const dist = Math.hypot(to.x - cam.x, to.y - cam.y) * Math.min(cam.s, to.s) / VW;
    const arc = bothPoints ? Math.log(1 + clamp(dist, 0, 1.6)) : 0;
    startTween(to, bothPoints ? 1300 : 1500, arc);
  }

  /* ------------------------------------------------------------
     7. Navigation
     ------------------------------------------------------------ */
  let index = -1, currentStep = null;
  function go(i, dir) {
    i = clamp(i, 0, steps.length - 1);
    if (i === index) return;
    const prev = currentStep; dir = dir ?? (i > index ? 1 : -1);
    index = i; currentStep = steps[i];
    const st = currentStep;
    setLayer(st.type, dir);
    if (st.type === "card") showCard(st);
    if (st.type === "audit") showAudit(st);
    if (st.type === "board") showBoard(st, prev, dir);
    $("progress-bar").style.width = (i / (steps.length - 1) * 100) + "%";
    $("counter").textContent = `${i + 1} / ${steps.length}`;
    $("hint").classList.toggle("gone", i > 0);
    history.replaceState(null, "", "#" + (i + 1));
  }
  const next = () => go(index + 1, 1), prev = () => go(index - 1, -1);

  let acc = 0, lockUntil = 0, lastWheel = 0, gestureUsed = false;
  addEventListener("wheel", (e) => {
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 220) { gestureUsed = false; acc = 0; }
    lastWheel = now;
    if (gestureUsed || now < lockUntil) return;
    acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(acc) > 30) { acc > 0 ? next() : prev(); acc = 0; gestureUsed = true; lockUntil = now + 450; }
  }, { passive: false });

  addEventListener("keydown", (e) => {
    if (["ArrowDown", "ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); next(); }
    else if (["ArrowUp", "ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === "Home") go(0, -1);
    else if (e.key === "End") go(steps.length - 1, 1);
    else if (e.key === "f" || e.key === "F") {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.();
    }
  });

  let touchY = null;
  addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  addEventListener("touchend", (e) => {
    if (touchY == null) return;
    const dy = touchY - e.changedTouches[0].clientY; touchY = null;
    if (Math.abs(dy) > 40) dy > 0 ? next() : prev();
  }, { passive: true });

  /* ------------------------------------------------------------
     8. Resize & start
     ------------------------------------------------------------ */
  function resize() {
    VW = innerWidth; VH = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2);
    canvas.width = VW * DPR; canvas.height = VH * DPR;
    buildAudit();
    if (currentStep) {
      if (currentStep.type === "audit") showAudit(currentStep);
      if (currentStep.type === "board" && !tween) cam = camFor(currentStep);
    }
    requestDraw();
  }
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
  resize();
  addEventListener("hashchange", () => { const n = parseInt(location.hash.slice(1), 10); if (Number.isFinite(n) && n - 1 !== index) go(n - 1); });
  const start = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(start) ? start - 1 : 0, 1);
})();
