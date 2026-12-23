/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — interface
   FAQ, vídeo sob demanda, CTAs flutuantes
   ============================================================ */
(() => {
  "use strict";
  const { $, $$, state, reduced, onScroll, iniciarEspera } = window.CH;

  /* ---------- FAQ (acordeão de item único) ---------- */
  const faqList = $(".faq-list");
  if (faqList) {
    faqList.addEventListener("click", (e) => {
      const q = e.target.closest(".faq-q");
      if (!q) return;
      const item = q.closest(".faq-item");
      const wasOpen = item.classList.contains("open");
      $$(".faq-item.open", faqList).forEach((it) => {
        it.classList.remove("open");
        $(".faq-q", it).setAttribute("aria-expanded", "false");
        $(".faq-a", it).inert = true;
      });
      if (!wasOpen) {
        item.classList.add("open");
        q.setAttribute("aria-expanded", "true");
        $(".faq-a", item).inert = false;
      }
    });
  }

  /* ---------- vídeo: só carrega/play quando a pessoa pede ---------- */
  $$(".video-shell").forEach((shell) => {
    const video = $("video", shell);
    const cover = $(".video-cover", shell);
    if (!video || !cover) return null;
    const mostrarPoster = () => {
      if (!video.poster && video.dataset.poster) video.poster = video.dataset.poster;
    };
    if (video.dataset.poster) {
      const posterObserver = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          mostrarPoster();
          posterObserver.disconnect();
        }
      }, { rootMargin: "200px" });
      posterObserver.observe(shell);
    }
    const hint = $(".video-cover-hint", cover);
    const say = (txt) => {
      const dur = shell.dataset.dur || "";
      if (hint) hint.textContent = dur ? `${txt} · ${dur}` : txt;
    };
    say("toque para assistir");
    const setPlaying = (on) => {
      shell.classList.toggle("playing", on);
      video.controls = on;
      state.playing = $$(".video-shell.playing").length > 0;
      window.CH.refresh();
    };
    shell.chVideo = { say, setPlaying };
    cover.addEventListener("click", () => {
      if (cover.hasAttribute("aria-busy")) return;
      mostrarPoster();
      const encerrarEspera = iniciarEspera(cover, "Carregando vídeo");
      $$("video", document).forEach((v) => {
        if (v !== video && !v.paused) v.pause();
      });
      video
        .play()
        .then(() => setPlaying(true))
        .catch((erro) => {
          if (erro.name !== "AbortError") say("toque para tentar novamente");
        })
        .finally(encerrarEspera);
    });
    video.addEventListener("pause", () => {
      /* ended = fim natural; readyState 0 = troca de clipe em curso */
      if (video.ended || video.readyState === 0) return;
      setPlaying(false);
      say("toque para continuar");
    });
    video.addEventListener("ended", () => {
      setPlaying(false);
      video.currentTime = 0;
      say("assistir novamente");
    });
    /* sai da tela → para de tocar (bateria e dados no celular) */
    new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting && !video.paused) video.pause();
        });
      },
      { threshold: 0.2 }
    ).observe(shell);
  });

  /* ---------- mapa: o endereço fica visível até o embed responder ---------- */
  const mapCard = $(".map-card");
  const mapFrame = mapCard && $("iframe", mapCard);
  if (mapFrame) {
    mapFrame.addEventListener("load", () => mapCard.classList.add("loaded"));
  }

  /* ---------- CTA final visível? (esconde barra fixa ao chegar) ---------- */
  const final = $("#agendar");
  if (final) {
    new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          state.finalVisible = e.isIntersecting;
          window.CH.refresh();
        });
      },
      { threshold: 0.2 }
    ).observe(final);
  }

  /* ---------- CTA flutuante ----------
     surge depois da hero e recua sempre que algo na pagina assume a decisao
     de contato: um dialog aberto, o menu, um video em execucao ou o CTA final */
  const fab = $("#fabWhatsapp");
  if (fab) {
    const ocupado = () =>
      !!document.querySelector("dialog[open]") || document.body.classList.contains("menu-open");
    /* o rodape e a ultima parada da conversa: sobre os contatos dele o botao nao */
    /* tem nada a acrescentar e ainda cobre o telefone e o WhatsApp do rodape    */
    let rodape = null;
    const rodapeVisivel = () => {
      if (!rodape) rodape = document.querySelector(".site-footer");
      if (!rodape) return false;
      const r = rodape.getBoundingClientRect();
      return r.top < innerHeight - 40;
    };
    /* o botao nao pode engolir nada: testa o retangulo dele contra a pilha de
       elementos que estao ali embaixo. recua quando rouba o toque de um controle
       (alvo pequeno coberto, ou superficie maior sob o botao) e onde a pagina ja
       marcou area intocavel (endereco, mapa, trilha de imagens) */
    const alvos = "a[href], button, address, input, select";
    const folga = 4;
    const cobreArea = (b, r) => {
      const ax = Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left));
      const ay = Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top));
      if (ax < 10 || ay < 10) return false;
      const inter = ax * ay;
      /* alvo cabe inteiro no botao = toque perdido; superficie maior (foto,
         fileira) sob mais da metade do botao = idem */
      const dentro =
        b.left >= r.left - folga && b.right <= r.right + folga &&
        b.top >= r.top - folga && b.bottom <= r.bottom + folga;
      return dentro || inter > r.width * r.height * 0.5;
    };
    const cobreAlgo = () => {
      const r = fab.getBoundingClientRect();
      if (r.width < 1) return false;
      const cantos = [
        [r.left + 3, r.top + 3],
        [r.right - 3, r.top + 3],
        [r.left + 3, r.bottom - 3],
        [r.right - 3, r.bottom - 3],
      ];
      for (const [x, y] of cantos) {
        const pilha = document.elementsFromPoint(x, y);
        for (const el of pilha) {
          if (el === fab || fab.contains(el) || el.contains(fab)) continue;
          if (el.closest(".chapter-rail") || el.closest(".site-header")) continue;
          if (el.closest("[data-fab-area]")) return true;
          if (!el.matches(alvos)) continue;
          const b = el.getBoundingClientRect();
          if (b.width < 1 || b.height < 1) continue;
          if (cobreArea(b, r)) return true;
        }
      }
      return false;
    };
    /* descendo = a pessoa esta lendo, o botao sai da frente; subindo = ela procura decidir */
    let ultimo = 0;
    let guardado = false;
    onScroll((y) => {
      if (y > ultimo + 8) guardado = true;
      else if (y < ultimo - 8) guardado = false;
      ultimo = y;
      const show =
        !guardado && y > innerHeight * 0.55 && !state.playing && !state.finalVisible &&
        !ocupado() && !rodapeVisivel() && !cobreAlgo();
      fab.classList.toggle("visible", show);
    });
    /* dialog e menu mudam sem disparar scroll */
    document.addEventListener("toggle", (e) => {
      if (e.target && e.target.tagName === "DIALOG") window.CH.refresh();
    });
  }

  /* ---------- faixa de registros: o arraste vira algo visível ----------
     barra que mostra o quanto falta, contador do card no centro e setas para
     quem está no mouse. sem isso a faixa parece uma foto cortada ao meio */
  const reel = document.querySelector("[data-reel]");
  if (reel) {
    const prog = $("#reelProg");
    const count = $("#reelCount");
    const cards = $$(".c-reel-item", reel);
    const setas = $$("[data-reel-go]");
    const passo = () => {
      const larg = cards.length ? cards[0].getBoundingClientRect().width : reel.clientWidth * 0.7;
      return Math.max(larg + 12, reel.clientWidth * 0.5);
    };
    const pinta = () => {
      const max = reel.scrollWidth - reel.clientWidth;
      const p = max > 4 ? Math.min(1, Math.max(0, reel.scrollLeft / max)) : 1;
      if (prog) prog.style.transform = "scaleX(" + (0.12 + 0.88 * p).toFixed(3) + ")";
      const meio = reel.scrollLeft + reel.clientWidth / 2;
      let melhor = 0;
      let menor = Infinity;
      cards.forEach((el, i) => {
        const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - meio);
        if (d < menor) { menor = d; melhor = i; }
      });
      if (count && count.firstChild) count.firstChild.nodeValue = String(melhor + 1);
      setas.forEach((b) => {
        const dir = Number(b.getAttribute("data-reel-go"));
        b.disabled = dir < 0 ? reel.scrollLeft <= 4 : reel.scrollLeft >= max - 4;
      });
    };
    let quadro = 0;
    reel.addEventListener("scroll", () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(pinta);
    }, { passive: true });
    setas.forEach((b) =>
      b.addEventListener("click", () => {
        reel.scrollBy({
          left: Number(b.getAttribute("data-reel-go")) * passo(),
          behavior: reduced ? "auto" : "smooth",
        });
      })
    );
    window.addEventListener("resize", pinta);
    pinta();
  }
})();
