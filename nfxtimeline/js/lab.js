/* The easing demo. Presets are the add-on's Flow presets (flow.py); Elastic and Bounce use the
   add-on's own formulas and default values (elastic.py). 24 frames per second. */
(() => {
  const root = document.querySelector("#lab"); if (!root) return;
  const PRESETS = [["Linear", 0, 0, 1, 1], ["Ease", .25, .1, .25, 1], ["Ease In", .42, 0, 1, 1], ["Ease Out", 0, 0, .58, 1], ["Ease In Out", .42, 0, .58, 1],
    ["Snappy", .8, 0, .2, 1], ["In Expo", .7, 0, .84, 0], ["Out Expo", .16, 1, .3, 1], ["In Out Expo", .87, 0, .13, 1], ["In Back", .36, 0, .66, -.56],
    ["Out Back", .34, 1.56, .64, 1], ["In Out Back", .68, -.6, .32, 1.6]];
  const MODES = {
    flow: { name: "Flow", note: "Shape the ease as one curve, or start from a preset." },
    elastic: { name: "Elastic", note: "Two plain linear keys. Elastic adds the overshoot, and your keys stay untouched.",
      sl: [["amp", "Amplitude", 100, 0, 250], ["freq", "Frequency", 200, 50, 500], ["decay", "Decay", 100, 20, 250]] },
    bounce: { name: "Bounce", note: "Two plain linear keys. Bounce adds the jumps after landing.",
      sl: [["bamp", "Amplitude", 50, 0, 80], ["grav", "Gravity", 15, 5, 60], ["jumps", "Max Jumps", 5, 1, 8]] }
  };
  const FPS = 24, END = 60, K0 = 4;
  const S = { mode: "flow", c: PRESETS[5].slice(1), preset: "Snappy", k1: 26, p: { amp: 100, freq: 200, decay: 100, bamp: 50, grav: 15, jumps: 5 }, f: 0, play: false };

  root.innerHTML = `
    <div class="lab-stage">
      <div class="stage" id="lab-stage"><div class="path"></div><div class="dots"></div><i class="end a"></i><i class="end b"></i><div class="cube"></div></div>
      <div class="tl">
        <div class="tl-head"><button type="button" id="lab-play" aria-label="Play"></button><span id="lab-frame">Frame 0</span></div>
        <div class="tl-row"><span class="tl-name"><i></i>Cube</span><div class="tl-track" id="lab-track"><div class="bar"></div>
          <i class="key" style="left:${K0 / END * 100}%"></i><button type="button" class="key drag" id="lab-key" role="slider" aria-label="Second keyframe" aria-valuemin="10" aria-valuemax="44"></button><div class="head"></div></div></div>
      </div>
    </div>
    <div class="lab-side">
      <div class="seg" role="tablist">${Object.entries(MODES).map(([k, m]) => `<button type="button" role="tab" data-m="${k}">${m.name}</button>`).join("")}</div>
      <p class="lab-note"></p>
      <div class="lab-flow"><svg viewBox="-12 -178 224 256" aria-label="Ease curve"><rect x="0" y="-100" width="200" height="100" class="sq"/><path class="hl"/><path class="cv"/>
        <circle r="4" class="pt" cx="0" cy="0"/><circle r="4" class="pt" cx="200" cy="-100"/>
        <g class="hd" data-h="0" tabindex="0" role="button" aria-label="First handle, use the arrow keys"><circle r="22" class="hit"/><circle r="7.500"/></g>
        <g class="hd" data-h="1" tabindex="0" role="button" aria-label="Second handle, use the arrow keys"><circle r="22" class="hit"/><circle r="7.500"/></g></svg>
        <div class="presets">${PRESETS.map((p) => `<button type="button" data-p="${p[0]}">${p[0]}</button>`).join("")}</div></div>
      <div class="lab-sl"></div>
    </div>`;
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)];
  const cube = $(".cube"), stage = $("#lab-stage"), dots = $(".dots"), head = $(".head"), key = $("#lab-key"), svg = $("svg");

  const bez = (u) => {                                  /* x -> y on the curve */
    const [x1, y1, x2, y2] = S.c; let a = 0, b = 1, t = u;
    for (let i = 0; i < 24; i++) { t = (a + b) / 2; const m = 1 - t, x = 3 * m * m * t * x1 + 3 * m * t * t * x2 + t ** 3; if (x < u) a = t; else b = t; }
    const m = 1 - t; return 3 * m * m * t * y1 + 3 * m * t * t * y2 + t ** 3;
  };
  const value = (f) => {                                /* 0..1 position at a frame */
    const u = Math.min(1, Math.max(0, (f - K0) / (S.k1 - K0)));
    if (S.mode === "flow") return u <= 0 ? 0 : u >= 1 ? 1 : bez(u);
    if (f <= S.k1) return u;
    const t = (f - S.k1) / FPS, vel = FPS / (S.k1 - K0), p = S.p;
    if (S.mode === "elastic") return 1 + vel * p.amp / 1000 * Math.sin(2 * Math.PI * p.freq / 100 * t) / Math.exp(p.decay * .054 * t);
    const e = p.bamp / 100, g = Math.max(.01, p.grav) * vel / 10; let vl = vel * e, seg = 2 * vl / g, c = 0, n = seg, nb = 1;
    while (n < t && nb <= p.jumps) { vl *= e; seg *= e; c = n; n += seg; nb++; }
    if (nb > p.jumps || vl <= 0) return 1;
    const d = t - c; return 1 - Math.max(0, d * (vl - g * d / 2));
  };
  let W = 0;
  const px = (v) => W * (.16 + .62 * v);
  const place = () => {
    cube.style.transform = `translate3d(${px(value(S.f))}px,0,0)`;
    head.style.left = Math.min(100, S.f / END * 100) + "%"; $("#lab-frame").textContent = "Frame " + Math.round(S.f);
  };
  const draw = () => {
    W = stage.clientWidth;
    dots.innerHTML = Array.from({ length: S.k1 - K0 + 1 + (S.mode === "flow" ? 0 : 20) }, (_, i) => `<i style="left:${px(value(K0 + i)).toFixed(1)}px"></i>`).join("");
    $(".end.a").style.left = px(0) + "px"; $(".end.b").style.left = px(1) + "px";
    key.style.left = S.k1 / END * 100 + "%"; key.setAttribute("aria-valuenow", S.k1); key.setAttribute("aria-valuetext", "Frame " + S.k1);
    const [x1, y1, x2, y2] = S.c, X = (x) => x * 200, Y = (y) => -y * 100;
    $(".cv").setAttribute("d", `M0 0C${X(x1)} ${Y(y1)} ${X(x2)} ${Y(y2)} 200 -100`);
    $(".hl").setAttribute("d", `M0 0L${X(x1)} ${Y(y1)}M200 -100L${X(x2)} ${Y(y2)}`);
    all(".hd").forEach((g, i) => g.setAttribute("transform", `translate(${X(S.c[i * 2])} ${Y(S.c[i * 2 + 1])})`));
    all(".presets button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.p === S.preset));
    place();
  };
  const setMode = (m) => {
    S.mode = m; all(".seg button").forEach((b) => b.setAttribute("aria-selected", b.dataset.m === m));
    $(".lab-note").textContent = MODES[m].note; $(".lab-flow").hidden = m !== "flow";
    $(".lab-sl").innerHTML = (MODES[m].sl || []).map(([k, n, , a, b]) => `<label><span>${n}<output>${S.p[k]}</output></span><input type="range" min="${a}" max="${b}" value="${S.p[k]}" data-k="${k}" style="--p:${(S.p[k] - a) / (b - a) * 100}%"></label>`).join("");
    draw(); replay();
  };
  /* playback: only while the demo is on screen */
  const PI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>', PA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.600v14H7zM13.400 5H17v14h-3.600z"/></svg>';
  let last = 0, raf = 0, seen = false;
  const tick = (now) => {
    raf = 0; if (!S.play || !seen) return;
    S.f += Math.min(.1, (now - last) / 1000) * FPS; last = now; if (S.f > END + 6) S.f = 0; place(); raf = requestAnimationFrame(tick);
  };
  const go = () => { if (S.play && seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const setPlay = (on) => { S.play = on; $("#lab-play").innerHTML = on ? PA : PI; $("#lab-play").setAttribute("aria-label", on ? "Pause" : "Play"); go(); };
  const replay = () => { if (S.play) S.f = 0; };
  $("#lab-play").onclick = () => setPlay(!S.play);

  root.addEventListener("click", (e) => {
    const m = e.target.closest("[data-m]"), p = e.target.closest("[data-p]");
    if (m) setMode(m.dataset.m);
    if (p) { const r = PRESETS.find((x) => x[0] === p.dataset.p); S.c = r.slice(1); S.preset = r[0]; draw(); if (!S.play) setPlay(true); S.f = 0; }
  });
  root.addEventListener("input", (e) => {
    const k = e.target.dataset.k; if (!k) return; const el = e.target; S.p[k] = +el.value;
    el.style.setProperty("--p", (el.value - el.min) / (el.max - el.min) * 100 + "%"); el.parentNode.querySelector("output").textContent = el.value; draw();
  });
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), r2 = (x) => Math.round(x * 100) / 100;
  const drag = (el, move) => {
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault(); el.setPointerCapture(e.pointerId); el.focus({ preventScroll: true });
      const mv = (ev) => move(ev), up = () => { el.removeEventListener("pointermove", mv); replay(); };
      el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up, { once: true }); el.addEventListener("pointercancel", up, { once: true });
    });
  };
  const setH = (i, x, y) => { S.c[i * 2] = r2(clamp(x, 0, 1)); S.c[i * 2 + 1] = r2(clamp(y, -.7, 1.7)); S.preset = ""; draw(); };
  all(".hd").forEach((g, i) => {
    drag(g, (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); setH(i, p.x / 200, -p.y / 100); });
    g.addEventListener("keydown", (e) => { const d = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, .04], ArrowDown: [0, -.04] }[e.key]; if (d) { e.preventDefault(); setH(i, S.c[i * 2] + d[0], S.c[i * 2 + 1] + d[1]); } });
  });
  const setK = (f) => { S.k1 = clamp(Math.round(f), 10, 44); draw(); };
  drag(key, (e) => { const r = $("#lab-track").getBoundingClientRect(); setK((e.clientX - r.left) / r.width * END); });
  key.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); setK(S.k1 + d); } });

  setMode("flow");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches; S.f = calm ? END : 0; setPlay(!calm); place();
  const ro = new ResizeObserver(draw); ro.observe(stage);
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => { seen = es[0].isIntersecting; go(); }); io.observe(root); } else { seen = true; go(); }
})();
