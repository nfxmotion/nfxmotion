/* NFX video player: the browser's own <video> with our own controls.
   nfxPlayer(slot, { src, poster, title, ratio }) returns { video, stop } */
window.nfxPlayer = (slot, o) => {
  const I = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>',
    vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.4L12 18.500V5.500L7.400 9.500z"/><path d="M15 9a4.200 4.200 0 0 1 0 6M17.400 6.600a7.600 7.600 0 0 1 0 10.800" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.400L12 18.500V5.500L7.400 9.500z"/><path d="M15.500 9.500l5 5M20.500 9.500l-5 5" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>',
    full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const box = document.createElement("div");
  box.className = "player idle"; box.style.aspectRatio = o.ratio || "16/9";
  box.innerHTML = `<video playsinline preload="metadata"></video>
    <button class="big glass" type="button" aria-label="Play">${I.play}</button>
    <div class="ctl glass">
      <button type="button" class="pp" aria-label="Play">${I.play}</button>
      <span class="time">0:00</span>
      <input class="seek" type="range" min="0" max="1000" value="0" aria-label="Seek">
      <span class="time dur">0:00</span>
      <button type="button" class="spd" aria-label="Playback speed">1×</button>
      <button type="button" class="mu" aria-label="Mute">${I.vol}</button>
      <button type="button" class="fs" aria-label="Fullscreen">${I.full}</button>
    </div>
    <p class="err" hidden>This video could not be loaded. Please check your connection.</p>`;
  slot.replaceChildren(box);
  const q = (s) => box.querySelector(s), v = q("video"), seek = q(".seek"), pp = q(".pp"), big = q(".big");
  if (o.poster) v.poster = o.poster;
  if (o.title) v.setAttribute("aria-label", o.title);
  v.src = o.src;
  const t = (s) => { s = Math.floor(s || 0); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  let timer, held = false;
  const wake = () => { box.classList.remove("quiet"); clearTimeout(timer); if (!v.paused && !held) timer = setTimeout(() => { if (!box.querySelector(".ctl :focus-visible")) box.classList.add("quiet"); }, 2200); };
  const toggle = () => { if (v.paused) v.play().catch(() => {}); else v.pause(); };
  const paint = () => {
    const p = v.duration ? v.currentTime / v.duration : 0;
    if (!held) seek.value = Math.round(p * 1000);
    seek.style.setProperty("--p", (held ? seek.value / 10 : p * 100) + "%");
    let b = 0; for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + .1) b = Math.max(b, v.buffered.end(i));
    seek.style.setProperty("--b", (v.duration ? b / v.duration * 100 : 0) + "%");
    q(".time").textContent = t(v.currentTime); q(".dur").textContent = t(v.duration);
    seek.setAttribute("aria-valuetext", t(v.currentTime) + " of " + t(v.duration));
  };
  const state = () => {
    box.classList.toggle("playing", !v.paused); if (!v.paused) box.classList.remove("idle");
    pp.innerHTML = v.paused ? I.play : I.pause; pp.setAttribute("aria-label", v.paused ? "Play" : "Pause");
    q(".mu").innerHTML = v.muted ? I.mute : I.vol; q(".mu").setAttribute("aria-label", v.muted ? "Unmute" : "Mute"); wake();
  };
  ["play", "pause", "ended", "volumechange"].forEach((e) => v.addEventListener(e, state));
  ["timeupdate", "progress", "loadedmetadata", "seeked"].forEach((e) => v.addEventListener(e, paint));
  v.addEventListener("error", () => { q(".err").hidden = false; box.classList.add("broken"); });
  big.onclick = pp.onclick = toggle;
  /* first tap on a touch screen brings the controls back, a mouse click plays or pauses */
  let touch = false; v.addEventListener("pointerdown", (e) => { touch = e.pointerType === "touch"; });
  v.onclick = () => { if (touch && box.classList.contains("quiet")) wake(); else toggle(); };
  seek.oninput = () => { held = true; if (v.duration) v.currentTime = seek.value / 1000 * v.duration; paint(); };
  seek.onchange = () => { held = false; wake(); };
  const speeds = [1, 1.25, 1.5, 0.5];
  q(".spd").onclick = (e) => { const n = speeds[(speeds.indexOf(v.playbackRate) + 1) % speeds.length]; v.playbackRate = n; e.currentTarget.textContent = n + "×"; };
  q(".mu").onclick = () => { v.muted = !v.muted; };
  q(".fs").onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();   /* iPhone */
  };
  box.addEventListener("pointermove", wake); box.addEventListener("focusin", wake);
  box.addEventListener("keydown", (e) => {
    if (e.target === seek && e.key.startsWith("Arrow")) return;
    const k = e.key.toLowerCase();
    if (k === " " && e.target.tagName === "BUTTON") return;
    if (k === " " || k === "k") toggle();
    else if (k === "arrowright") v.currentTime = Math.min(v.duration || 0, v.currentTime + 5);
    else if (k === "arrowleft") v.currentTime = Math.max(0, v.currentTime - 5);
    else if (k === "m") v.muted = !v.muted;
    else if (k === "f") q(".fs").click();
    else return;
    e.preventDefault(); wake();
  });
  state();
  return { video: v, focus: () => pp.focus({ preventScroll: true }), stop: () => v.pause() };
};
