/* Nivritti presentation engine. Content lives in data.js. */
(() => {
  "use strict";
  const D = window.DECK;
  const $ = (id) => document.getElementById(id);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ------------------------------------------------------------
     1. Build the step list
     ------------------------------------------------------------ */
  const steps = [];
  steps.push({ type: "title" });
  D.why.forEach((w, i) => steps.push({ type: "card", mode: "why", i }));
  steps.push({ type: "card", mode: "intro" });
  D.audit.forEach((scr, s) => {
    for (let k = 0; k <= scr.notes.length; k++) steps.push({ type: "audit", s, k });
  });
  steps.push({ type: "board", view: "overview", entry: true });
  D.beats.forEach((b, i) => {
    steps.push({ type: "board", view: "focus", beat: i });
    const next = D.beats[i + 1];
    if (b.act === 1 && next && next.act === 1) steps.push({ type: "board", view: "overview" });
  });
  steps.push({ type: "board", view: "closing" });

  /* ------------------------------------------------------------
     2. Static content
     ------------------------------------------------------------ */
  $("t-kicker").textContent = D.title.kicker;
  $("t-name").textContent = D.title.name;
  $("t-deva").textContent = D.title.devanagari;
  $("t-tag").textContent = D.title.tagline;
  $("cl-name").textContent = D.closing.name;
  $("cl-line").textContent = D.closing.line;

  const banner = $("board-banner");
  banner.innerHTML = `<span class="bt">${D.board.title}</span>` +
    D.board.stats.map((s) => `<span class="st"><b data-n="${s.n}">0</b>${s.label}</span>`).join("");
  let bannerCounted = false;
  function countBanner() {
    if (bannerCounted) return; bannerCounted = true;
    banner.querySelectorAll("b").forEach((el) => {
      const n = +el.dataset.n, t0 = performance.now(), dur = reduceMotion ? 1 : 1200;
      const tick = (now) => {
        const p = clamp((now - t0) / dur, 0, 1);
        el.textContent = Math.round(n * ease(p)).toLocaleString("en-IN");
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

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
      return {
        who: (who || "").trim(),
        what: (what || "").replace(/\s*[—-]\s*Shot\s*[\d–-]+\s*$/i, "").trim(),
        shot: m ? m[1] : "",
        order: m ? parseFloat(m[1]) : 999
      };
    }).sort((a, b) => a.order - b.order);
    $("b-film").innerHTML = items.map((it, i) =>
      `<li style="animation-delay:${.15 + i * .07}s"><span class="shotno">${it.shot ? "Shot " + it.shot : "+"}</span>` +
      `<span>${it.what}</span><span class="who">${it.who}</span></li>`).join("");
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
     4. Cards (why-pension numbers, section intro)
     ------------------------------------------------------------ */
  function showCard(step) {
    const body = $("c-body");
    body.classList.remove("in"); void body.offsetWidth;
    if (step.mode === "why") {
      const w = D.why[step.i];
      $("c-kicker").textContent = w.kicker;
      let d = 0;
      body.innerHTML = w.parts.map((p) => {
        d += .14;
        if (p.arrow) return `<span class="sep" style="animation-delay:${d}s">→</span>`;
        if (p.vs) return `<span class="sep" style="animation-delay:${d}s">vs</span>`;
        return `<span class="num${p.accent ? " accent" : ""}" style="animation-delay:${d}s">${p.n}</span>`;
      }).join("");
      $("c-label").textContent = w.label || "";
    } else {
      $("c-kicker").textContent = D.auditIntro.kicker;
      body.innerHTML = `<span class="title">${D.auditIntro.title}</span><span class="sub" style="animation-delay:.25s">${D.auditIntro.sub}</span>`;
      $("c-label").textContent = "";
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
    D.audit.forEach((scr, s) => {
      const el = document.createElement("div"); el.className = "shot";
      const frame = document.createElement("div"); frame.className = "frame " + scr.device;
      const img = new Image(); img.src = scr.img; img.alt = `${scr.name}: screenshot of the SBI Pension Funds website`;
      frame.appendChild(img); el.appendChild(frame); auditStage.appendChild(el);

      // Size the image box to fit, leaving room for labels at the sides
      let iw, ih;
      if (scr.device === "desktop") {
        const ar = 1.6;
        iw = Math.min(W * .62, (H * .9 - 30) * ar); ih = iw / ar;
      } else {
        const ar = 237 / 512;
        ih = Math.min(H * .94 - 20, 820); iw = ih * ar;
      }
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
        // leader line from the ellipse edge toward the label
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
        const el2 = document.createElementNS(SVGNS, "ellipse");
        el2.setAttribute("cx", cx); el2.setAttribute("cy", cy); el2.setAttribute("rx", rx); el2.setAttribute("ry", ry);
        el2.setAttribute("pathLength", "1");
        el2.setAttribute("transform", `rotate(${(i % 2 ? 2.5 : -3)} ${cx} ${cy})`);
        el2.style.strokeDasharray = "1.08 1"; el2.style.strokeDashoffset = "1.08";
        el2.style.transition = "stroke-dashoffset .7s cubic-bezier(.65,0,.35,1)";
        g.appendChild(el2); svg.appendChild(g);
        marks.push({ g, ell: el2 });

        const note = document.createElement("div"); note.className = "note"; note.textContent = n.text;
        const tx = n.lx > 100 ? "0%" : n.lx < 0 ? "-100%" : "-50%";
        note.style.left = lx + "px"; note.style.top = ly + "px";
        note.style.setProperty("--tx", tx);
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
      sh.notes.forEach((n, i) => {
        const on = i < k;
        n.classList.toggle("on", on);
        n.classList.toggle("old", on && i < k - 1);
      });
    });
  }

  /* ------------------------------------------------------------
     6. Research board camera
     ------------------------------------------------------------ */
  const canvas = $("board-canvas"), ctx = canvas.getContext("2d");
  const boardImg = new Image(); boardImg.src = D.board.img;
  let VW = innerWidth, VH = innerHeight, DPR = 1;
  let IW = 1, IH = 1, FX = 1, FY = 1;
  boardImg.onload = () => {
    IW = boardImg.naturalWidth; IH = boardImg.naturalHeight;
    FX = IW / D.board.ref[0]; FY = IH / D.board.ref[1];
    if (currentStep && currentStep.type === "board") { cam = targetCam(currentStep); }
    requestDraw();
  };
  const rectOf = (beat) => { const [x, y, w, h] = D.beats[beat].rect; return { x: x * FX, y: y * FY, w: w * FX, h: h * FY }; };

  function overviewCam() {
    const s = Math.min(VW * .94 / IW, VH * .8 / IH);
    return { x: IW / 2, y: IH / 2 - (VH * .035) / s, s };
  }
  const FOCUS_X = () => (VW < 760 ? .5 : .34);
  function focusCam(beat) {
    const r = rectOf(beat);
    const s = Math.min((VW * (VW < 760 ? .8 : .46)) / r.w, (VH * .5) / r.h);
    return { x: r.x + r.w / 2 + (VW / 2 - VW * FOCUS_X()) / s, y: r.y + r.h / 2 + (VW < 760 ? VH * .12 / s : 0), s };
  }
  function targetCam(step) {
    return step.view === "focus" ? focusCam(step.beat) : overviewCam();
  }

  let cam = { x: 0, y: 0, s: 1 };
  let tween = null;          // camera tween
  let focus = { beat: -1, amt: 0, from: 0, to: 0, t0: 0, dur: 1 }; // magnifier
  let closingAmt = { v: 0, to: 0 };
  let drawPending = false;

  function startTween(to, dur, arc) {
    tween = { from: { ...cam }, to, t0: performance.now(), dur: reduceMotion ? 250 : dur, arc };
    requestDraw();
  }
  function setFocus(beat, on, delay) {
    const now = performance.now();
    if (on) focus.beat = beat;
    focus.from = focus.amt; focus.to = on ? 1 : 0;
    focus.t0 = now + (delay || 0); focus.dur = on ? 650 : 280;
    requestDraw();
  }

  function worldToScreen(x, y) { return [(x - cam.x) * cam.s + VW / 2, (y - cam.y) * cam.s + VH / 2]; }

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
      if (p >= 1) { tween = null; onArrive(); } else more = true;
    }
    if (now >= focus.t0) {
      const p = clamp((now - focus.t0) / focus.dur, 0, 1);
      focus.amt = lerp(focus.from, focus.to, ease(p));
      if (p < 1) more = true;
    } else more = true;
    const cd = closingAmt.to - closingAmt.v;
    if (Math.abs(cd) > .002) { closingAmt.v += cd * .06; more = true; } else closingAmt.v = closingAmt.to;
    draw();
    positionBubble();
    if (more) requestDraw();
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = "#F4F4F4"; ctx.fillRect(0, 0, VW, VH);
    if (!boardImg.complete || !boardImg.naturalWidth) return;
    const [x0, y0] = worldToScreen(0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.save();
    ctx.shadowColor = "rgba(22,33,61,.12)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
    ctx.drawImage(boardImg, x0, y0, IW * cam.s, IH * cam.s);
    ctx.restore();

    // Magnifier
    if (focus.beat >= 0 && focus.amt > .001) {
      const r = rectOf(focus.beat), a = focus.amt;
      const [cx, cy] = worldToScreen(r.x + r.w / 2, r.y + r.h / 2);
      const R = (Math.max(r.w, r.h) * cam.s) / 2 * 1.02 + 22;
      const rr = R * (.75 + .25 * a);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, VW, VH); ctx.arc(cx, cy, rr, 0, Math.PI * 2, true);
      ctx.fillStyle = `rgba(250,247,242,${.82 * a})`; ctx.fill("evenodd");
      // glass sheen
      const g = ctx.createRadialGradient(cx - rr * .4, cy - rr * .45, 0, cx, cy, rr);
      g.addColorStop(0, `rgba(255,255,255,${.22 * a})`); g.addColorStop(.6, "rgba(255,255,255,0)");
      g.addColorStop(1, `rgba(27,54,123,${.08 * a})`);
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      // handle
      ctx.globalAlpha = a; ctx.lineCap = "round";
      const hx = cx + Math.cos(Math.PI / 4) * rr, hy = cy + Math.sin(Math.PI / 4) * rr;
      const hl = Math.min(rr * .55, 150);
      ctx.strokeStyle = "#16213D"; ctx.lineWidth = Math.max(10, rr * .07);
      ctx.beginPath(); ctx.moveTo(hx + 4, hy + 4); ctx.lineTo(hx + hl * .707, hy + hl * .707); ctx.stroke();
      // ring
      ctx.strokeStyle = "#1B367B"; ctx.lineWidth = Math.max(6, rr * .035);
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#F28C28"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, rr - ctx.lineWidth - Math.max(6, rr * .035) / 2, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (closingAmt.v > .001) {
      ctx.fillStyle = `rgba(250,247,242,${.86 * closingAmt.v})`; ctx.fillRect(0, 0, VW, VH);
    }
  }

  /* Speech bubble */
  const bubble = $("bubble"), tail = $("bubble-tail"), tailPath = tail.querySelector("path");
  let bubbleBeat = -1;
  function showBubble(beat) {
    const b = D.beats[beat];
    bubbleBeat = beat;
    $("b-kicker").textContent = b.kicker;
    $("b-title").textContent = b.title;
    $("b-film").classList.toggle("show", !!b.film);
    bubble.classList.remove("on"); void bubble.offsetWidth;
    positionBubble();
    bubble.classList.add("on");
  }
  function hideBubble() { bubble.classList.remove("on"); }
  function positionBubble() {
    if (bubbleBeat < 0 || focus.beat < 0) return;
    const r = rectOf(focus.beat);
    const [cx, cy] = worldToScreen(r.x + r.w / 2, r.y + r.h / 2);
    const R = (Math.max(r.w, r.h) * cam.s) / 2 * 1.02 + 22;
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
    let bx, by, flip = false;
    if (VW < 760) { bx = (VW - bw) / 2; by = clamp(cy - R - bh - 50, 16, VH - bh - 16); }
    else {
      bx = cx + R + 70;
      if (bx + bw > VW - 24) { bx = cx - R - 70 - bw; flip = true; }
      bx = clamp(bx, 16, VW - bw - 16);
      by = clamp(cy - bh / 2 - 30, 16, VH - bh - 16);
    }
    bubble.classList.toggle("flip", flip);
    bubble.style.left = bx + "px"; bubble.style.top = by + "px";
    // tail: triangle from bubble edge toward ring edge
    const ax = flip ? bw : 0, ay = clamp(cy - by, 30, bh - 30);
    const dx = cx - (bx + ax), dy = cy - (by + ay), d = Math.hypot(dx, dy) || 1;
    const tx = ax + dx / d * (d - R - 8), ty = ay + dy / d * (d - R - 8);
    Object.assign(tail.style, { left: 0, top: 0, width: bw + "px", height: bh + "px" });
    tailPath.setAttribute("d", `M${ax} ${ay - 16} L${tx} ${ty} L${ax} ${ay + 16} Z`);
  }

  let pendingArrive = null;
  function onArrive() { if (pendingArrive) { const f = pendingArrive; pendingArrive = null; f(); } }

  function showBoard(step, prev, dir) {
    const enteringBoard = !prev || prev.type !== "board";
    banner.classList.toggle("on", step.view === "overview");
    if (step.view === "overview") countBanner();
    $("closing").classList.toggle("on", step.view === "closing");
    closingAmt.to = step.view === "closing" ? 1 : 0;

    if (enteringBoard) {
      // Arrive zoomed deep into the journey map, then pull back to show the whole board
      if (step.view === "overview" && dir >= 0) {
        const fc = focusCam(1); cam = { ...fc, s: fc.s * 1.6 };
        startTween(overviewCam(), 2200, 0);
      } else { cam = targetCam(step); requestDraw(); }
    }

    if (step.view === "focus") {
      const leavingFocus = prev && prev.type === "board" && prev.view === "focus" && prev.beat !== step.beat;
      hideBubble();
      if (leavingFocus) setFocus(prev.beat, false);
      const go = () => {
        const to = focusCam(step.beat);
        if (enteringBoard) { cam = to; }
        const glide = prev && prev.type === "board" && prev.view === "focus";
        const dist = Math.hypot(to.x - cam.x, to.y - cam.y) * Math.min(cam.s, to.s) / VW;
        startTween(to, glide ? 1700 : 1400, glide ? Math.log(1 + clamp(dist, 0, 2.2)) : 0);
        pendingArrive = () => { setFocus(step.beat, true, 0); setTimeout(() => showBubble(step.beat), 260); };
        if (enteringBoard) { tween = null; onArrive(); }
      };
      if (leavingFocus) setTimeout(go, 220); else go();
    } else {
      pendingArrive = null;
      hideBubble(); bubbleBeat = -1;
      if (focus.amt > 0 || focus.to > 0) setFocus(focus.beat, false);
      if (!enteringBoard) startTween(overviewCam(), step.view === "closing" ? 1800 : 1300, 0);
    }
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
    const layerName = st.type;
    setLayer(layerName, dir);
    if (st.type === "card") showCard(st);
    if (st.type === "audit") showAudit(st);
    if (st.type === "board") showBoard(st, prev, dir);
    else { banner.classList.remove("on"); hideBubble(); }

    $("progress-bar").style.width = (i / (steps.length - 1) * 100) + "%";
    $("counter").textContent = `${i + 1} / ${steps.length}`;
    $("hint").classList.toggle("gone", i > 0);
    history.replaceState(null, "", "#" + (i + 1));
  }
  const next = () => go(index + 1, 1), prev = () => go(index - 1, -1);

  // Wheel / trackpad: one step per gesture, ignoring inertia tails
  let acc = 0, lockUntil = 0, lastWheel = 0, gestureUsed = false;
  addEventListener("wheel", (e) => {
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 220) { gestureUsed = false; acc = 0; }
    lastWheel = now;
    if (gestureUsed || now < lockUntil) return;
    acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(acc) > 30) {
      acc > 0 ? next() : prev();
      acc = 0; gestureUsed = true; lockUntil = now + 450;
    }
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
      if (currentStep.type === "board" && !tween) cam = targetCam(currentStep);
    }
    requestDraw();
  }
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
  resize();
  addEventListener("hashchange", () => { const n = parseInt(location.hash.slice(1), 10); if (Number.isFinite(n) && n - 1 !== index) go(n - 1); });
  const start = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(start) ? start - 1 : 0, 1);
})();
