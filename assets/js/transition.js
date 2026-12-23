/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — navegacao entre paginas
   ============================================================ */
(() => {
  "use strict";
  const { iniciarEspera } = window.CH;
  let limpar = null;
  let prazo = 0;
  const chave = "ch-navegando";

  const encerrar = () => {
    clearTimeout(prazo);
    limpar?.();
    limpar = null;
    document.documentElement.classList.remove("nav-loading");
  };

  const sinalizar = (controle) => {
    if (limpar) return false;
    limpar = iniciarEspera(controle, "Abrindo página");
    document.documentElement.classList.add("nav-loading");
    try { sessionStorage.setItem(chave, "1"); } catch { /* navegação local */ }
    prazo = setTimeout(encerrar, 12000);
    return true;
  };

  addEventListener("pageshow", encerrar);
  addEventListener("pagehide", encerrar);
  try {
    if (sessionStorage.getItem(chave)) {
      sessionStorage.removeItem(chave);
      if (!window.CH.reduced) document.querySelector("main")?.animate(
        [{ opacity: 0.9 }, { opacity: 1 }],
        { duration: 190, easing: "ease-out" }
      );
    }
  } catch { /* navegação local */ }

  const outraPagina = (link) => {
    if (link.target && link.target !== "_self") return false;
    if (link.hasAttribute("download")) return false;
    const url = new URL(link.href);
    return url.origin === location.origin &&
      url.pathname !== location.pathname &&
      /(?:\/|\.html)$/.test(url.pathname);
  };

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest("a[href]");
    if (link && outraPagina(link) && !sinalizar(link)) e.preventDefault();
  });

  window.CH.travessia = (destino, controle) => {
    if (sinalizar(controle)) location.href = destino;
  };
})();
