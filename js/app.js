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
  const B = (view, extra) => steps.push({ type: "board", view, ...extra });
  steps.push({ type: "card", intro: true });
  D.why.forEach((w, i) => steps.push({ type: "card", i }));
  B("interviews");
  B("affinity");
  D.research.insights.forEach((_, k) => B("insight", { k }));
  B("personas");
  (D.people.detail || D.people.personas.map((_, k) => k)).forEach((k) => B("persona", { k }));
  B("journey");
  B("journeyPop");
  D.people.phaseDives.forEach((_, k) => B("phase", { k }));   // curve + stages only; the text slide (phaseLow) is switched off
  B("current");
  B("touch");
  B("touchSection");
  B("elderly");
  const explainIndex = [];
  D.issues.forEach((_, i) => { B("issue", { i }); explainIndex[i] = steps.length; B("explain", { i }); });
  B("summary");
  B("problem");
  B("video");
  D.buckets.forEach((b) => B("fix", { b: b.id }));
  B("closing");

  /* ------------------------------------------------------------
     2. Static content
     ------------------------------------------------------------ */
  $("cl-logo").src = D.logo;
  $("bp-title").querySelector("h1").textContent = D.board.current.title;
  $("bp-title").querySelector("p").textContent = D.board.current.sub;
  $("summary-head").querySelector(".kicker").textContent = D.summary.kicker;
  $("summary-head").querySelector("h2").textContent = D.summary.title;

  /* ------------------------------------------------------------
     3. Layers
     ------------------------------------------------------------ */
  const layers = { card: $("layer-card"), board: $("layer-board") };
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
    if (step.intro) {
      $("c-kicker").textContent = D.intro.kicker;
      body.innerHTML = `<span class="statement">${esc(D.intro.statement)}</span><span class="statement-sub" style="animation-delay:.25s">${esc(D.intro.sub)}</span>`;
      $("c-source").textContent = "";
      body.classList.add("stack");
      requestAnimationFrame(() => body.classList.add("in"));
      return;
    }
    body.classList.remove("stack");
    const w = D.why[step.i];
    if (w.chart) {
      const c = w.chart;
      $("c-kicker").textContent = w.kicker;
      const colors = []; c.groups.forEach((g) => { for (let k = 0; k < g.dots; k++) colors.push(g.color); });
      let dots = "";
      for (let k = 0; k < 100; k++) {
        const col = k < colors.length ? colors[k] : "";
        dots += `<i style="animation-delay:${(k % 10) * .03 + Math.floor(k / 10) * .05}s${col ? `;--fill:${col};--fd:${1.4 + k * .07}s` : ""}" class="${col ? "hit" : ""}"></i>`;
      }
      body.innerHTML = `<div class="chart"><div class="chart-left"><div class="chart-total"><span class="num">${esc(c.total)}</span><span class="cap">${esc(c.totalCap)}</span></div>` +
        `<div class="dot-grid">${dots}</div></div><div class="chart-right"><span class="num accent-num">${esc(c.head)}</span><span class="cap">${esc(c.headCap)}</span>` +
        `<ul class="legend">${c.groups.map((g) => `<li><b style="background:${g.color}"></b><span><strong>${esc(g.pct)}</strong> ${esc(g.label)}</span></li>`).join("")}</ul></div></div>`;
      $("c-source").textContent = w.source ? "Sources: " + w.source : "";
      requestAnimationFrame(() => body.classList.add("in"));
      return;
    }
    $("c-kicker").textContent = w.kicker;
    let d = 0;
    body.innerHTML = w.parts.map((p) => {
      d += .16;
      const sep = p.arrow ? "→" : p.vs ? "vs" : p.plus ? "+" : p.eq ? "=" : p.sep || null;
      if (sep) return `<span class="sep" style="animation-delay:${d}s">${esc(sep)}</span>`;
      return `<span class="fig${p.accent ? " accent" : ""}" style="animation-delay:${d}s"><span class="num">${esc(p.n)}</span>` +
             (p.cap ? `<span class="cap">${esc(p.cap)}</span>` : "") + `</span>`;
    }).join("");
    $("c-source").textContent = w.source ? "Sources: " + w.source : "";
    requestAnimationFrame(() => body.classList.add("in"));
  }

  /* ------------------------------------------------------------
     5. Website audit (inside a pop-up)
     ------------------------------------------------------------ */
  const auditStage = $("audit-stage");
  const shots = [];
  const SVGNS = "http://www.w3.org/2000/svg";
  function buildAudit() {
    auditStage.innerHTML = ""; shots.length = 0;
    const W = auditStage.clientWidth, H = auditStage.clientHeight;
    if (!W || !H) return;
    D.audit.forEach((scr) => {
      const el = document.createElement("div"); el.className = "shot";
      const frame = document.createElement("div"); frame.className = "frame " + scr.device;
      const img = new Image(); img.src = scr.img; img.alt = `${scr.name}: screenshot of the SBI Pension Funds website`;
      frame.appendChild(img); el.appendChild(frame); auditStage.appendChild(el);
      let iw, ih;
      if (scr.device === "desktop") { const ar = 1.6; iw = Math.min(W * .54, (H * .92 - 30) * ar); ih = iw / ar; }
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
        if (!(n.lx >= 0 && n.lx <= 100 && n.ly >= 0 && n.ly <= 100)) {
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
        ov.appendChild(note); notes.push(note);
      });
      shots.push({ el, marks, notes });
    });
  }
  function showAudit(step) {
    if (!shots.length) buildAudit();
    const scr = D.audit[step.s];
    $("a-stage").textContent = scr.stage;
    $("a-name").textContent = scr.name;
    shots.forEach((sh, s) => {
      sh.el.classList.toggle("on", s === step.s);
      sh.el.classList.toggle("past", s < step.s);
      const k = s === step.s ? step.k : s < step.s ? 99 : 0;
      sh.marks.forEach((m, i) => { const on = i < k; m.g.classList.toggle("on", on); m.ell.style.strokeDashoffset = on ? "0" : "1.08"; });
      sh.notes.forEach((n, i) => n.classList.toggle("on", i < k));
    });
  }

  /* ------------------------------------------------------------
     6. The board: tiles + camera
     ------------------------------------------------------------ */
  const canvas = $("board-canvas"), ctx = canvas.getContext("2d");
  let VW = innerWidth, VH = innerHeight, DPR = 1;
  const tiles = D.board.tiles.map((t) => { const img = new Image(); img.onload = requestDraw; img.src = t.src; return { ...t, img }; });

  const AREA = () => ({ x: 0, y: 70, w: VW, h: VH - 100 });
  const AREA_BP = () => ({ x: 0, y: 80, w: VW, h: VH - 80 - (VW < 760 ? 120 : 140) });
  function fitIn([x, y, w, h], area, pad = .9) {
    const s = Math.min(area.w * pad / w, area.h * pad / h);
    return { x: x + w / 2 + (VW / 2 - (area.x + area.w / 2)) / s, y: y + h / 2 + (VH / 2 - (area.y + area.h / 2)) / s, s };
  }
  const around = ([px, py], w = 470, h = 290) => [px - w / 2, py - h / 2, w, h];
  function camFor(step) {
    switch (step.view) {
      case "overview": case "closing": return fitIn(D.board.overview.rect, AREA(), .96);
      case "interviews": return fitIn(D.research.interviews.rect, AREA());
      case "affinity": return fitIn(D.research.affinity.rect, AREA());
      case "insight": return fitIn(D.research.insights[step.k].rect, AREA(), .8);
      case "personas": return fitIn(D.people.overview.rect, AREA());
      case "persona": return fitIn(D.people.personas[step.k].rect, AREA(), .94);
      case "journey": case "journeyPop": return fitIn(D.people.journey.rect, AREA(), .96);
      case "phase": return fitIn(D.people.phaseDives[step.k].rect, AREA(), .92);
      case "phaseLow": return fitIn(around(D.people.phaseDives[step.k].low, 560, 340), AREA(), 1);
      case "current": case "summary": case "problem": case "video": return fitIn(D.board.current.rect, AREA_BP(), .94);
      case "touch": case "touchSection": case "elderly": return fitIn(around(D.touch.at), AREA_BP(), 1);
      case "issue": case "explain": return fitIn(around(D.issues[step.i].at), AREA_BP(), 1);
      default: return fitIn(D.board.ideal.rect, AREA(), .94);
    }
  }

  let cam = { x: 0, y: 0, s: 1 }, tween = null, drawPending = false, onArrive = null;
  let ring = { at: null, amt: 0, from: 0, to: 0, t0: 0, dur: 1 };
  let spot = { rect: null, amt: 0, from: 0, to: 0, t0: 0, dur: 1 };   // dims everything outside one phase
  function setSpot(rect, on, delay) {
    if (on && spot.rect !== rect) { spot.amt = 0; spot.rect = rect; }
    spot.from = spot.amt; spot.to = on ? 1 : 0;
    spot.t0 = performance.now() + (delay || 0); spot.dur = on ? 600 : 250;
    requestDraw();
  }
  function startTween(to, dur, arc) {
    tween = { from: { ...cam }, to, t0: performance.now(), dur: reduceMotion ? 250 : dur, arc };
    requestDraw();
  }
  function setRing(at, on, delay) {
    if (on && ring.at !== at) { ring.amt = 0; ring.at = at; }
    ring.from = ring.amt; ring.to = on ? 1 : 0;
    ring.t0 = performance.now() + (delay || 0); ring.dur = on ? 500 : 220;
    requestDraw();
  }
  function whenArrived(fn) { if (tween) onArrive = fn; else { onArrive = null; fn(); } }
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
      if (p >= 1) {
        const nx = tween.next; tween = null;
        if (nx) { startTween(nx.to, nx.dur, 0); }
        else if (onArrive) { const f = onArrive; onArrive = null; f(); }
      }
      more = true;
    }
    if (now >= spot.t0) {
      const p = clamp((now - spot.t0) / spot.dur, 0, 1);
      spot.amt = lerp(spot.from, spot.to, ease(p));
      if (p < 1) more = true;
    } else more = true;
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
      if (i > 0 && cam.s < .09) return;
      if (i === 0) { ctx.save(); ctx.shadowColor = "rgba(27,35,64,.10)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; }
      ctx.drawImage(t.img, x, y, w, h);
      if (i === 0) ctx.restore();
    });
    if (spot.rect && spot.amt > .001) {
      const [x, y, w, h] = spot.rect, [sx, sy] = w2s(x, y);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, VW, VH); ctx.rect(sx, sy, w * cam.s, h * cam.s);
      ctx.fillStyle = `rgba(246,246,244,${.78 * spot.amt})`; ctx.fill("evenodd");
      ctx.globalAlpha = spot.amt; ctx.strokeStyle = "#233E92"; ctx.lineWidth = 3;
      ctx.strokeRect(sx, sy, w * cam.s, h * cam.s);
      ctx.restore();
    }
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

  /* ------------------------------------------------------------
     7. Pop-up content
     ------------------------------------------------------------ */
  const pop = $("pop");
  const ICONS = {
    web: '<svg viewBox="0 0 64 64" fill="none" stroke="#233E92" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="52" height="40" rx="5"/><path d="M6 20h52"/><circle cx="13" cy="15" r="1.5" fill="#233E92"/><circle cx="19" cy="15" r="1.5" fill="#233E92"/><path d="M22 58h20M32 50v8"/></svg>',
    finger: '<svg viewBox="0 0 64 64" fill="none" stroke="#178A43" stroke-width="3.2" stroke-linecap="round"><path d="M20 50c-3-6-4-12-4-18 0-9 7-16 16-16s16 7 16 16"/><path d="M26 54c-2-6-3-12-3-20a9 9 0 0 1 18 0c0 6 1 11 3 16"/><path d="M33 56c-2-6-3-13-3-22"/><path d="M48 40c0 5 1 9 2 12"/><path d="M14 22c4-7 10-12 18-12 9 0 16 5 19 12"/></svg>',
    saathi: '<svg viewBox="0 0 64 64" fill="none" stroke="#F89939" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="20" r="7"/><path d="M10 50c0-9 5-16 12-16s12 7 12 16"/><path d="M36 14h20a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-8l-6 5v-5h-6a3 3 0 0 1-3-3V17a3 3 0 0 1 3-3z"/><path d="M42 23h10"/></svg>'
  };
  function popHTML(step) {
    const v = step.view;
    if (v === "insight") {
      const it = D.research.insights[step.k], b = bucketById[it.bucket];
      return `<span class="tag" style="background:${b.color}">${esc(b.name)}</span>` +
             `<p class="quote">${esc(it.quote)}</p><p class="by">${esc(it.by)}</p>` +
             `<div class="insight-foot"><b>${esc(it.title)}</b><span>${esc(it.line)}</span></div>`;
    }
    if (v === "personas") {
      return `<p class="kicker">Personas</p><h2>${esc(D.people.overview.title)}</h2>` +
        `<div class="persona-row">${D.people.personas.map((p) => `<div class="persona-mini"><div class="avatar">${p.emoji}</div><h3>${esc(p.name)}, ${p.age}</h3><p>${esc(p.role)}</p></div>`).join("")}</div>`;
    }
    if (v === "persona") {
      const p = D.people.personas[step.k];
      return `<div class="persona"><div class="avatar">${p.emoji}</div><div>` +
        `<p class="role">${esc(p.role)}</p><h2>${esc(p.name)}, ${p.age}</h2><p class="pq">“${esc(p.quote)}”</p>` +
        `<div class="scales">${p.scales.map(([l, n]) => `<div class="scale"><span>${esc(l)}</span><span class="dots">${[1,2,3,4,5].map((d) => `<i class="${d <= n ? "f" : ""}"></i>`).join("")}</span></div>`).join("")}</div>` +
        `<p class="total">${esc(p.total)}</p></div></div>`;
    }
    if (v === "journeyPop") {
      const j = D.people.journey;
      return `<p class="kicker">Generalised journey map</p><h2>${esc(j.title)}</h2>` +
        `<div class="phases">${j.phases.map(([l, n, c]) => `<div class="phase${j.low.includes(l) ? " low" : ""}" style="background:${c}"><b>${l}</b><span>${esc(n)}</span></div>`).join("")}</div>` +
        `<p class="line">${esc(j.line)}</p>`;
    }
    if (v === "phase") {
      const d = D.people.phaseDives[step.k], low = null;   // no highlight: curve and stages shown as they are
      const n = d.stages.length, Y = [12, 40, 68, 96], X = (i) => ((i + .5) / n) * 1000;
      let path = `M ${X(0)} ${Y[d.stages[0][2]]}`;
      for (let i = 1; i < n; i++) { const mx = (X(i - 1) + X(i)) / 2; path += ` C ${mx} ${Y[d.stages[i - 1][2]]} ${mx} ${Y[d.stages[i][2]]} ${X(i)} ${Y[d.stages[i][2]]}`; }
      const faces = ["🙂", "😐", "😟", "😣"];
      return `<span class="tag" style="background:${d.color}">Phase ${esc(d.phase)}</span>` +
        `<h2>${esc(d.name)}</h2><p class="phase-time">${esc(d.time)}</p>` +
        `<div class="feel"><svg viewBox="0 0 1000 108" preserveAspectRatio="none"><path d="${path}"/></svg>` +
        d.stages.map(([c, , lv], i) => `<span class="face${c === low ? " is-low" : ""}" style="left:${X(i) / 10}%;top:${Y[lv] / 108 * 100}%">${faces[lv]}</span>`).join("") + `</div>` +
        `<div class="stage-strip" style="grid-template-columns:repeat(${n},1fr)">${d.stages.map(([c, nm]) =>
          `<div class="st${c === low ? " is-low" : ""}" style="--pc:${d.color}"><b>${esc(c)}</b><span>${esc(nm)}</span></div>`).join("")}</div>`;
    }
    if (v === "phaseLow") {
      const d = D.people.phaseDives[step.k];
      return `<span class="tag" style="background:${d.color}">${esc(d.phase)} · ${esc(d.name)}</span>` +
        `<p class="dive-stage">${esc(d.stage)}</p><h2 class="dive-issue">${esc(d.issue)}</h2>` +
        `<p class="dive-improve"><b>What needs to improve:</b> ${esc(d.improve)}</p>` +
        `<p class="dive-quote">“${esc(d.quote)}” <span>${esc(d.by)}</span></p>`;
    }
    if (v === "touchSection") {
      return `<p class="kicker">Touchpoints</p><h2>${esc(D.touch.title)}</h2>` +
        `<div class="touch-row">${D.touch.items.map((t) => `<div class="touch"><div class="ic">${ICONS[t.icon] || ""}</div><p>${esc(t.name)}</p></div>`).join("")}</div>`;
    }
    if (v === "elderly") {
      const e = D.elderly;
      return `<p class="kicker">Across all three</p><h2>${esc(e.title)}</h2>` +
        `<div class="elder-grid">${e.items.map((x) => `<div class="elder"><b>${esc(x.t)}</b><span>${esc(x.d)}</span></div>`).join("")}</div>`;
    }
    if (v === "problem") {
      const pr = D.problem;
      return `<p class="kicker">${esc(pr.kicker)}</p><p class="problem">${pr.parts.map((x) => x.bucket
        ? `<mark style="--c:${bucketById[x.bucket].color}">${esc(x.t)}</mark>` : esc(x.t)).join("")}</p>` +
        `<div class="problem-key">${D.buckets.map((b) => `<span style="--c:${b.color}">${esc(b.name)}</span>`).join("")}</div>`;
    }
    if (v === "explain") {
      const iss = D.issues[step.i], b = bucketById[iss.bucket];
      return `<div class="explain"><div class="sticky" id="x-sticky">${esc(iss.sticky)}</div><div>` +
        `<span class="tag" style="background:${b.color}">${esc(b.name)}</span><h2>${esc(iss.title)}</h2>` +
        `<p class="line">${esc(iss.why)}</p><p class="stage">${esc(iss.stage)}</p></div></div>`;
    }
    if (v === "fix") {
      const b = bucketById[step.b];
      return `<span class="tag" style="background:${b.color}">${esc(b.name)}</span><h2>${esc(D.fixIntro)}</h2>` +
        `<ul class="fix-rows">${D.issues.filter((x) => x.bucket === step.b).map((x, k) =>
          `<li style="animation-delay:${.25 + k * .14}s"><span class="was">${esc(x.title)}</span><span class="arrow">→</span><span class="now">${esc(x.fix)}</span></li>`).join("")}</ul>`;
    }
    return "";
  }
  let popKey = "";
  function showPop(step) {
    const html = popHTML(step), key = JSON.stringify(step);
    pop.classList.toggle("short", step.view === "explain");
    if (popKey === key && pop.classList.contains("on")) return;
    popKey = key; pop.innerHTML = html;
    pop.classList.remove("on"); void pop.offsetWidth; pop.classList.add("on");
  }
  function hidePop() { pop.classList.remove("on"); popKey = ""; }

  /* ------------------------------------------------------------
     8. Buckets
     ------------------------------------------------------------ */
  const bucketRow = $("bucket-row"), slotEls = [], bucketEls = {};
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
  // slots fill left to right inside each bucket, in the order issues are met
  function renderBuckets(filled, hot) {
    D.buckets.forEach((b) => {
      const ids = D.issues.map((x, i) => i).filter((i) => D.issues[i].bucket === b.id);
      ids.forEach((i) => slotEls[i].classList.toggle("full", filled.has(i)));
    });
    Object.entries(bucketEls).forEach(([id, el]) => el.classList.toggle("hot", id === hot));
  }
  function flyToBucket(i, done) {
    const srcEl = $("x-sticky"), dst = slotEls[i].getBoundingClientRect();
    const src = srcEl ? srcEl.getBoundingClientRect() : null;
    if (!src || !src.width || reduceMotion) { done(); return; }
    const f = document.createElement("div"); f.className = "flyer"; f.textContent = D.issues[i].sticky;
    Object.assign(f.style, { width: src.width + "px", height: src.height + "px" });
    $("flyers").appendChild(f);
    const sx = dst.width / src.width, sy = dst.height / src.height;
    f.animate([
      { transform: `translate(${src.left}px, ${src.top}px) rotate(-2deg) scale(1)` },
      { transform: `translate(${(src.left + dst.left) / 2}px, ${Math.min(src.top, dst.top) - 30}px) rotate(4deg) scale(${(1 + sx) / 2}, ${(1 + sy) / 2})`, offset: .45 },
      { transform: `translate(${dst.left}px, ${dst.top}px) rotate(0deg) scale(${sx}, ${sy})` }
    ], { duration: 850, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" }).onfinish = () => { f.remove(); done(); };
  }

  /* ------------------------------------------------------------
     9. Film
     ------------------------------------------------------------ */
  const film = $("film"), soundBtn = $("sound");
  film.src = D.video;
  film.addEventListener("click", () => (film.paused ? film.play() : film.pause()));
  soundBtn.addEventListener("click", () => { film.muted = false; soundBtn.classList.remove("show"); });
  let fullTimer = null;
  function scheduleFull(step) {
    clearTimeout(fullTimer);
    fullTimer = setTimeout(() => {
      if (currentStep !== step) return;
      $("video-wrap").classList.add("full"); document.body.classList.add("film-full");
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    }, reduceMotion ? 0 : 3000);
  }
  function playFilm() {
    film.muted = false;
    film.play().catch(() => { film.muted = true; soundBtn.classList.add("show"); film.play().catch(() => {}); });
  }

  /* ------------------------------------------------------------
     10. Board step
     ------------------------------------------------------------ */
  let bpTimer = null;
  function showBoard(step, prev, dir) {
    const entering = !prev || prev.type !== "board";
    const v = step.view;
    onArrive = null;

    // labels
    const labels = { overview: D.board.overview.label, interviews: D.research.interviews.label,
                     affinity: D.research.affinity.label, journey: D.people.journey.label };
    $("board-label").textContent = labels[v] || ""; $("board-label").classList.toggle("on", !!labels[v]);
    const chip = $("stage-chip");
    const dv = (v === "phase" || v === "phaseLow") ? D.people.phaseDives[step.k] : null;
    const chipText = v === "issue" ? D.issues[step.i].stage : v === "touch" ? D.touch.chip : (dv && v === "phase") ? `${dv.phase} · ${dv.name}` : "";
    chip.textContent = chipText; chip.classList.toggle("on", !!chipText);

    // blueprint title: big, then into the corner
    const bp = $("bp-title"); clearTimeout(bpTimer);
    if (v === "current") {
      bp.classList.remove("corner"); bp.classList.add("big");
      bpTimer = setTimeout(() => { bp.classList.remove("big"); bp.classList.add("corner"); setBlur(false); }, reduceMotion ? 200 : 1900);
    } else bp.classList.remove("big", "corner");

    // pop-ups
    const popViews = ["insight", "personas", "persona", "journeyPop", "phase", "phaseLow", "touchSection", "elderly", "explain", "problem", "fix"];
    if (!popViews.includes(v)) hidePop();
    $("audit-pop").classList.toggle("on", v === "audit");
    if (v === "audit") showAudit(step);
    $("closing").classList.toggle("on", v === "closing");

    // blur rules
    const blurViews = ["insight", "personas", "persona", "journeyPop", "phase", "phaseLow", "touchSection", "elderly", "explain", "summary", "problem", "video", "fix", "closing"];
    const blurNow = blurViews.includes(v);
    if (v === "current") setBlur(true); else if (!blurNow || v === "phase" || v === "phaseLow") setBlur(false);

    // film
    const vw = $("video-wrap");
    if (v !== "video") { vw.classList.remove("on", "full"); document.body.classList.remove("film-full"); clearTimeout(fullTimer); film.pause(); soundBtn.classList.remove("show"); }

    // buckets
    const bk = $("buckets");
    bk.classList.toggle("on", ["current", "touch", "issue", "explain", "summary", "problem"].includes(v));
    bk.classList.toggle("big", v === "summary" || v === "problem");
    bk.classList.toggle("merge", v === "problem");
    const filled = new Set();
    D.issues.forEach((_, i) => { if (index > explainIndex[i]) filled.add(i); });
    const hot = (v === "issue" || v === "explain") ? D.issues[step.i].bucket : null;
    const flying = prev && prev.view === "explain" && dir > 0 && index === explainIndex[prev.i] + 1 ? prev.i : -1;
    if (flying >= 0) {
      filled.delete(flying); renderBuckets(filled, D.issues[flying].bucket);
      flyToBucket(flying, () => { if (index > explainIndex[flying]) { filled.add(flying); renderBuckets(filled, hot); } });
    } else renderBuckets(filled, hot);

    // ring
    if (v === "issue" || v === "explain") setRing(D.issues[step.i].at, true, prev && prev.view === "explain" ? 0 : 900);
    else if (v === "touch") setRing(D.touch.at, true, 900);
    else if (v === "phaseLow") setRing(D.people.phaseDives[step.k].low, true, 600);
    else setRing(null, false);
    if (v === "phase") setSpot(D.people.phaseDives[step.k].rect, true, 700); else setSpot(null, false);

    // what appears once the camera has arrived
    const arrive = () => {
      if (v === "phaseLow" || v === "phase") {   // let the board register before the slide opens
        setTimeout(() => { if (currentStep === step) { setBlur(true); showPop(step); $("stage-chip").classList.remove("on"); } }, reduceMotion ? 0 : (v === "phase" ? 900 : 1100));
        return;
      }
      if (blurNow) setBlur(true);
      if (popViews.includes(v)) {
        if (v === "problem" && prev && prev.view === "summary") setTimeout(() => { if (currentStep === step) showPop(step); }, reduceMotion ? 0 : 650);
        else showPop(step);
      }
      if (v === "video") setTimeout(() => { if (currentStep === step) { vw.classList.add("on"); playFilm(); scheduleFull(step); } }, reduceMotion ? 0 : 500);
    };

    // camera
    const to = camFor(step);
    if (entering) {
      if (v === "interviews" && dir >= 0) {
        cam = { ...to, x: to.x - (VW * .14) / to.s };   // slide in sideways, same zoom
        startTween(to, 2200, 0);
      } else { cam = to; tween = null; requestDraw(); }
      whenArrived(arrive);
      return;
    }
    const same = Math.abs(to.x - cam.x) < 1 && Math.abs(to.y - cam.y) < 1 && Math.abs(to.s / cam.s - 1) < .01;
    if (!same) {
      const pts = ["issue", "explain", "touch", "touchSection", "elderly", "phase", "phaseLow"];
      const both = prev && pts.includes(prev.view) && pts.includes(v);
      const dist = Math.hypot(to.x - cam.x, to.y - cam.y) * Math.min(cam.s, to.s) / VW;
      const arc = both ? Math.log(1 + clamp(dist, 0, 1.6)) : (dist > .6 ? Math.log(1 + clamp(dist / 2, 0, 1.5)) : 0);
      startTween(to, both ? 1200 : 1500, arc);
    } else requestDraw();
    whenArrived(arrive);
  }
  function setBlur(on) { canvas.classList.toggle("blur", on); }

  /* ------------------------------------------------------------
     11. Navigation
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
    if (st.type === "board") showBoard(st, prev, dir);
    else { film.pause(); }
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
     12. Resize & start
     ------------------------------------------------------------ */
  function resize() {
    VW = innerWidth; VH = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2);
    canvas.width = VW * DPR; canvas.height = VH * DPR;
    shots.length = 0; buildAudit();
    if (currentStep && currentStep.type === "board") {
      if (currentStep.view === "audit") showAudit(currentStep);
      if (!tween) cam = camFor(currentStep);
    }
    requestDraw();
  }
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
  resize();
  addEventListener("hashchange", () => { const n = parseInt(location.hash.slice(1), 10); if (Number.isFinite(n) && n - 1 !== index) go(n - 1); });
  const start = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(start) ? start - 1 : 0, 1);
})();
