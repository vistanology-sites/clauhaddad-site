/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — modais de conteúdo
   um <dialog> com três regiões (cabeçalho, conteúdo rolável, ação)
   + <template>s; WhatsApp contextual por assunto
   ============================================================ */
(() => {
  "use strict";
  const { $, $$, waLink, lockScroll, unlockScroll, reduced } = window.CH;

  const modal = $("#modal");
  const body = $("#modalBody");
  if (!modal || !body) return;

  const kickerEl = $("#modalKicker");
  const titleEl = $("#modalTitle");
  const foot = $("#modalFoot");
  const closeBtn = $(".modal-close", modal);
  let lastFocus = null;
  let presa = false;
  const checklistMarcado = new Set();
  const pausarVideos = (scope = body) => $$("video", scope).forEach((video) => video.pause());

  const soltar = (opts) => {
    if (!presa) return;
    presa = false;
    unlockScroll(opts);
  };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* faixa que amarra o modal ao mapa 3D do pé */
  const trilha = (trigger) => {
    const keys = trigger && trigger.dataset.regioes;
    if (!keys) return "";
    const nomes = window.CH.footRegions || {};
    const lista = keys.split(/\s+/).filter(Boolean).slice(0, 3);
    if (!lista.length) return "";
    const img = trigger.dataset.preview;
    return (
      '<div class="modal-trilha">' +
      (img ? `<img class="modal-trilha-img" src="${esc(img)}" width="96" height="120" alt="">` : "") +
      '<div class="modal-trilha-meta">' +
      '<p class="modal-trilha-kicker">Onde aparece no mapa</p>' +
      '<ul class="modal-trilha-regions">' +
      lista.map((k) => `<li>${esc((nomes[k] && nomes[k].label) || k)}</li>`).join("") +
      "</ul></div>" +
      `<button type="button" class="modal-trilha-go" data-goto-map="${esc(lista[0])}"><span>Ver no mapa</span><svg class="icon" aria-hidden="true"><use href="#i-rotate"/></svg></button>` +
      "</div>"
    );
  };

  /* A mídia só entra no documento quando o visitante abre os registros. */
  const galeria = (trigger) => {
    const fotos = ((trigger && trigger.dataset.media) || "").split(/\s+/).filter(Boolean).slice(0, 4);
    const filme = ((trigger && trigger.dataset.film) || "").split(/\s+/).filter(Boolean);
    if (!fotos.length && !filme.length) return "";
    const pecas = [];
    if (filme.length) {
      const poster = filme[1] ? ` poster="assets/img/${esc(filme[1])}"` : "";
      pecas.push(
        '<figure class="mg-tile mg-vid">' +
          `<video controls preload="none" playsinline${poster}>` +
          `<source src="assets/video/${esc(filme[0])}" type="video/mp4">` +
          "</video>" +
          '<figcaption class="mg-flag">vídeo real do consultório</figcaption>' +
        "</figure>"
      );
    }
    fotos.forEach((src) => {
      const real = /(^|\/)real-/.test(src);
      pecas.push(
        '<figure class="mg-tile">' +
          `<img src="${esc(src)}" width="640" height="800" loading="lazy" decoding="async" alt="">` +
          `<figcaption class="mg-flag">${real ? "registro real" : "imagem ilustrativa"}</figcaption>` +
        "</figure>"
      );
    });
    return '<div class="mg">' + pecas.join("") + "</div>";
  };

  const registro = (wrap, trigger) => {
    const tiras = galeria(trigger);
    const figuras = $$(".modal-media", wrap);
    if (!tiras && !figuras.length) return null;
    figuras.forEach((figura) => figura.remove());
    const material = document.createElement("template");
    if (tiras) material.innerHTML = tiras;
    else material.content.append(...figuras);

    const detalhes = document.createElement("details");
    detalhes.className = "modal-registro";
    const titulo = document.createElement("summary");
    const foto = material.content.querySelector("img");
    const temVideo = !!material.content.querySelector("video");
    if (foto) {
      detalhes.classList.add("tem-previa");
      const miniatura = document.createElement("img");
      miniatura.src = foto.getAttribute("src");
      miniatura.alt = "";
      miniatura.width = 80;
      miniatura.height = 72;
      miniatura.loading = "lazy";
      miniatura.decoding = "async";
      const texto = document.createElement("span");
      const chamada = document.createElement("strong");
      chamada.textContent = temVideo ? "Ver fotos e vídeo" : "Ampliar foto e registros";
      const legenda = document.createElement("small");
      const figura = foto.closest("figure");
      const caption = figura && figura.querySelector("figcaption");
      legenda.textContent = caption ? caption.textContent.trim() : "Prévia do registro";
      texto.append(chamada, legenda);
      titulo.append(miniatura, texto);
    } else {
      titulo.textContent = temVideo ? "Ver vídeo do cuidado" : "Ver registros do cuidado";
    }
    detalhes.append(titulo);
    titulo.addEventListener("click", () => {
      if (detalhes.open) pausarVideos(detalhes);
    });
    detalhes.addEventListener("toggle", () => {
      if (detalhes.open) detalhes.append(material.content);
      else pausarVideos(detalhes);
    });
    return detalhes;
  };

  /* conteúdo longo no celular pede a tela ampliada; curto, o bottom sheet */
  const longo = (wrap) => wrap.textContent.trim().length > 880 || wrap.querySelectorAll("li").length > 8;

  const prepararChecklist = (wrap) => {
    const lista = wrap.querySelector(".modal-list");
    if (!lista) return;
    const painel = document.createElement("div");
    painel.className = "checklist-painel";
    painel.innerHTML = '<div class="checklist-topo"><strong>Minha conferência</strong><span role="status" aria-live="polite"></span></div><progress max="100" value="0" aria-label="Itens conferidos"></progress><p>Marque os itens que você conversou ou conferiu na consulta.</p>';
    const itens = document.createElement("div");
    itens.className = "checklist-itens";
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "checklist-reset";
    reset.textContent = "Desmarcar todos";
    const caixas = [];
    Array.from(lista.children).forEach((li, i) => {
      const label = document.createElement("label");
      const caixa = document.createElement("input");
      caixa.type = "checkbox";
      caixa.checked = checklistMarcado.has(i);
      const texto = document.createElement("span");
      texto.append(...li.childNodes);
      label.append(caixa, texto);
      itens.append(label);
      caixas.push(caixa);
      caixa.addEventListener("change", () => {
        if (caixa.checked) checklistMarcado.add(i);
        else checklistMarcado.delete(i);
        atualizar();
      });
    });
    const atualizar = () => {
      const total = caixas.filter((c) => c.checked).length;
      painel.querySelector('[role="status"]').textContent = `${total} de ${caixas.length}`;
      painel.querySelector("progress").value = total / caixas.length * 100;
      reset.disabled = total === 0;
    };
    reset.addEventListener("click", () => {
      checklistMarcado.clear();
      caixas.forEach((c) => { c.checked = false; });
      atualizar();
    });
    painel.append(itens, reset);
    lista.replaceWith(painel);
    atualizar();
  };

  const open = (id, trigger) => {
    const tpl = document.getElementById(id);
    if (!tpl) return;

    const wrap = document.createElement("div");
    wrap.appendChild(tpl.content.cloneNode(true));
    if (id === "m-biosseguranca") prepararChecklist(wrap);

    /* kicker e título pertencem ao cabeçalho fixo: assim nada rola por trás do fechar */
    const kicker = wrap.querySelector(".modal-kicker");
    kickerEl.textContent = kicker ? kicker.textContent.trim() : "";
    kickerEl.hidden = !kicker;
    if (kicker) kicker.remove();
    const title = wrap.querySelector(".modal-title");
    titleEl.textContent = title ? title.textContent.trim() : "Detalhes";
    if (title) title.remove();

    const regiao = trigger && trigger.dataset.mapRegion && window.CH.footRegions && window.CH.footRegions[trigger.dataset.mapRegion];
    if (regiao) {
      const contexto = document.createElement("div");
      contexto.className = "modal-map-context";
      contexto.innerHTML = `<p class="modal-kicker">${esc(regiao.label)}</p><h3>${esc(regiao.title)}</h3><p>${esc(regiao.lead)}</p>`;
      wrap.prepend(contexto);
    }

    /* a ação principal sai da área rolável e vira rodapé do diálogo */
    foot.textContent = "";
    const acao = wrap.querySelector(".btn-block");
    if (acao) {
      foot.appendChild(acao);
      if (acao.hasAttribute("data-wa")) {
        const legenda = document.createElement("p");
        legenda.className = "modal-action-label";
        legenda.textContent = "Converse com a Clau pelo WhatsApp";
        foot.prepend(legenda);
        const sair = document.createElement("button");
        sair.type = "button";
        sair.className = "modal-action-close";
        sair.dataset.modalClose = "";
        sair.textContent = "Fechar";
        foot.append(sair);
        foot.classList.add("has-actions");
      }
      const nota = wrap.querySelector(".modal-foot-note");
      if (nota) foot.appendChild(nota);
    }
    if (!acao || !acao.hasAttribute("data-wa")) foot.classList.remove("has-actions");
    foot.hidden = !acao;

    /* a faixa do mapa fecha a explicação: no topo ela comia a primeira tela e
       deixava a foto clinica crua como primeira coisa que a pessoa ve */
    const midia = registro(wrap, trigger);
    if (midia) wrap.append(midia);
    const faixa = trilha(trigger);
    if (faixa) wrap.insertAdjacentHTML("beforeend", faixa);

    pausarVideos();
    body.textContent = "";
    while (wrap.firstChild) body.appendChild(wrap.firstChild);
    body.scrollTop = 0;

    /* cada modal fala com o WhatsApp sobre o próprio assunto */
    $$("[data-wa]", modal).forEach((a) => {
      a.href = waLink(a.dataset.wa);
    });

    modal.classList.toggle("is-full", longo(body));
    /* na troca de etapa o foco atual esta dentro do dialogo e vai sumir: so marca o gatilho na abertura */
    if (!modal.open) lastFocus = trigger || document.activeElement;
    /* reabrir o mesmo dialogo e trocar de etapa nao e erro: so nao pode chamar showModal duas vezes */
    if (!modal.open) modal.showModal();
    /* a trava segue o mesmo criterio: contar por abertura deixaria o scroll preso depois do picker */
    if (!presa) lockScroll();
    presa = true;
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  };

  const close = (opts) => {
    if (!modal.open) return;
    modal.close();
    soltar(opts);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    /* limpa com folga para não ver o conteúdo sumir durante a saída */
    setTimeout(() => {
      if (!modal.open) {
        body.textContent = "";
        foot.textContent = "";
        foot.hidden = true;
      }
    }, 400);
  };

  /* qualquer fechamento nativo (Escape) devolve o scroll e o foco ao gatilho */
  modal.addEventListener("close", () => {
    pausarVideos();
    soltar();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  });

  /* o <dialog> já isola o foco no Chrome; no Safari ainda é preciso segurar */
  modal.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || reduced) return;
    const foco = $$('a[href], button:not([disabled]), summary, video[controls], [tabindex]:not([tabindex="-1"])', modal).filter(
      (el) => el.offsetParent !== null
    );
    if (!foco.length) return;
    const primeiro = foco[0];
    const ultimo = foco[foco.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro.focus();
    }
  });

  /* two frames: o primeiro devolve o body ao fluxo, o segundo ja mede o mapa no lugar certo */
  const aposLayout = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));

  document.addEventListener("click", (e) => {
    const irMapa = e.target.closest("[data-goto-map]");
    if (irMapa) {
      if (!window.CH.footMapGo) {
        const url = "index.html?mapa=" + encodeURIComponent(irMapa.dataset.gotoMap) + "#mapa";
        if (window.CH.travessia) window.CH.travessia(url, irMapa);
        else location.href = url;
        return;
      }
      const regiao = irMapa.dataset.gotoMap;
      /* sem restore:false o scroll voltaria para a antiga posicao e brigaria com o mapa */
      close({ restore: false });
      aposLayout(() => window.CH.footMapGo(regiao));
      return;
    }
    const trigger = e.target.closest("[data-modal-open]");
    if (trigger) {
      e.preventDefault();
      open(trigger.dataset.modalOpen, trigger);
      return;
    }
    if (e.target.closest("[data-modal-close]") || e.target === modal) {
      close();
      return;
    }
    const link = e.target.closest('a[href^="#"]');
    if (link && modal.open) close();
  });

  modal.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });

  /* picker de cuidados monta conteudo dinamico no mesmo dialogo: reusa trava de
     scroll, armadilha de foco, rodape de acao e o WhatsApp contextual */
  window.CH.openModal = open;
})();
