/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — mapa do pé na versão curta
   Só duas vistas e uma folha inferior: no celular o prisma 3D
   do site completo vira ruído. Os dados vêm de regions.js.
   ============================================================ */
(() => {
  "use strict";
  const CH = window.CH;
  if (!CH) return;
  const { $, $$, waLink } = CH;
  const REGIONS = CH.footRegions;

  const shell = $("#pe");
  const sheet = $("#cSheet");
  const body = $("#cSheetBody");
  const chips = $("#cPeChips");
  const legend = $("#cPeLegend");
  if (!shell || !sheet || !body || !chips || !REGIONS) return;

  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const VISTAS = ["planta", "dorso"];
  const teclas = (v) => Object.keys(REGIONS).filter((k) => REGIONS[k].view === v);

  let vista = "planta";
  let aberta = null;

  VISTAS.forEach((v) => {
    const host = $(`[data-pins="${v}"]`, shell);
    if (!host) return;
    teclas(v).forEach((k, i) => {
      const r = REGIONS[k];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "c-pe-pin";
      b.dataset.region = k;
      b.style.setProperty("--x", r.x + "%");
      b.style.setProperty("--y", r.y + "%");
      b.setAttribute("aria-label", `${i + 1}. ${r.label} — ${r.title}`);
      b.innerHTML = `<span class="c-pe-num" aria-hidden="true">${i + 1}</span>`;
      b.addEventListener("click", () => abrir(k));
      host.appendChild(b);
    });
  });

  function pintarChips() {
    const nomes = { planta: "Regiões da sola", dorso: "Regiões de cima" };
    if (legend) legend.textContent = nomes[vista];
    chips.innerHTML = teclas(vista)
      .map((k, i) => {
        const r = REGIONS[k];
        return `<li><button type="button" class="c-pe-chip${k === aberta ? " is-on" : ""}" data-region="${k}"><span class="c-pe-num" aria-hidden="true">${i + 1}</span><span>${esc(r.label)}</span></button></li>`;
      })
      .join("");
    $$(".c-pe-chip", chips).forEach((b) => b.addEventListener("click", () => abrir(b.dataset.region)));
  }

  function irPara(v) {
    if (v === vista) return;
    vista = v;
    $$(".c-pe-face", shell).forEach((f) => f.classList.toggle("is-on", f.dataset.cpe === v));
    $$(".c-pe-tab", shell).forEach((t) => {
      const on = t.dataset.cpe === v;
      t.classList.toggle("is-on", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    pintarChips();
  }
  $$(".c-pe-tab", shell).forEach((t) => t.addEventListener("click", () => irPara(t.dataset.cpe)));

  $$(".foot-region", shell).forEach((g) => {
    const k = g.dataset.region;
    if (!REGIONS[k]) return;
    g.addEventListener("click", () => abrir(k));
  });

  function abrir(k) {
    const r = REGIONS[k];
    if (!r) return;
    aberta = k;
    const n = teclas(r.view).indexOf(k) + 1;
    body.innerHTML =
      `<p class="c-sheet-kicker"><span class="c-pe-num" aria-hidden="true">${n}</span>${esc(r.label)}</p>` +
      `<h3 class="c-sheet-title">${esc(r.title)}</h3>` +
      `<p class="c-sheet-lead">${esc(r.lead)}</p>` +
      `<p class="c-sheet-sub">O que é feito na sessão</p>` +
      `<ul class="c-sheet-list">${r.care
        .map((c) => `<li><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span>${esc(c)}</span></li>`)
        .join("")}</ul>` +
      `<div class="c-sheet-actions">` +
      `<a class="btn btn-primary" href="${waLink(r.wa)}" target="_blank" rel="noopener"><svg class="icon" aria-hidden="true"><use href="#i-wa"/></svg><span>Falar disso</span><span class="shine" aria-hidden="true"></span></a>` +
      `<a class="c-sheet-more" href="index.html#mapa">Ver a explicação completa<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>` +
      `</div>`;
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
    $$(".c-pe-chip", chips).forEach((b) => b.classList.toggle("is-on", b.dataset.region === k));
    $$(".c-pe-pin", shell).forEach((b) => b.classList.toggle("is-on", b.dataset.region === k));
  }

  $$("[data-sheet-close]", sheet).forEach((b) => b.addEventListener("click", () => sheet.close()));
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) sheet.close();
  });

  pintarChips();
})();
