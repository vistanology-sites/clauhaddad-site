/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — mapa 3D do pé
   Camada de comportamento: faces, pinos, leitura lateral
   ============================================================ */
(() => {
  "use strict";
  const { $, $$, waLink } = window.CH;

  const stage = $("#footStage");
  const orbit = $("#footOrbit");
  const readout = $("#footReadout");
  if (!stage || !orbit || !readout) return;

  /* os dados vivem em regions.js: o mapa reduzido da versao curta le a mesma fonte */
  const REGIONS = window.CH.footRegions;
  if (!REGIONS) return;

  const VIEWS = ["planta", "dorso", "lateral"];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  let atual = null;

  /* ---------- pinos gerados a partir dos dados ---------- */
  Object.keys(REGIONS).forEach((key) => {
    const r = REGIONS[key];
    const face = $(`[data-face="${r.view}"]`, orbit);
    if (!face) return;
    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = "foot-pin";
    pin.dataset.region = key;
    pin.style.setProperty("--x", r.x + "%");
    pin.style.setProperty("--y", r.y + "%");
    pin.style.setProperty("--i", Object.keys(REGIONS).indexOf(key));
    if (r.x > 58) pin.dataset.flip = "1";
    pin.setAttribute("aria-label", `${r.label} — ${r.title}`);
    pin.innerHTML = `<span class="foot-pin-dot" aria-hidden="true"></span><span class="foot-pin-label">${esc(r.label)}</span>`;
    pin.addEventListener("click", () => abrirRegiao(key));
    pin.addEventListener("mouseenter", () => destacar(key, true));
    pin.addEventListener("mouseleave", () => { if (atual !== key) destacar(key, false); });
    face.appendChild(pin);
  });

  function destacar(key, on) {
    const r = REGIONS[key];
    const pin = $(`.foot-pin[data-region="${key}"]`, orbit);
    const shape = $(`[data-region="${key}"]`, orbit);
    if (pin) pin.classList.toggle("is-hi", on);
    if (shape) shape.classList.toggle("is-hi", on);
  }

  function limpar() {
    $$(".foot-pin.is-hi", orbit).forEach((p) => p.classList.remove("is-hi"));
    $$(".foot-region.is-hi", orbit).forEach((s) => s.classList.remove("is-hi"));
    $$(".foot-pin.is-on", orbit).forEach((p) => p.classList.remove("is-on"));
    $$(".foot-region.is-on", orbit).forEach((s) => s.classList.remove("is-on"));
  }

  function selecionar(key) {
    const r = REGIONS[key];
    if (!r) return;
    if (atual === key) { fechar(); return; }
    limpar();
    atual = key;
    if (r.view !== vista) irPara(r.view);
    const pin = $(`.foot-pin[data-region="${key}"]`, orbit);
    const shape = $(`[data-region="${key}"]`, orbit);
    if (pin) pin.classList.add("is-on");
    if (shape) shape.classList.add("is-on");
    orbit.classList.add("has-focus");
    readout.innerHTML =
      `<p class="foot-read-kicker">${esc(r.label)}</p>` +
      `<h3 class="foot-read-title">${esc(r.title)}</h3>` +
      `<p class="foot-read-lead">${esc(r.lead)}</p>` +
      `<h4 class="foot-read-sub">O que é feito na sessão</h4>` +
      `<ul class="foot-read-list">${r.care.map((c) => `<li><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span>${esc(c)}</span></li>`).join("")}</ul>` +
      `<ul class="foot-read-tags">${r.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` +
      `<div class="foot-read-actions">` +
      `<button type="button" class="btn btn-dark" data-modal-open="${r.modal}" data-regioes="${key}"><span>Abrir explicação completa</span><svg class="icon" aria-hidden="true"><use href="#i-diag"/></svg></button>` +
      `<a class="text-cta" href="${waLink(r.wa)}" target="_blank" rel="noopener"><span>Falar desse ponto</span><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>` +
      `</div>`;
    readout.classList.remove("is-in");
    void readout.offsetWidth;
    readout.classList.add("is-in");
  }

  function abrirRegiao(key) {
    const r = REGIONS[key];
    if (!r) return;
    if (atual !== key) selecionar(key);
    const pin = $(`.foot-pin[data-region="${key}"]`, orbit);
    if (pin && window.CH.openModal) {
      pin.dataset.mapRegion = key;
      window.CH.openModal(r.modal, pin);
    }
  }

  function fechar() {
    atual = null;
    limpar();
    orbit.classList.remove("has-focus");
    readout.classList.remove("is-in");
    readout.innerHTML = readout.dataset.padrao;
  }

  readout.dataset.padrao = readout.innerHTML;

  /* ---------- troca de vista (prisma 3D) ---------- */
  let vista = "planta";
  function irPara(v) {
    vista = v;
    const n = VIEWS.indexOf(v);
    orbit.style.setProperty("--turn", n * -120 + "deg");
    $$(".foot-face", orbit).forEach((f) => f.classList.toggle("is-on", f.dataset.face === v));
    $$("[data-view-btn]", stage).forEach((b) => {
      const on = b.dataset.viewBtn === v;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
  }
  $$("[data-view-btn]", stage).forEach((b) => {
    b.addEventListener("click", () => irPara(b.dataset.viewBtn));
  });

  /* ---------- inclinação pelo ponteiro ---------- */
  if (!reduced && canHover) {
    let raf = 0;
    stage.addEventListener("pointermove", (e) => {
      const box = stage.getBoundingClientRect();
      if (!box.width) return;
      const px = (e.clientX - box.left) / box.width - 0.5;
      const py = (e.clientY - box.top) / box.height - 0.5;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        orbit.style.setProperty("--ry", (px * 15).toFixed(2) + "deg");
        orbit.style.setProperty("--rx", (py * -9).toFixed(2) + "deg");
      });
    });
    stage.addEventListener("pointerleave", () => {
      orbit.style.setProperty("--ry", "0deg");
      orbit.style.setProperty("--rx", "0deg");
    });
  }

  /* ---------- girar arrastando ---------- */
  let arrasto = null;
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".foot-pin, [data-view-btn], .foot-readout")) return;
    arrasto = { x: e.clientX, turn: VIEWS.indexOf(vista) * -120 };
    orbit.classList.add("is-drag");
  });
  window.addEventListener("pointermove", (e) => {
    if (!arrasto) return;
    const d = (e.clientX - arrasto.x) / Math.max(220, stage.clientWidth) * 120;
    orbit.style.setProperty("--turn", arrasto.turn + d + "deg");
  });
  window.addEventListener("pointerup", (e) => {
    if (!arrasto) return;
    const d = (e.clientX - arrasto.x) / Math.max(220, stage.clientWidth) * 120;
    const alvo = Math.round((arrasto.turn + d) / -120);
    arrasto = null;
    orbit.classList.remove("is-drag");
    irPara(VIEWS[Math.max(0, Math.min(VIEWS.length - 1, alvo))]);
  });

  /* ---------- regiões clicáveis no desenho ---------- */
  $$(".foot-region", orbit).forEach((g) => {
    const key = g.dataset.region;
    if (!REGIONS[key]) return;
    g.addEventListener("click", () => abrirRegiao(key));
    g.addEventListener("mouseenter", () => destacar(key, true));
    g.addEventListener("mouseleave", () => { if (atual !== key) destacar(key, false); });
  });

  /* ---------- entrada por scroll ---------- */
  const shell = $("#footShell");  if (shell && !reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((en) => {
        if (en.isIntersecting) {
          shell.classList.add("in");
          io.disconnect();
        }
      });
    }, { threshold: 0.2 });
    io.observe(shell);
  } else if (shell) {
    shell.classList.add("in");
  }
  /* ---------- API para os modais ---------- */
  window.CH.footMapGo = (key) => {
    if (!REGIONS[key]) return;
    if (atual !== key) selecionar(key);
    stage.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  };
  /* chegada de outro indice de pagina: index.html?mapa=<regiao> abre a regiao pedida */
  const regiaoPedida = new URLSearchParams(location.search).get("mapa");
  if (regiaoPedida && REGIONS[regiaoPedida]) {
    setTimeout(() => window.CH.footMapGo(regiaoPedida), reduced ? 0 : 620);
  }
})();
