/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — "Estou com um problema"
   Passo a passo que monta a mensagem de WhatsApp com o que a
   pessoa escolheu. Nada e enviado sozinho: a ultima tela mostra
   a mensagem pronta e abre o wa.me com ela preenchida.
   Os nomes vem do indice de tratamentos ja publicado no site.
   ============================================================ */
(() => {
  "use strict";
  const CH = window.CH;
  if (!CH) return;
  const { $, $$ } = CH;
  const NUMERO = "5513981440155";

  const GRUPOS = [
    {
      id: "unha",
      nome: "Minha unha",
      desc: "encravada, com fungo, torta ou quebrada",
      itens: [
        "Unha encravada",
        "Unha com fungo (onicomicose)",
        "Onicoplastia: reconstruir a unha",
        "Ortoníquia com fio de aço"
      ]
    },
    {
      id: "pele",
      nome: "Pele do pé",
      desc: "calo, rachadura, verruga ou frieira",
      itens: [
        "Calos e calosidades",
        "Calo com núcleo",
        "Rachaduras no calcanhar",
        "Verruga plantar (olho de peixe)",
        "Frieira e micose entre os dedos",
        "Pé ressecado: podofilaxia e hidratação"
      ]
    },
    {
      id: "continuo",
      nome: "Cuidado contínuo",
      desc: "pé diabético, laser, órtese, domiciliar",
      itens: [
        "Pé diabético",
        "Laser de baixa potência",
        "Órtese sob medida",
        "Atendimento domiciliar"
      ]
    },
    {
      id: "avaliacao",
      nome: "Ainda não sei",
      desc: "quero avaliar antes de tudo",
      itens: ["Avaliação podológica"]
    }
  ];

  const TEMPO = ["Começou agora", "Algumas semanas", "Alguns meses", "Vai e volta"];
  const HORARIO = ["Manhã", "Início da tarde", "Fim da tarde ou noite", "Qualquer horário"];
  const MAX_ITENS = 3;

  const estado = { passo: 0, grupo: null, itens: [], tempo: null, hora: null };

  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const dlg = document.createElement("dialog");
  dlg.className = "pwb";
  dlg.id = "pwb";
  dlg.setAttribute("aria-label", "Montar minha mensagem para a Clau");
  dlg.innerHTML =
    '<div class="pwb-inner">' +
    '<span class="pwb-grip" aria-hidden="true"></span>' +
    '<button type="button" class="pwb-x" aria-label="Fechar"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button>' +
    '<p class="pwb-kicker">Montar minha mensagem</p>' +
    '<p class="pwb-step" id="pwbStep"></p>' +
    '<div class="pwb-track" aria-hidden="true"><i id="pwbBar"></i></div>' +
    '<div class="pwb-body" id="pwbBody"></div>' +
    '<div class="pwb-foot"><button type="button" class="pwb-back" id="pwbBack">Voltar</button>' +
    '<span class="pwb-privacy"><svg class="icon" aria-hidden="true"><use href="#i-shield"/></svg>você revisa antes de enviar</span></div>' +
    "</div>";
  document.body.appendChild(dlg);

  const body = $("#pwbBody");
  const step = $("#pwbStep");
  const bar = $("#pwbBar");
  const back = $("#pwbBack");

  /* quem chega por "ainda não sei" não tem o que escolher na segunda tela */
  const seq = () => (estado.grupo && estado.grupo.itens.length === 1
    ? ["grupo", "tempo", "hora", "revisar"]
    : ["grupo", "item", "tempo", "hora", "revisar"]);

  function ir(n) {
    estado.passo = Math.max(0, Math.min(seq().length - 1, n));
    render();
    const inner = $(".pwb-inner", dlg);
    if (inner) inner.scrollTop = 0;
  }

  function opcoes(lista, classe) {
    return lista
      .map((t) => '<button type="button" class="' + classe + '" data-v="' + esc(t) + '"><span>' + esc(t) + "</span></button>")
      .join("");
  }

  function render() {
    const s = seq();
    const p = s[estado.passo];
    bar.style.width = Math.round(((estado.passo + 1) / s.length) * 100) + "%";
    step.textContent = "Passo " + (estado.passo + 1) + " de " + s.length;
    back.hidden = estado.passo === 0;

    if (p === "grupo") {
      body.innerHTML =
        '<h3 class="pwb-q">O que está te incomodando?</h3>' +
        '<div class="pwb-opts">' +
        GRUPOS.map((g) =>
          '<button type="button" class="pwb-opt pwb-card" data-g="' + g.id + '">' +
          '<span class="pwb-card-t">' + esc(g.nome) + "</span>" +
          '<span class="pwb-card-d">' + esc(g.desc) + "</span></button>"
        ).join("") +
        "</div>";
      $$("[data-g]", body).forEach((b) =>
        b.addEventListener("click", () => {
          estado.grupo = GRUPOS.filter((g) => g.id === b.dataset.g)[0];
          estado.itens = [];
          ir(1);
        })
      );
    } else if (p === "item") {
      body.innerHTML =
        '<h3 class="pwb-q">Qual, ou quais? <small>pode marcar até ' + MAX_ITENS + "</small></h3>" +
        '<div class="pwb-opts pwb-col">' +
        estado.grupo.itens
          .map((i) =>
            '<button type="button" class="pwb-opt pwb-pick' + (estado.itens.indexOf(i) > -1 ? " is-on" : "") +
            '" data-i="' + esc(i) + '"><span class="pwb-box" aria-hidden="true"></span><span>' + esc(i) + "</span></button>"
          )
          .join("") +
        "</div>" +
        '<button type="button" class="pwb-go" id="pwbGo"' + (estado.itens.length ? "" : " disabled") + ">Continuar</button>";
      $$("[data-i]", body).forEach((b) =>
        b.addEventListener("click", () => {
          const v = b.dataset.i;
          const at = estado.itens.indexOf(v);
          if (at > -1) estado.itens.splice(at, 1);
          else if (estado.itens.length < MAX_ITENS) estado.itens.push(v);
          b.classList.toggle("is-on", estado.itens.indexOf(v) > -1);
          $("#pwbGo").disabled = !estado.itens.length;
        })
      );
      $("#pwbGo").addEventListener("click", () => ir(estado.passo + 1));
    } else if (p === "tempo") {
      body.innerHTML =
        '<h3 class="pwb-q">Há quanto tempo?</h3><div class="pwb-opts">' +
        opcoes(TEMPO, "pwb-opt pwb-pill") + "</div>";
      $$("[data-v]", body).forEach((b) =>
        b.addEventListener("click", () => {
          estado.tempo = b.dataset.v;
          ir(estado.passo + 1);
        })
      );
    } else if (p === "hora") {
      body.innerHTML =
        '<h3 class="pwb-q">Quando você consegue ir?</h3><div class="pwb-opts">' +
        opcoes(HORARIO, "pwb-opt pwb-pill") + "</div>";
      $$("[data-v]", body).forEach((b) =>
        b.addEventListener("click", () => {
          estado.hora = b.dataset.v;
          ir(estado.passo + 1);
        })
      );
    } else {
      const msg = mensagem();
      body.innerHTML =
        '<h3 class="pwb-q">Confira antes de enviar</h3>' +
        '<div class="pwb-prev"><div class="pwb-bubble">' +
        esc(msg).replace(/\*(.+?)\*/g, "<b>$1</b>").replace(/\n/g, "<br>") +
        "</div></div>" +
        '<a class="btn btn-primary pwb-send" href="' + link(msg) + '" target="_blank" rel="noopener">' +
        '<svg class="icon" aria-hidden="true"><use href="#i-wa"/></svg><span>Abrir no WhatsApp</span>' +
        '<span class="shine" aria-hidden="true"></span></a>' +
        '<p class="pwb-fine">O WhatsApp abre com a mensagem pronta. Nada é enviado sem você apertar enviar.</p>';
    }
  }

  function mensagem() {
    const L = [
      "Olá, Clau! Conheci seu site e gostaria de informações sobre atendimento e horários disponíveis.",
      "",
      "*O que me leva até você:*"
    ];
    const itens = estado.itens.length
      ? estado.itens
      : [estado.grupo ? estado.grupo.itens[0] : "Avaliação podológica"];
    itens.forEach((i) => L.push("• " + i));
    if (estado.tempo) {
      L.push("");
      L.push("*Há quanto tempo:* " + estado.tempo);
    }
    if (estado.hora) {
      L.push("");
      L.push("*Quando consigo ir:* " + estado.hora);
    }
    L.push("");
    L.push("Pode me confirmar os valores e os próximos horários?");
    return L.join("\n");
  }

  function link(msg) {
    return "https://wa.me/" + NUMERO + "?text=" + encodeURIComponent(msg);
  }

  back.addEventListener("click", () => ir(estado.passo - 1));
  $(".pwb-x", dlg).addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener("close", () => {
    /* sem preventScroll o navegador puxa a pagina de volta ate o botao aberto */
    const deVolta = $$(".pwb-open");
    if (deVolta.length) deVolta[0].focus({ preventScroll: true });
  });

  $$("[data-pwb]").forEach((b) =>
    b.addEventListener("click", () => {
      render();
      if (!dlg.open) dlg.showModal();
    })
  );
})();
