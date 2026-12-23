/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — galeria e lightbox
   ============================================================ */
(() => {
  "use strict";
  const { $, $$, reduced, lockScroll, unlockScroll, iniciarEspera } = window.CH;

  const abrirDestino = (hash, rolar = false) => {
    if (!hash || hash === "#") return;
    const alvo = document.getElementById(hash.slice(1));
    const album = alvo && alvo.closest("details.work-album");
    if (!album) return;
    album.open = true;
    if (rolar) requestAnimationFrame(() => alvo.scrollIntoView({ behavior: "instant", block: "start" }));
  };
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link) abrirDestino(link.hash);
  }, true);
  abrirDestino(location.hash, true);
  addEventListener("hashchange", () => abrirDestino(location.hash, true));

  const track = $("#galleryTrack");
  const bar = $("#galleryBar");
  if (!track) return;

  /* ---------- barra de progresso do carrossel ---------- */
  const updateBar = () => {
    if (!bar) return;
    const max = track.scrollWidth - track.clientWidth;
    const pct = max > 0 ? ((track.scrollLeft + track.clientWidth) / track.scrollWidth) * 100 : 100;
    bar.style.width = Math.max(12, Math.min(100, pct)) + "%";
  };
  track.addEventListener("scroll", updateBar, { passive: true });
  $("#mais-imagens")?.addEventListener("toggle", updateBar);
  window.addEventListener("resize", updateBar);
  updateBar();

  /* ---------- arrastar com inércia ---------- */
  let drag = null;
  let suppressClick = false;
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, left: track.scrollLeft, moved: false, v: 0, lastX: e.clientX, lastT: performance.now() };
  });
  track.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      track.classList.add("dragging");
      track.setPointerCapture(e.pointerId);
    }
    if (!drag.moved) return;
    track.scrollLeft = drag.left - dx;
    const now = performance.now();
    const dt = now - drag.lastT;
    if (dt > 0) drag.v = ((e.clientX - drag.lastX) / dt) * 16;
    drag.lastX = e.clientX;
    drag.lastT = now;
  });
  const endDrag = () => {
    if (!drag) return;
    const { moved, v } = drag;
    drag = null;
    track.classList.remove("dragging");
    if (!moved) return;
    suppressClick = true;
    setTimeout(() => {
      suppressClick = false;
    }, 80);
    if (reduced) return;
    let vel = -v;
    const glide = () => {
      if (Math.abs(vel) < 0.3) return;
      track.scrollLeft += vel;
      vel *= 0.94;
      requestAnimationFrame(glide);
    };
    glide();
  };
  track.addEventListener("pointerup", endDrag);
  track.addEventListener("pointercancel", endDrag);
  track.addEventListener("pointerleave", () => { if (!drag?.moved) drag = null; });
  track.addEventListener("dragstart", (e) => e.preventDefault());
  track.addEventListener(
    "click",
    (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );

  /* ---------- setas e teclado ---------- */
  const step = (dir) => {
    const item = $(".gallery-item", track);
    const w = item ? item.getBoundingClientRect().width + 22 : 320;
    track.scrollBy({ left: dir * w * 2, behavior: reduced ? "auto" : "smooth" });
  };
  const prev = $("#gPrev");
  const next = $("#gNext");
  if (prev) prev.addEventListener("click", () => step(-1));
  if (next) next.addEventListener("click", () => step(1));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    }
  });

  const abrirAlbum = () => {
    const alvo = document.getElementById(location.hash.slice(1));
    if (alvo?.matches(".work-album")) alvo.open = true;
  };
  abrirAlbum();
  window.addEventListener("hashchange", abrirAlbum);
  const albumUnhas = $("#registros-unhas");
  albumUnhas?.addEventListener("toggle", () => {
    const video = $("video", albumUnhas);
    if (!video) return;
    if (albumUnhas.open) {
      if (!video.poster) video.poster = video.dataset.poster;
      if (video.preload === "none") {
        video.preload = "metadata";
        video.load();
      }
    } else video.pause();
  });

  /* ---------- lightbox ---------- */
  const lb = $("#lightbox");
  const lbImage = $("#lbImage");
  const lbCaption = $("#lbCaption");
  const lbCounter = $("#lbCounter");
  const lbStatus = $("#lbStatus");
  if (!lb || !lbImage) return;

  const grupos = new Map();
  const fotos = new Map();
  $$("[data-lightbox]").forEach((btn) => {
    const img = $("img", btn);
    const fig = btn.closest("figure");
    const capEl = fig ? $("figcaption", fig) : null;
    const cap = capEl ? capEl.cloneNode(true) : null;
    const num = cap ? $(".g-num", cap) : null;
    if (num) num.remove();
    const album = btn.closest(".work-album");
    const flag = album ? "" : $(".flag-real", btn)
      ? $(".flag-clinical", btn)
        ? "registro real · conteúdo clínico"
        : "registro real"
      : "imagem ilustrativa";
    const grupo = album || btn.closest("#galleryTrack");
    if (!grupos.has(grupo)) grupos.set(grupo, []);
    const slides = grupos.get(grupo);
    fotos.set(btn, { slides, index: slides.length });
    slides.push({
      full: img.src.includes("-640.webp") ? img.src.replace("-640.webp", "-960.webp") : img.src,
      alt: img.alt,
      caption: [cap?.textContent.trim(), flag].filter(Boolean).join(" — "),
    });
  });

  let slides = [];
  let index = 0;
  let lastFocus = null;
  const lbPrev = $("#lbPrev", lb);
  const lbNext = $("#lbNext", lb);
  let carregamento = 0;
  let limparEspera = null;
  let aviso = 0;
  const show = async (i, controle) => {
    const pedido = ++carregamento;
    index = (i + slides.length) % slides.length;
    const s = slides[index];
    lbImage.style.opacity = "0";
    clearTimeout(aviso);
    limparEspera?.();
    limparEspera = controle ? iniciarEspera(controle, "Carregando imagem") : null;
    lbStatus.textContent = "";
    if (!controle) aviso = setTimeout(() => { lbStatus.textContent = "Carregando imagem…"; }, 180);
    lbImage.src = s.full;
    lbImage.alt = s.alt;
    if (lbCaption) lbCaption.textContent = s.caption;
    if (lbCounter) lbCounter.textContent = `${index + 1} / ${slides.length}`;
    try {
      await lbImage.decode();
      if (pedido === carregamento) {
        lbImage.style.opacity = "1";
        lbStatus.textContent = "";
      }
    } catch {
      if (pedido === carregamento) lbStatus.textContent = "Imagem indisponível. Tente abrir novamente.";
    } finally {
      if (pedido === carregamento) {
        clearTimeout(aviso);
        limparEspera?.();
        limparEspera = null;
      }
    }
  };

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lightbox]");
    const foto = fotos.get(btn);
    if (!foto || lb.open) return;
    lastFocus = btn;
    slides = foto.slides;
    lbPrev.hidden = lbNext.hidden = slides.length < 2;
    show(foto.index);
    lb.showModal();
    lockScroll();
  });
  lb.addEventListener("close", () => {
    carregamento++;
    clearTimeout(aviso);
    limparEspera?.();
    limparEspera = null;
    lbStatus.textContent = "";
    unlockScroll();
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  });
  lbPrev.addEventListener("click", () => show(index - 1, lbPrev));
  lbNext.addEventListener("click", () => show(index + 1, lbNext));
  $$("[data-lb-close]", lb).forEach((el) => el.addEventListener("click", () => lb.close()));
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(index - 1, lbPrev);
    if (e.key === "ArrowRight") show(index + 1, lbNext);
  });
  lbImage.style.transition = "opacity .3s";
})();
