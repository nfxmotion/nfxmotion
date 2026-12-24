(() => {
  // visit counter: counts page opens and Buy clicks only, no visitor data; a failure never affects the page
  const hit = (w) => { try { if (location.hostname === "nfxmotion.com" && !/^\/preview/.test(location.pathname)) navigator.sendBeacon("https://count.nfxmotion.com/hit", w); } catch (e) {} };
  hit("store");
  const D = window.NFX, L = D.launch && D.launch.off ? D.launch : null;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saver = !!(navigator.connection && navigator.connection.saveData);
  const canIO = "IntersectionObserver" in window;
  const from = Math.min(...D.packages.map((p) => p.price));

  // ---- footer: credits, seller, mail, Instagram
  const S = D.seller || {}, sellerName = S.business || S.name;
  $("#credits").textContent = D.credits + (S.name ? " & " + S.name : "") + " · NFX Motion";
  $("#seller-line").textContent = sellerName ? `Sold by ${sellerName}${S.country ? ", " + S.country : ""}.` : "";
  document.querySelectorAll(".mail").forEach((a) => { a.href = "mailto:" + D.supportEmail; a.textContent = D.supportEmail; });
  [["youtube", "YouTube"], ["instagram", "Instagram"]].forEach(([k, n]) => { if (D.links[k]) $("#foot-links").append(Object.assign(el("a", "", n), { href: D.links[k], target: "_blank", rel: "noopener" })); });

  // ---- short silent recordings: loaded and played only while they are on screen
  const auto = !calm && !saver;
  const still = (src) => src.replace(/\.mp4$/, ".jpg");
  const io = canIO && auto ? new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting && !v.dataset.off) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .35 }) : null;
  const clip = (f) => {
    const box = el("div", "feat-media"), v = el("video");
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "none", poster: still(f.video), width: 1280, height: 720 });
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-label", f.title + ", screen recording");
    v.dataset.src = f.video; box.append(v);
    if (io) io.observe(v);
    else { v.controls = true; v.src = f.video; }              // calm or data-saving visitors press play themselves
    return box;
  };

  // ---- hero preview with its own pause button
  const hv = $("#hero-loop"), hp = $("#hero-pause");
  hv.dataset.src = "media/new/hero.mp4";
  const icon = () => {
    hp.innerHTML = hv.paused ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.600v14H7zM13.400 5H17v14h-3.600z"/></svg>';
    hp.setAttribute("aria-label", hv.paused ? "Play the preview" : "Pause the preview");
  };
  hv.addEventListener("play", icon); hv.addEventListener("pause", icon); icon();
  hp.onclick = () => { if (hv.paused) { delete hv.dataset.off; if (!hv.src) hv.src = hv.dataset.src; hv.play(); } else { hv.dataset.off = 1; hv.pause(); } };
  if (io) io.observe(hv);

  // ---- launch film: the player is built on the first open
  const film = $("#film"); let pl = null;
  $("#film-btn").onclick = () => {
    if (!pl) pl = nfxPlayer($("#film-slot"), { src: D.launchVideo, poster: D.launchPoster, title: "NFX Timeline launch film", ratio: "1/1" });
    film.showModal(); hv.pause(); pl.focus(); pl.video.play().catch(() => {});
  };
  film.querySelector(".x").onclick = () => film.close();
  film.addEventListener("click", (e) => { if (e.target === film) film.close(); });
  film.addEventListener("close", () => { if (pl) pl.stop(); if (io && !hv.dataset.off) hv.play().catch(() => {}); $("#film-btn").focus({ preventScroll: true }); });

  // ---- features: the featured ones first, the full library on demand
  const need = (f) => D.packages.find((p) => p.groups.includes(f.group));
  const card = (f) => {
    const a = el("article", "feat"), p = need(f), i = D.packages.indexOf(p);
    const where = i === D.packages.length - 1 ? `In ${p.name}` : i === 0 ? "In every package" : "In " + D.packages.slice(i).map((x) => x.name).join(" and ");
    const t = el("div", "feat-text"); t.append(el("h3", "", esc(f.title)), el("p", "", esc(f.short || f.text)), el("span", "badge", where));
    a.append(clip(f), t); a.dataset.g = f.group; return a;
  };
  const top = D.features.filter((f) => f.top).sort((a, b) => a.top - b.top);
  top.forEach((f) => $("#top-features").append(card(f)));
  const more = $("#more-btn"), lib = $("#library"), rest = D.features.filter((f) => !f.top);
  const label = () => { more.textContent = lib.hidden ? `Show all ${D.features.length} features` : "Show fewer features"; more.setAttribute("aria-expanded", !lib.hidden); };
  const CAT = [["All", null], ["Timeline and keyframes", ["core", "keys", "bounce"]], ["Motion and paths", ["motion", "paths", "flex", "rigs"]], ["Shapes", ["shapes"]], ["Look and effects", ["look"]]];
  let built = false;
  more.onclick = () => {
    if (!built) {
      built = true;
      rest.forEach((f) => $("#all-features").append(card(f)));
      CAT.forEach(([n, gs], i) => {
        const b = el("button", "", n); b.type = "button"; b.setAttribute("aria-pressed", i === 0);
        b.onclick = () => {
          [...$("#chips").children].forEach((x) => x.setAttribute("aria-pressed", x === b));
          [...$("#all-features").children].forEach((c) => { c.hidden = !!gs && !gs.includes(c.dataset.g); });
        };
        $("#chips").append(b);
      });
    }
    lib.hidden = !lib.hidden; label();
    if (lib.hidden) more.scrollIntoView({ block: "center" });
  };
  label();

  // ---- packages: each button opens its own Stripe checkout (links come from data.js)
  const ST = D.stripe || {};
  const okLink = (u) => /^https:\/\/(buy|checkout)\.stripe\.com\//.test(u || "");
  const OPEN = D.packages.every((p) => okLink(ST[p.id]));
  const cards = $("#price-cards");
  const glass = (b) => {                                        // the reflection sits under the pointer; on touch it flashes where the finger lands
    const at = (e) => { const r = b.getBoundingClientRect(); b.style.setProperty("--mx", e.clientX - r.left + "px"); b.style.setProperty("--my", e.clientY - r.top + "px"); };
    b.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") at(e); }, { passive: true });
    b.addEventListener("pointerdown", (e) => { at(e); if (e.pointerType !== "mouse" && !calm) { b.classList.remove("tap"); void b.offsetWidth; b.classList.add("tap"); } }, { passive: true });
    b.addEventListener("animationend", () => b.classList.remove("tap"));
  };
  D.packages.forEach((p, i) => {
    const prev = D.packages[i - 1], own = p.groups.filter((g) => !prev || !prev.groups.includes(g));
    const c = el("article", "card" + (p.best ? " best" : ""));
    c.innerHTML = `<div class="card-top"><h3>${esc(p.name)}</h3>${p.best ? '<span class="tag">Best value</span>' : ""}</div>
      <p class="tagline">${esc(p.tagline)}</p>
      <p class="price"><span class="sr">${L ? `Launch price $${p.price}, regular price $${p.price + L.off}, you save $${L.off}` : `$${p.price}`}</span><span class="now" aria-hidden="true">$${p.price}</span>${L ? `<span class="was" aria-hidden="true"><b>$${p.price + L.off}</b></span><span class="save" aria-hidden="true">Save $${L.off}</span>` : ""}</p>
      <p class="once">${L ? "Launch price, one-time payment" : "One-time payment"}</p>`;
    const b = el(OPEN ? "a" : "span", "btn pane", `<i class="glint" aria-hidden="true"></i><span>${OPEN ? `Buy ${esc(p.name)} for $${p.price}` : "Coming soon"}</span>`);
    if (OPEN) { b.href = ST[p.id]; b.rel = "noopener"; b.addEventListener("click", () => hit("buy_" + p.id)); } else b.setAttribute("aria-disabled", "true");
    const buy = el("div", "buy"); buy.append(b); glass(b);
    c.append(buy, el("p", "plus", prev ? `Everything in ${esc(prev.name)}, plus:` : "What you get:"), el("ul", "", own.map((g) => `<li>${esc(D.groups[g])}</li>`).join("")));
    cards.append(c);
  });
  // ---- price reveal: every card waits for itself. It starts when its own price, button and the line under the button are
  // on screen (so the price is well inside the screen by then), and plays once.
  let last = -1e9; const due = [], start = (c) => { due.push(c); if (due.length === 1) setTimeout(() => due.splice(0).sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1).forEach(play), 0); };   // left to right
  const BITS = [[-58, -26, 6], [-34, -42, 5], [4, -48, 7], [38, -40, 5], [62, -22, 6], [64, 16, 5], [-62, 14, 5], [22, 38, 6]];
  const play = (c) => {
    const pr = c.querySelector(".price"), now = pr.querySelector(".now"), t = performance.now(), d = Math.max(0, last + 160 - t); last = t + d;   // cards seen together follow each other
    c.style.setProperty("--d", d / 1000 + "s");
    const bits = BITS.map(([x, y, s], i) => {
      const e = el("i", "bit"); e.setAttribute("aria-hidden", "true");
      e.style.cssText = `--ox:${now.offsetLeft + now.offsetWidth / 2}px;--x:${x * 1.150}px;--y:${y}px;--s:${s}px;--w:${(i % 3) * .03}s;--a:${i % 2 ? 80 : -60}deg;--c:${["#ffb347", "#ff7a3d", "rgba(255,226,190,.85)"][i % 3]};--b:${i % 3 === 2 ? "1px 3px" : "50%"}`;
      pr.append(e); return e;
    });
    c.classList.replace("arm", "run");
    setTimeout(() => { bits.forEach((e) => e.remove()); c.classList.remove("run"); }, d + 2000);
  };
  if (canIO && !calm && L) [...cards.children].forEach((c) => {
    const now = c.querySelector(".now"), was = c.querySelector(".was"), btn = c.querySelector(".plus"), seen = {};
    const fit = () => { was.style.setProperty("--dx", now.offsetLeft - was.offsetLeft + "px"); was.style.setProperty("--k", parseFloat(getComputedStyle(now).fontSize) / parseFloat(getComputedStyle(was).fontSize)); };
    fit(); c.classList.add("arm", "low");
    const o = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.target === c) { if (e.intersectionRect.height > 70) c.classList.remove("low"); }
        else seen[e.target === btn ? "btn" : "price"] = e.intersectionRatio >= (e.target === btn ? .9 : .95);
      });
      if (seen.btn && seen.price) { o.disconnect(); c.classList.remove("low"); fit(); start(c); }
    }, { threshold: [0, .1, .2, .9, .95, 1] });
    [c, now, btn].forEach((x) => o.observe(x));
  });
  $("#compare").innerHTML = "<thead><tr><th>Feature</th>" + D.packages.map((p) => `<th>${esc(p.name)}</th>`).join("") + "</tr></thead><tbody>" +
    D.features.map((f) => "<tr><td>" + esc(f.title) + "</td>" + D.packages.map((p) => p.groups.includes(f.group) ? '<td class="y"><span aria-label="Yes">✓</span></td>' : '<td class="n"><span aria-label="No">–</span></td>').join("") + "</tr>").join("") + "</tbody>";

  // ---- buttons outside the cards only scroll to the packages (never counted as a Buy click)
  $("#nav-buy").textContent = OPEN ? "Buy now" : "Coming soon";
  $("#hero-buy").textContent = OPEN ? `Buy now, from $${from}` : `Coming soon, from $${from}`;
  $("#bar-price").textContent = `From $${from}`;
  const bar = $("#buybar");
  if (canIO) {                                                  // hidden while the hero button or the packages are on screen
    const on = new Set(), bio = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? on.add(e.target) : on.delete(e.target))); bar.classList.toggle("up", on.size === 0); });
    [$("#hero-buy"), $("#price-cards"), $(".foot")].forEach((x) => bio.observe(x)); bar.hidden = false;
  }

  // ---- phone menu closes after a tap
  const menu = $(".menu"); menu.addEventListener("click", (e) => { if (e.target.tagName === "A") menu.open = false; });
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") menu.open = false; });

  // ---- full guide (a YouTube link in data.js): nothing from YouTube loads before the visitor presses play
  const yt = (D.guideVideo || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  if (yt) {
    const b = el("button", "guide-card", '<img src="media/new/guide.jpg" alt="" loading="lazy" width="1280" height="720"><span class="big glass"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.500z"/></svg></span><span class="guide-t">Watch the full guide <small>18 min</small></span>');
    b.type = "button";
    b.onclick = () => { const f = el("iframe", "guide-video"); Object.assign(f, { src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1`, title: "NFX Timeline full guide", allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", allowFullscreen: true }); b.replaceWith(f); };
    $("#guide-slot").append(b);
  }
})();
