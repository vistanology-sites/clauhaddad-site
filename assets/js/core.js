/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — núcleo compartilhado
   helpers, WhatsApp padrão, loop único de scroll, trava de rolagem
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* mensagem mandatória da cliente — nunca alterar o texto-base */
  const WA_NUMBER = "5513981440155";
  const WA_MESSAGE = "Olá, Clau! Conheci seu site e gostaria de informações sobre atendimento e horários disponíveis.";
  const waLink = (topic) =>
    `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(topic ? `${WA_MESSAGE} (${topic}).` : WA_MESSAGE)}`;

  const iniciarEspera = (controle, mensagem) => {
    const indicador = document.createElement("span");
    indicador.className = "action-indicator";
    indicador.setAttribute("aria-hidden", "true");
    controle.setAttribute("aria-busy", "true");
    controle.append(indicador);
    let aviso;
    const anunciar = setTimeout(() => {
      aviso = document.createElement("span");
      aviso.className = "action-status";
      aviso.setAttribute("role", "status");
      (controle.closest("dialog") || document.body).append(aviso);
      requestAnimationFrame(() => { aviso.textContent = mensagem; });
    }, 180);
    return () => {
      clearTimeout(anunciar);
      aviso?.remove();
      indicador.remove();
      controle.removeAttribute("aria-busy");
    };
  };

  /* um único loop de rAF para todos os consumidores de scroll */
  const callbacks = [];
  let ticking = false;
  const run = () => {
    ticking = false;
    const y = window.scrollY;
    CH.scrollY = y;
    for (const cb of callbacks) cb(y);
  };
  const schedule = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(run);
  };
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule, { passive: true });

  /* trava de rolagem: overflow sozinho nao segura o Safari iOS, o body precisa sair do fluxo */
  let lockDepth = 0;
  let savedY = 0;
  const lockScroll = () => {
    if (lockDepth === 0) {
      savedY = window.scrollY;
      document.body.style.top = `-${savedY}px`;
      document.body.classList.add("modal-open");
    }
    lockDepth += 1;
  };
  /* restore:false quando a pagina vai ser reposicionada de proposito logo apos
     fechar (modal -> mapa anatamico), para nao brigar com o scrollIntoView */
  const unlockScroll = (opts) => {
    lockDepth = Math.max(0, lockDepth - 1);
    if (lockDepth > 0) return;
    document.body.classList.remove("modal-open");
    document.body.style.top = "";
    /* instant: com o smooth global do html isto virava uma animacao de volta
       ao savedY, concorrente com o scrollIntoView do link acabado de clicar */
    if (!opts || opts.restore !== false) window.scrollTo({ top: savedY, behavior: "instant" });
  };

  const CH = (window.CH = {
    $,
    $$,
    reduced: reduced.matches,
    scrollY: window.scrollY,
    state: { playing: false, finalVisible: false },
    waLink,
    iniciarEspera,
    onScroll(cb) {
      callbacks.push(cb);
      cb(window.scrollY);
    },
    refresh() {
      schedule();
    },
    lockScroll,
    unlockScroll,
    /* respeita alteração de preferência em tempo real */
    onReducedChange(cb) {
      reduced.addEventListener("change", (e) => cb(e.matches));
    },
  });

  if (document.documentElement.dataset) {
    document.documentElement.dataset.js = "1";
    /* notas internas de producao ficam fora da versao publica: ?checklist=1 as revela */
    if (new URLSearchParams(location.search).has("checklist")) {
      document.documentElement.dataset.checklist = "1";
    }
  }
})();
