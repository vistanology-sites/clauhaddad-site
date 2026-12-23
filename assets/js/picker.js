/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — selecao de cuidado
   a pessoa escolhe pelo que sente, em linguagem dela; a etapa 2 monta
   dentro do dialogo unico de conteudo (mesma trava, mesmo foco, mesmo
   WhatsApp contextual). Nada aqui diagnostica: so organiza a conversa.
   ============================================================ */
(() => {
  "use strict";
  const CH = window.CH;
  if (!CH || !CH.openModal) return;

  const CATS = {
    unhas: { nome: "Unhas", icone: "i-spark" },
    pele: { nome: "Pele e pressão", icone: "i-drop" },
    dor: { nome: "Dor ao caminhar", icone: "i-bolt" },
    casa: { nome: "Cuidado e rotina", icone: "i-heart" },
    duvida: { nome: "Ainda em dúvida", icone: "i-route" }
  };

  /* os textos vêm do que já está na página (índice de tratamentos e sinais):
     a tabela só escolhe o que mostrar primeiro, não cria informação nova */
  const ITENS = {
    encravada: {
      cat: "unhas",
      pergunta: "Estou com uma unha encravada",
      nome: "Unha encravada",
      sente: "Você sente dor na lateral da unha, desconforto ao calçar ou percebe vermelhidão na região?",
      sinais: ["Dor ao calçar e vermelho na lateral", 'Às vezes com “carne crescendo” na borda da unha'],
      ajuda: "A podologia alivia a pressão da borda e acompanha a recuperação. Na maioria dos casos não é preciso arrancar a unha.",
      wa: "unha encravada",
      modal: "m-unha-encravada",
      regioes: "unhas hux-lat",
      preview: "assets/img/clinical-detail-640.webp"
    },
    micose: {
      cat: "unhas",
      pergunta: "Minha unha está grossa ou amarelada",
      nome: "Unha com fungo (onicomicose)",
      sente: "A unha mudou de cor, ficou mais grossa e começou a soltar do leito?",
      sinais: ["Mudança de cor, espessura e cheiro", "Unha opaca que não volta ao normal sozinha"],
      ajuda: "Desbridamento e limpeza da lâmina, com orientação do que segue com a podologia e do que pede médico.",
      wa: "unha com fungo",
      modal: "m-onicomicose",
      regioes: "unhas",
      preview: "assets/img/professional-footcare-640.webp"
    },
    calo: {
      cat: "pele",
      pergunta: "Sinto dor por causa de calos",
      nome: "Calos e calosidades",
      sente: "Um ponto duro na sola ou entre os dedos virou pedra e arde dentro do sapato?",
      sinais: ["Pele endurecida em ponto de pressão", "Ardência ao apoiar o peso"],
      ajuda: "Remoção da pele espessada e alívio do ponto de pressão, com orientação sobre o que faz o calo voltar.",
      wa: "calos e calosidades",
      modal: "m-calo",
      regioes: "antepé peito plantar-lat",
      preview: "assets/img/care-editorial-640.webp"
    },
    fissura: {
      cat: "pele",
      pergunta: "Meus calcanhares estão rachados",
      nome: "Rachaduras no calcanhar",
      sente: "A pele do calcanhar resseca, acumula e abre rachaduras que pinicam?",
      sinais: ["Bordas esbranquiçadas ao redor do calcanhar", "Rachaduras que às vezes sangram"],
      ajuda: "Desbaste das bordas e hidratação intensiva, com plano de manutenção em casa.",
      wa: "rachadura no calcanhar",
      modal: "m-fissura",
      regioes: "calcanhar tendao",
      preview: "assets/img/foot-soak-640.webp"
    },
    caminhar: {
      cat: "dor",
      pergunta: "Sinto desconforto ao caminhar",
      nome: "Desconforto ao caminhar",
      sente: "Dói dar os primeiros passos da manhã e depois solta, ou o pé pesa no fim do dia?",
      sinais: ["Dor no calcanhar ao apoiar depois de repouso", "Peso, cansaço e formigamento no fim do dia"],
      ajuda: "A avaliação identifica onde o pé está recebendo pressão e o que precisa de descarga, palmilha ou encaminhamento.",
      wa: "desconforto ao caminhar",
      modal: "m-fascite",
      regioes: "calcanhar arco-lat",
      preview: "assets/img/podiatry-tools-640.webp"
    },
    preventivo: {
      cat: "casa",
      pergunta: "Preciso de cuidados preventivos",
      nome: "Cuidado preventivo",
      sente: "Não dói nada, mas a unha e a pele pedem manutenção?",
      sinais: ["Rotina em pé, sapato apertado ou esporte", "Dificuldade de alcançar o pé, diabetes ou circulação comprometida"],
      ajuda: "Corte correto, tratamento da pele e orientação para o pé chegar inteiro na próxima estação.",
      wa: "cuidado preventivo",
      modal: "m-preventiva",
      regioes: "cutaneo calcanhar",
      preview: "assets/img/real-micromotor-sole-640.webp"
    },
    familiar: {
      cat: "casa",
      pergunta: "Procuro atendimento para um familiar",
      nome: "Atendimento para quem não sai de casa",
      sente: "É para alguém que parou de sair: idoso, acamado, pós-cirúrgico?",
      sinais: ["Locomoção difícil ou impossível", "Unha e pele sem manutenção há muito tempo"],
      ajuda: "O cuidado vai até a pessoa com o mesmo protocolo de higiene e instrumentação da clínica.",
      wa: "atendimento para um familiar",
      modal: "m-domicilio",
      preview: "assets/img/elderly-foot-care-640.webp"
    },
    "nao-sei": {
      cat: "duvida",
      pergunta: "Não sei exatamente qual é o problema",
      nome: "Ainda não sabe o que é?",
      sente: "Mais de um incômodo ao mesmo tempo, ou só a sensação de que o pé mudou?",
      sinais: ["Você não consegue nomear o que sente", "Já tentou de tudo em casa e nada resolveu"],
      ajuda: "A avaliação podológica é o começo: exame dos pés, história e plano de cuidado, sem nada antes da hora.",
      wa: "avaliação podológica",
      modal: "m-avaliacao",
      preview: "assets/img/hygiene-preparation-640.webp"
    }
  };

  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const icone = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;

  const menu = () => {
    let html =
      '<p class="modal-kicker">Escolha pelo que você sente</p>' +
      "<h3 class=\"modal-title\">O que está incomodando você?</h3>" +
      '<p class="modal-lead">Toque no que parece com o seu caso. Nada aqui é diagnóstico: é o caminho mais curto até a conversa com a Clau.</p>';
    Object.keys(CATS).forEach((cat) => {
      const itens = Object.keys(ITENS).filter((k) => ITENS[k].cat === cat);
      if (!itens.length) return;
      html +=
        '<div class="pick-cat">' +
        `<h4 class="pick-cat-h">${icone(CATS[cat].icone)}<span>${esc(CATS[cat].nome)}</span></h4>` +
        itens
          .map(
            (k) =>
              `<button type="button" class="pick-opt" data-pick="${k}"><span>${esc(
                ITENS[k].pergunta
              )}</span>${icone("i-chev-r")}</button>`
          )
          .join("") +
        "</div>";
    });
    html +=
      '<p class="pick-modal-note">Prefere ver tudo organizado por tratamento? ' +
      '<button type="button" class="link-inline" data-picker-close-scroll="tratamentos">Abrir o índice de tratamentos</button></p>';
    return html;
  };

  const etapa = (k) => {
    const it = ITENS[k];
    if (!it) return menu();
    return (
      "<p class=\"modal-kicker\">Como a podologia entra nisso</p>" +
      `<h3 class="modal-title">${esc(it.nome)}</h3>` +
      `<button type="button" class="pick-back" data-picker-back>${icone("i-chev-l")}<span>Voltar</span></button>` +
      `<p class="modal-lead">${esc(it.sente)}</p>` +
      "<h4 class=\"modal-sub\">Sinais que costumam vir juntos</h4>" +
      `<ul class="modal-list">${it.sinais.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` +
      "<h4 class=\"modal-sub\">Como a podologia cuida</h4>" +
      `<p class="pick-help">${esc(it.ajuda)}</p>` +
      '<p class="pick-doc">' +
      `${icone("i-warn")}<span>Se houver infecção, ferida que não fecha, perda de sensibilidade ou diabetes, a avaliação médica entra antes.</span>` +
      '<button type="button" class="link-inline" data-modal-open="m-quando-medico">Ver quando procurar um médico</button></p>' +
      `<button type="button" class="pick-more" data-modal-open="${esc(it.modal)}">Ver a explicação completa ${icone("i-diag")}</button>` +
      `<a class="btn btn-primary btn-block" href="#" data-wa="${esc(it.wa || it.nome)}">${icone("i-wa")}<span>Conversar sobre meu caso</span></a>`
    );
  };

  const pintar = (html, origem) => {
    /* escrever no innerHTML do <template> troca o DocumentFragment dele: o
       conteudo mora fora do fluxo ate a modals.js clonar no dialogo */
    document.getElementById("m-selecao").innerHTML = html;
    CH.openModal("m-selecao", origem);
  };

  const gatilho = (it) => ({ dataset: { regioes: (it && it.regioes) || "", preview: (it && it.preview) || "" } });

  document.addEventListener("click", (e) => {
    const abrir = e.target.closest("[data-picker-open]");
    if (abrir) {
      e.preventDefault();
      pintar(menu(), null);
      return;
    }
    const pick = e.target.closest("[data-pick]");
    if (pick) {
      e.preventDefault();
      const it = ITENS[pick.dataset.pick];
      pintar(etapa(pick.dataset.pick), gatilho(it));
      return;
    }
    const back = e.target.closest("[data-picker-back]");
    if (back) {
      e.preventDefault();
      pintar(menu(), null);
      return;
    }
    const ir = e.target.closest("[data-picker-close-scroll]");
    if (ir) {
      e.preventDefault();
      const alvo = document.getElementById(ir.dataset.pickerCloseScroll);
      const dlg = document.getElementById("modal");
      if (dlg && dlg.open) dlg.close();
      if (alvo) alvo.scrollIntoView({ behavior: CH.reduced ? "auto" : "smooth", block: "start" });
    }
  });
})();
