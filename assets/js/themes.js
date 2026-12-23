/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — seletor de tema (revisao)
   Aparece so quando a URL traz ?tema=; em producao fica oculto.
   ============================================================ */
(() => {
  "use strict";
  if (!new URLSearchParams(location.search).has("tema")) return;

  const TEMAS = [
    ["lilas", "Lilás"],
    ["mare", "Maré"],
    ["noir", "Noir"],
    ["orquidea", "Orquídea"],
    ["rose", "Rosé"],
  ];
  const atual = () => document.documentElement.dataset.tema || "lilas";

  const caixa = document.createElement("div");
  caixa.className = "tema-switch";
  caixa.setAttribute("role", "group");
  caixa.setAttribute("aria-label", "Escolher identidade visual");
  caixa.innerHTML = TEMAS.map(
    ([id, nome]) =>
      `<button type="button" data-tema="${id}" aria-pressed="${id === atual()}">${nome}</button>`
  ).join("");

  caixa.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tema]");
    if (!btn) return;
    const id = btn.dataset.tema;
    document.documentElement.dataset.tema = id;
    try {
      localStorage.setItem("ch-tema", id);
    } catch (err) {
      /* arquivo local sem storage */
    }
    const url = new URL(location.href);
    url.searchParams.set("tema", id);
    history.replaceState(null, "", url);
    caixa.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
  });

  document.body.appendChild(caixa);
})();
