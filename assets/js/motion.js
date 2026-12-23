/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — movimento
   reveals, parallax, botões magnéticos, prévia de tratamento
   ============================================================ */
(() => {
  "use strict";
  const { $, $$, reduced, onScroll } = window.CH;

  /* ---------- reveals ---------- */
  const revealIO = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("in");
        revealIO.unobserve(e.target);
      }
    },
    { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
  );
  $$(".reveal").forEach((el) => revealIO.observe(el));

  /* ---------- parallax ---------- */
  const layers = $$("[data-parallax]").map((el) => ({
    target: el.firstElementChild,
    speed: parseFloat(el.dataset.parallax) || 0.04,
  }));
  if (!reduced) {
    onScroll(() => {
      for (const p of layers) {
        if (!p.target) continue;
        const r = p.target.getBoundingClientRect();
        if (r.bottom < -80 || r.top > innerHeight + 80) continue;
        const off = Math.max(-42, Math.min(42, (r.top + r.height / 2 - innerHeight / 2) * -p.speed));
        p.target.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
      }
    });
  }

  /* ---------- botões magnéticos (desktop) ---------- */
  if (matchMedia("(pointer: fine)").matches && !reduced) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) / r.width;
        const dy = (e.clientY - r.top - r.height / 2) / r.height;
        el.style.transform = `translate(${(dx * 7).toFixed(1)}px, ${(dy * 5).toFixed(1)}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------- espinha de progresso da sessão ---------- */
  const steps = $(".steps");
  if (steps) {
    const spine = () => {
      const r = steps.getBoundingClientRect();
      const p = (window.innerHeight * 0.58 - r.top) / Math.max(1, r.height);
      steps.style.setProperty("--prog", Math.max(0, Math.min(1, p)).toFixed(3));
    };
    onScroll(spine);
  }

  /* ---------- prévia flutuante do índice de tratamentos ---------- */
  const preview = $("#treatmentPreview");
  const previewImg = preview && $("img", preview);
  const previewFlag = preview && $(".t-preview-flag", preview);
  const rows = $$(".t-row[data-preview]");
  /* no toque não existe hover: cada linha já carrega a própria imagem */
  rows.forEach((row) => {
    if (row.querySelector(".t-thumb")) return;
    const thumb = document.createElement("span");
    thumb.className = "t-thumb";
    const img = document.createElement("img");
    img.src = row.dataset.preview;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    thumb.appendChild(img);
    row.insertBefore(thumb, row.children[1] || null);
  });
  if (preview && previewImg && matchMedia("(pointer: fine)").matches && !reduced) {
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let active = false;

    const loop = () => {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      preview.style.setProperty("--px", `${Math.round(cx - preview.offsetWidth / 2)}px`);
      preview.style.setProperty("--py", `${Math.round(cy - preview.offsetHeight / 2)}px`);
      raf = active ? requestAnimationFrame(loop) : 0;
    };
    const move = (e) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    rows.forEach((row) => {
      row.addEventListener("pointerenter", (e) => {
        previewImg.src = row.dataset.preview;
        if (previewFlag) previewFlag.textContent = /\/real-/.test(row.dataset.preview) ? "registro real" : "imagem ilustrativa";
        active = true;
        preview.classList.add("on");
        move(e);
        if (!raf) raf = requestAnimationFrame(loop);
      });
      row.addEventListener("pointerleave", () => {
        active = false;
        preview.classList.remove("on");
      });
    });
    const track = $(".treatment-index");
    if (track) track.addEventListener("pointermove", move, { passive: true });
  }
})();
