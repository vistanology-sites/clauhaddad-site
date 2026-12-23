/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — hub de vídeos reais
   Abas que trocam o clipe dentro do mesmo video-shell
   ============================================================ */
(() => {
  "use strict";
  const { $, $$ } = window.CH;

  const tabs = $("#filmTabs");
  const shell = $("#videoShell");
  if (!tabs || !shell) return;

  const items = $$("[role='tab']", tabs);
  const video = $("video", shell);
  const source = $("source", video);
  const cover = $(".video-cover", shell);
  const title = $("#filmTitle");
  const note = $("#filmNote");
  const meta = $("#filmDur");
  const explain = $("#filmExplain");
  if (!video || !source || !items.length) return;

  function linhas(el, texto) {
    el.textContent = "";
    texto.split("|").forEach((linha, i) => {
      if (i) el.appendChild(document.createElement("br"));
      el.append(linha);
    });
  }

  function ativar(btn, foco) {
    if (!btn || btn.classList.contains("is-on")) return;
    items.forEach((t) => {
      const on = t === btn;
      t.classList.toggle("is-on", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });

    const api = shell.chVideo;
    if (!video.paused) {
      video.pause();
      if (api) api.setPlaying(false);
    }
    source.src = btn.dataset.src;
    video.poster = btn.dataset.poster;
    video.setAttribute("aria-label", btn.dataset.aria);
    shell.dataset.dur = btn.dataset.dur;
    if (cover) cover.setAttribute("aria-label", `Reproduzir: ${$(".film-tab-name", btn).textContent}`);
    if (title) linhas(title, btn.dataset.title);
    if (note) note.textContent = btn.dataset.note;
    if (meta) meta.textContent = btn.dataset.dur;
    if (explain && btn.dataset.modal) explain.dataset.modalOpen = btn.dataset.modal;
    video.load();
    if (api) api.say("toque para assistir");
    if (foco) btn.focus();
  }

  tabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[role='tab']");
    if (btn) ativar(btn, false);
  });

  tabs.addEventListener("keydown", (e) => {
    const atual = items.indexOf(document.activeElement);
    if (atual < 0) return;
    const passos = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let alvo = null;
    if (e.key in passos) alvo = items[(atual + passos[e.key] + items.length) % items.length];
    else if (e.key === "Home") alvo = items[0];
    else if (e.key === "End") alvo = items[items.length - 1];
    if (!alvo) return;
    e.preventDefault();
    ativar(alvo, true);
  });
})();
