/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — navegação
   intro de marca, header, progresso, capítulo ativo, menu, véu
   ============================================================ */
(() => {
  "use strict";
  const { $, $$, reduced, onScroll } = window.CH;

  const header = $("#siteHeader");
  const telaEstreita = matchMedia("(max-width: 760px)");
  const paisagemMobile = matchMedia("(orientation: landscape) and (max-height: 510px) and (pointer: coarse)");
  const hero = $(".hero");
  const heroImg = $(".hero-arch img, .hero img");
  const intro = $("#intro");
  const introBar = $("#introBar");
  const veil = $("#veil");
  const yearEl = $("#year");

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- abertura de marca ----------
     A abertura dura três segundos, inclusive ao recarregar no celular. */
  const startHero = () => hero && hero.classList.add("in");
  try { sessionStorage.setItem("ch-intro", "1"); } catch { /* navegação local */ }
  if (!intro || !document.documentElement.classList.contains("intro-first")) {
    if (intro) intro.remove();
    startHero();
  } else {
    const pctEl = $("#introPct");
    const stepEl = $("#introStep");
    const duracao = 3000;
    const saida = reduced ? 0 : 350;
    const inicio = performance.now();
    let encerrada = false;
    let quadro = 0;
    let limpeza = 0;
    const removerIntro = () => {
      cancelAnimationFrame(quadro);
      clearTimeout(limpeza);
      intro.remove();
      document.documentElement.classList.remove("intro-first");
      startHero();
    };
    addEventListener("pagehide", removerIntro, { once: true });
    const finish = () => {
      if (encerrada) return;
      encerrada = true;
      cancelAnimationFrame(quadro);
      introBar.style.width = "100%";
      if (pctEl) pctEl.textContent = "100";
      if (stepEl) stepEl.textContent = "Pronto";
      intro.classList.add("done");
      if (hero) hero.classList.add("intro-entered");
      startHero();
      limpeza = setTimeout(removerIntro, saida);
    };
    $("#introSkip")?.addEventListener("click", finish, { once: true });
    const tick = () => {
      const tempo = performance.now() - inicio;
      const progresso = Math.min(99, Math.round(tempo / (duracao - saida) * 100));
      introBar.style.width = progresso + "%";
      if (pctEl) pctEl.textContent = String(progresso);
      if (tempo >= duracao - saida) return finish();
      quadro = requestAnimationFrame(tick);
    };
    quadro = requestAnimationFrame(tick);
  }

  /* ---------- header sticky ---------- */
  onScroll((y) => {
    if (header) header.classList.toggle("scrolled", y > 24);
  });

  /* ---------- capítulo ativo (menu, rail, mobile) ---------- */
  const navLinks = $$("[data-nav]");
  const dentro = new Set();
  let ultimo = null;
  const primeiraParada = navLinks.length ? navLinks[0].getAttribute("href") : null;
  const sectionIO = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) dentro.add(e.target.id);
        else dentro.delete(e.target.id);
      }
      let alvo = null;
      for (const a of navLinks) {
        const href = a.getAttribute("href");
        if (dentro.has(href.slice(1))) {
          alvo = href;
          break;
        }
      }
      /* faixa vazia acima da primeira parada = hero sem link na trilha (versao
         curta): ai a marcacao anterior precisa apagar. num capitulo sem parada
         no meio da pagina, ela continua acesa para o rail nao piscar aceso/apagado */
      if (!alvo) {
        const topo = primeiraParada && $(primeiraParada);
        alvo = topo && window.scrollY < topo.offsetTop ? null : ultimo;
      } else ultimo = alvo;
      navLinks.forEach((a) => {
        const on = a.getAttribute("href") === alvo;
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  navLinks.forEach((a) => {
    const sec = $(a.getAttribute("href"));
    if (sec) sectionIO.observe(sec);
  });

  /* ---------- menu mobile ---------- */
  const menu = $("#mobileMenu");
  const toggle = $("#menuToggle");
  if (menu && toggle) {
    let closeTimer = 0;
    const openMenu = () => {
      clearTimeout(closeTimer);
      menu.hidden = false;
      menu.inert = false;
      menu.scrollTop = 0;
      requestAnimationFrame(() => {
        if (toggle.getAttribute("aria-expanded") === "true") menu.classList.add("open");
      });
      toggle.classList.add("open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Fechar menu");
      document.body.classList.add("menu-open");
      /* o menu ocupa a tela inteira: sem a trava real o fundo continua rolando no iOS */
      window.CH.lockScroll();
      window.CH.refresh();
      const first = $(".mobile-menu-nav a", menu);
      if (first) first.focus({ preventScroll: true });
    };
    const closeMenu = () => {
      /* sem guarda, todo clique em âncora (inclusive dentro de um modal aberto)
         chamava unlockScroll e liberava a rolagem por baixo do diálogo */
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      menu.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
      menu.inert = true;
      document.body.classList.remove("menu-open");
      window.CH.unlockScroll();
      window.CH.refresh();
      if (reduced) menu.hidden = true;
      else closeTimer = setTimeout(() => {
        menu.hidden = true;
      }, 260);
    };
    window.CH.closeMobileMenu = closeMenu;
    toggle.addEventListener("click", () => (toggle.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu()));
    menu.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMenu();
        toggle.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = $$("a, button", menu);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------- passagem de capítulo (véu) ---------- */
  const goTo = (target) => target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const target = document.getElementById(a.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    /* vindo do menu, o fechar ja e a transicao: empilhar o veu por cima do
       clip ao mesmo tempo em que a pagina rola e o que aparece como travada */
    const vinhaDoMenu = document.body.classList.contains("menu-open");
    if (window.CH.closeMobileMenu) window.CH.closeMobileMenu();
    history.replaceState(null, "", a.getAttribute("href"));
    if (a.classList.contains("skip-link")) target.focus({ preventScroll: true });
    if (!veil || reduced || vinhaDoMenu || telaEstreita.matches || paisagemMobile.matches) {
      goTo(target);
      return;
    }
    veil.classList.add("on");
    let inDone = false;
    const inEnd = () => {
      if (inDone) return;
      inDone = true;
      clearTimeout(inFallback);
      veil.removeEventListener("animationend", inEnd);
      veil.classList.remove("on");
      veil.classList.add("off");
      goTo(target);
      let outDone = false;
      const outEnd = () => {
        if (outDone) return;
        outDone = true;
        clearTimeout(outFallback);
        veil.removeEventListener("animationend", outEnd);
        veil.classList.remove("off");
      };
      const outFallback = setTimeout(outEnd, 1000);
      veil.addEventListener("animationend", outEnd, { once: true });
    };
    const inFallback = setTimeout(inEnd, 900);
    veil.addEventListener("animationend", inEnd, { once: true });
  });
})();
