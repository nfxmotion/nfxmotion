(() => {
  // visit counter: counts page opens and Buy clicks only, no visitor data; a failure never affects the page
  const hit = (w) => { try { if (location.hostname === "nfxmotion.com") navigator.sendBeacon("https://count.nfxmotion.com/hit", w); } catch (e) {} };
  hit("store");
  const D = window.NFX;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pkgsWith = (g) => D.packages.filter((p) => p.groups.includes(g));

  const state = { pkg: "full" };
  const L = D.launch && D.launch.off ? D.launch : null;
  const was = (p) => (L ? `<s class="was">$${p.price + L.off}</s> ` : "");

  // ---- social links (shown only when filled in data.js)
  const soc = $("#social");
  if (D.links.youtube) soc.append(Object.assign(el("a", "", "Watch on YouTube ↗"), { href: D.links.youtube, target: "_blank", rel: "noopener" }));
  if (D.links.instagram) soc.append(Object.assign(el("a", "", "Instagram ↗"), { href: D.links.instagram, target: "_blank", rel: "noopener" }));
  // ---- credits + official seller (from data.js)
  const S = D.seller || {};
  const sellerName = S.business || S.name;
  $("#credits").textContent = D.credits + (S.name ? " & " + S.name : "") + " · NFX Motion";
  $("#seller-line").textContent = sellerName ? `Sold by ${sellerName}${S.country ? ", " + S.country : ""}.` : "";
  document.querySelectorAll(".mail").forEach((a) => { a.href = "mailto:" + D.supportEmail; a.textContent = D.supportEmail; });

  // ---- features
  const list = $("#feature-list");
  D.features.forEach((f) => {
    const card = el("article", "feat");
    const txt = el("div", "feat-text");
    const badges = el("div", "badges");
    D.packages.forEach((p) => badges.append(el("span", "badge" + (p.groups.includes(f.group) ? " on" : ""), p.name)));
    txt.append(badges, el("h3", "", esc(f.title)), el("p", "", esc(f.text)));
    const media = el("div", "feat-media");
    if (f.video) {
      const v = el("video");
      Object.assign(v, { src: f.video, muted: true, loop: true, autoplay: true, playsInline: true, preload: "metadata" });
      v.setAttribute("muted", "");
      media.classList.add("has-video");
      media.append(v);
    } else {
      media.classList.add("slot");
      media.innerHTML = `<div>Screen recording<br><small>Coming soon</small></div>`;
    }
    card.append(txt, media);
    list.append(card);
  });

  // ---- price cards + comparison
  const groupIds = Object.keys(D.groups);
  const cards = $("#price-cards");
  if (L) cards.before(el("div", "launch-banner", `🎉 <b>${esc(L.label)}</b>: $${L.off} off every package, for the launch only.`));
  D.packages.forEach((p) => {
    const c = el("div", "card" + (p.best ? " best" : ""));
    if (p.best) c.append(el("span", "tag", "Best value"));
    c.append(el("h3", "", p.name), el("div", "price", `${was(p)}$${p.price} <small>one-time</small>`));
    if (L) c.append(el("p", "save", `${esc(L.label)}: save $${L.off}`));
    c.append(el("p", "muted", esc(p.tagline)));
    const ul = el("ul");
    groupIds.forEach((g) => ul.append(el("li", p.groups.includes(g) ? "" : "off", esc(D.groups[g]))));
    c.append(ul);
    const b = el("button", "btn" + (p.best ? "" : " btn-ghost"), `Choose ${p.name}`);
    b.onclick = () => { setPkg(p.id); $("#buy").scrollIntoView({ behavior: "smooth" }); };
    c.append(b);
    cards.append(c);
  });

  const cmp = $("#compare");
  let head = "<tr><th>Feature</th>" + D.packages.map((p) => `<th>${p.name}<br><span class="muted">${was(p)}$${p.price}</span></th>`).join("") + "</tr>";
  let rows = D.features.map((f) => "<tr><td>" + esc(f.title) + "</td>" +
    D.packages.map((p) => p.groups.includes(f.group) ? '<td class="y">✓</td>' : '<td class="n">–</td>').join("") + "</tr>").join("");
  cmp.innerHTML = "<thead>" + head + "</thead><tbody>" + rows + "</tbody>";

  // ---- configurator
  const pkgPick = $("#pkg-pick");
  D.packages.forEach((p) => {
    const b = el("button", "pkg", `<div><b>${p.name}</b><span>${esc(p.tagline)}</span></div><div class="p">${was(p)}$${p.price}</div>`);
    b.dataset.p = p.id;
    b.onclick = () => setPkg(p.id);
    pkgPick.append(b);
  });
  function setPkg(id) { state.pkg = id; render(); }

  // ---- launch video slot
  if (D.launchVideo) {
    const v = el("video");
    Object.assign(v, { src: D.launchVideo, poster: D.launchPoster || "", controls: true, playsInline: true, preload: "metadata" });
    v.className = "launch-video";
    $("#launch-slot").replaceWith(v);
  }

  // ---- quick-guide video (YouTube link or a local mp4; empty = "coming soon" slot)
  if (D.guideVideo) {
    const yt = D.guideVideo.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    let m;
    if (yt) {
      m = el("iframe");
      Object.assign(m, { src: `https://www.youtube-nocookie.com/embed/${yt[1]}`, title: "NFX Timeline quick guide",
        allow: "accelerometer; encrypted-media; gyroscope; picture-in-picture", allowFullscreen: true });
    } else {
      m = el("video");
      Object.assign(m, { src: D.guideVideo, controls: true, playsInline: true, preload: "metadata" });
    }
    m.className = "guide-video";
    $("#guide-slot").replaceWith(m);
  }

  // ---- checkout: Stripe Payment Links from data.js; until all 3 are filled the store says "Coming soon"
  const ST = D.stripe || {};
  const okLink = (u) => /^https:\/\/(buy|checkout)\.stripe\.com\//.test(u || "");
  const OPEN = D.packages.every((p) => okLink(ST[p.id]));
  if (OPEN) {
    const from = Math.min(...D.packages.map((p) => p.price));
    $("#nav-buy").textContent = "Buy now";
    $("#hero-buy").textContent = `Buy now — launch price from $${from}`;
    $("#pay-note").innerHTML = "<b>Secure checkout by Stripe.</b> Pay by card (and Apple Pay / Google Pay where available). Your license key arrives by e-mail a minute after payment.";
    const a = el("a", "btn btn-buy"); a.id = "buy-btn"; a.rel = "noopener";
    a.addEventListener("click", () => hit("buy_" + state.pkg));
    $("#buy-btn").replaceWith(a);
  }

  function render() {
    pkgPick.querySelectorAll(".pkg").forEach((b) => b.classList.toggle("active", b.dataset.p === state.pkg));
    const p = D.packages.find((x) => x.id === state.pkg);
    if (OPEN) { $("#buy-btn").href = ST[p.id]; $("#buy-btn").textContent = `Buy ${p.name} — $${p.price}`; }
    else $("#buy-btn").textContent = `${p.name} — $${p.price} · Coming soon`;
    $("#summary").innerHTML =
      `<h3>Your order</h3>
       <div class="row"><span>${D.product} ${p.name}</span><span>$${L ? p.price + L.off : p.price}</span></div>
       ${L ? `<div class="row save-row"><span>${esc(L.label)}</span><span>−$${L.off}</span></div>` : ""}
       <div class="row"><span>Blender</span><span>5.0 – 5.3</span></div>
       <div class="row"><span>Checkout</span><span>${OPEN ? "Stripe" : "Opens soon"}</span></div>
       <div class="row total"><span>Total</span><span>$${p.price}</span></div>
       <p class="muted small">One-time. Includes all future updates for this package and 2 computers.</p>
       <ul>${groupIds.map((g) => `<li class="${p.groups.includes(g) ? "" : "off"}">${esc(D.groups[g])}</li>`).join("")}</ul>`;
  }

  let tt;
  function toast(msg) {
    let t = $(".toast"); if (!t) { t = el("div", "toast"); document.body.append(t); }
    t.textContent = msg; clearTimeout(tt); tt = setTimeout(() => t.remove(), 5000);
  }

  render();
})();
