/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — central de tratamentos
   busca por sintoma, chips de queixa e filtro por categoria
   ============================================================ */
(() => {
  "use strict";
  const { $, $$, reduced } = window.CH;

  const input = $("#tSearch");
  const clear = $("#tSearchClear");
  const grid = $("#tGrid");
  const status = $("#tStatus");
  const vazio = $("#tVazio");
  const termo = $("#tVazioTermo");
  const filtros = $$(".t-filtro");
  const sugestoes = $$(".t-port[data-q]");
  if (!grid || !filtros.length) return;

  const cards = $$(".t-card", grid);

  /* acento e caixa não podem separar "unha" de "únha" */
  const norm = (s) =>
    String(s)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const PARADA = new Set(
    ("a o e ao da de do das dos meu minha meus minhas tenho estou esta esta com ou no na nos nas " +
      "um uma que pra para por ta ta esta sentindo muito muita isso aquilo the").split(" ")
  );

  const tokens = (q) =>
    norm(q)
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 2 && !PARADA.has(t));

  const chaves = cards.map((li) => ({
    el: li,
    cat: li.dataset.cat || "",
    words: norm(li.dataset.key || "").split(" ").filter(Boolean),
  }));

  let cat = "todos";
  let debito = 0;

  const nomesCat = {
    todos: "todos os cuidados",
    unhas: "Unhas",
    pele: "Pele e calos",
    especiais: "Cuidados especiais",
    tecnicas: "Técnicas e recursos",
  };

  const aplica = () => {
    const q = input ? input.value : "";
    const tk = tokens(q);
    const temBusca = tk.length > 0;

    let visiveis = 0;
    const ordem = [];
    chaves.forEach((c, i) => {
      const casaCat = cat === "todos" || c.cat === cat;
      let pontos = 0;
      if (temBusca) {
        tk.forEach((t) => {
          /* palavra inteira ou um e prefixo do outro: "unhas" acha "unha",
             "pe" curto demais para virar substring solta dentro de outras chaves */
          if (c.words.some((w) => w === t || (w.length >= 3 && t.length >= 3 && (w.indexOf(t) === 0 || t.indexOf(w) === 0)))) pontos++;
        });
      }
      const casa = casaCat && (!temBusca || pontos > 0);
      c.el.hidden = !casa;
      if (casa) {
        visiveis++;
        ordem.push({ i, pontos: temBusca ? pontos : 0 });
      }
    });

    /* a queixa mais parecida sobe: quem casa com mais tokens da busca vem primeiro */
    if (temBusca) {
      ordem.sort((a, b) => b.pontos - a.pontos);
      ordem.forEach((o, rank) => chaves[o.i].el.style.order = rank);
    } else {
      ordem.forEach((o) => { chaves[o.i].el.style.order = ""; });
    }

    if (vazio) {
      const mostrar = visiveis === 0 && temBusca;
      vazio.hidden = !mostrar;
      if (mostrar && termo) termo.textContent = q.trim();
    }

    if (status) {
      const sujo = q.trim().replace(/[<>]/g, "");
      let txt;
      if (visiveis === 0 && temBusca) {
        txt = "Nenhum tratamento para «" + sujo + "». Vale descrever no WhatsApp.";
      } else if (temBusca && cat !== "todos") {
        txt = visiveis + (visiveis === 1 ? " tratamento" : " tratamentos") +
          " em " + nomesCat[cat] + " para «" + sujo + "».";
      } else if (temBusca) {
        txt = visiveis + (visiveis === 1 ? " tratamento para «" : " tratamentos para «") + sujo + "».";
      } else if (cat !== "todos") {
        txt = "Mostrando " + visiveis + (visiveis === 1 ? " tratamento em " : " tratamentos em ") + nomesCat[cat] + ".";
      } else {
        txt = "Mostrando os " + visiveis + " tratamentos.";
      }
      status.textContent = txt;
    }

    if (clear) clear.hidden = !q;
    sugestoes.forEach((chip) => chip.setAttribute("aria-pressed", String(norm(chip.dataset.q) === norm(q.trim()))));
  };

  const aoDigitar = () => {
    clearTimeout(debito);
    debito = setTimeout(aplica, 130);
  };

  if (input) {
    input.addEventListener("input", aoDigitar);
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !input.value) return;
      input.value = "";
      aplica();
    });
  }

  if (clear) {
    clear.addEventListener("click", () => {
      if (input) {
        input.value = "";
        aplica();
        input.focus();
      }
    });
  }

  filtros.forEach((b) => {
    b.addEventListener("click", () => {
      cat = b.dataset.cat || "todos";
      filtros.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      aplica();
    });
  });

  /* chip de queixa: preenche a busca e mostra os cards que respondem */
  sugestoes.forEach((chip) => {
    chip.addEventListener("click", () => {
      if (input) {
        input.value = chip.dataset.q || "";
        cat = "todos";
        filtros.forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.cat === "todos")));
        aplica();
      }
      if (grid) {
        const topo = grid.getBoundingClientRect().top;
        if (topo < 0 || topo > innerHeight * 0.5) {
          grid.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        }
      }
    });
  });

  aplica();
})();
