/* ============================================================
   CLAUDETE HADDAD · PODOLOGIA — dados das regiões do pé
   Fonte única: o mapa do site completo e o mapa reduzido da versão curta.
   Carregar depois de core.js.
   ============================================================ */
(() => {
  "use strict";
  window.CH = window.CH || {};

  /* cada região aponta para um modal já existente no documento */
  window.CH.footRegions = {
    "calcanhar": {
      view: "planta", x: 54, y: 83, label: "Calcanhar",
      title: "Calcanhar rachado e dor de apoio",
      lead: "É onde o peso chega primeiro. Pele grossa, bordas brancas e fissura que arde — ou dor profunda ao pisar pela manhã.",
      care: ["Desbaste da pele espessada sem sangrar", "Curativo oclusivo e hidratação de alta potência", "Descarga com órtese de silicone quando há ponto de pressão"],
      tags: ["fissura calcânea", "calo calcâneo", "espessamento"],
      modal: "m-fissura", wa: "rachadura no calcanhar"
    },
    "arco": {
      view: "planta", x: 34, y: 62, label: "Arco plantar",
      title: "Dor no arco e na sola ao caminhar",
      lead: "A fáscia plantar sai do calcanhar e vai até os dedos. Quando inflama, os primeiros passos doem e o pé pede descanso no fim do dia.",
      care: ["Avaliação de pisada, calçado e rotina", "Laser de baixa potência como adjuvante na dor", "Orientação de descarga e de alongamento"],
      tags: ["fascíte plantar", "dor matinal", "pé plano/cavo"],
      modal: "m-fascite", wa: "dor na sola do pé ao caminhar"
    },
    "antepé": {
      view: "planta", x: 52, y: 40, label: "Antepé",
      title: "Calo com núcleo e dor de impacto",
      lead: "A almofada do antepé recebe até três vezes o peso do corpo na passada. Ali nasce o calo com núcleo: uma ponta dura que dói como pedra no sapato.",
      care: ["Remoção da queratina do núcleo", "Descarga sob a cabeça dos metatarsos", "Retorno programado até estabilizar"],
      tags: ["calo com núcleo", "calosidade", "metatarsalgia"],
      modal: "m-calo-nucleo", wa: "calo com núcleo na sola"
    },
    "dedos-planta": {
      view: "planta", x: 50, y: 25, label: "Ponta dos dedos",
      title: "Verruga plantar e calos entre dedos",
      lead: "Pontada em agulha quando o peso cai em cima, ou calo que volta sempre no mesmo lugar. Os dois parecem iguais e não são.",
      care: ["Diferenciar verruga de calo pelo exame", "Desbridamento e acompanhamento", "Encaminhamento quando o caso é dermatológico"],
      tags: ["olho de peixe", "millier", "calo interdigital"],
      modal: "m-verruga", wa: "verruga plantar / calo entre os dedos"
    },
    "interdedos": {
      view: "planta", x: 70, y: 31, label: "Entre os dedos",
      title: "Frieira, descamação e cheiro",
      lead: "Umidade presa entre os dedos é o ambiente ideal do fungo. Coça, descama, racha e volta se o calçado não entrar na conta.",
      care: ["Limpeza e desbridamento da pele solta", "Orientação de secagem, meias e calçado", "Continuidade com o médico quando precisa de antifúngico"],
      tags: ["tinea pedis", "frieira", "bromidrose"],
      modal: "m-tinea", wa: "frieira entre os dedos"
    },
    "unhas": {
      view: "dorso", x: 36, y: 26, label: "Unhas e bordas",
      title: "Unha encravada, espessa ou deformada",
      lead: "A lateral inflama, o canto fere, a lâmina engrossa e levanta. É o motivo mais frequente de consulta — e o que mais se agrava em casa.",
      care: ["Alívio da pressão sem “arrancar” a unha", "Órtese ungueal e ortoníquia para redirecionar", "Desbridamento da lâmina com fungo"],
      tags: ["onicocriptose", "onicomicose", "ortoníquia"],
      modal: "m-unha-encravada", wa: "unha encravada"
    },
    "peito": {
      view: "dorso", x: 57, y: 46, label: "Peito do pé",
      title: "Aperto de calçado e pele irritada",
      lead: "O peito do pé revela o sapato: marcas, calo por atrito e vasinhos. Costuma ser a região que denuncia uso prolongado de bico fino.",
      care: ["Avaliação de calçado e rotina de uso", "Remoção de calo por atrito", "Descarga e orientação de ajuste"],
      tags: ["calo de calçado", "hiperqueratose", "atrito"],
      modal: "m-calo", wa: "calo no peito do pé por calçado"
    },
    "dedos-dorso": {
      view: "dorso", x: 66, y: 29, label: "Dedos",
      title: "Dedos em garra, joanete e sobreposição",
      lead: "Dedo que não apoia direito vira calo, que vira dor, que vira retorno todo mês. A órtese individual devolve o apoio.",
      care: ["Órtese de silicone sob medida", "Correção de posição e descarga", "Encaminhamento ortopédico quando indicado"],
      tags: ["garra/martelo", "joanete", "órtese"],
      modal: "m-ortese", wa: "órtese de silicone para dedos"
    },
    "tornozelo": {
      view: "dorso", x: 51, y: 86, label: "Tornozelo e calcanhar",
      title: "Inchaço e peso no fim do dia",
      lead: "Meia marcando, pé pesado, sapato apertando à noite. A podologia trata o pé; a causa do inchaço precisa ser investigada junto com o médico.",
      care: ["Cuidado da pele e das unhas no pé edemaciado", "Orientação de medidas e horários", "Sinal claro de quando é caso médico"],
      tags: ["edema", "insuficiência venosa", "pele tensa"],
      modal: "m-inchaço", wa: "pé inchado no fim do dia"
    },
    "cutaneo": {
      view: "dorso", x: 40, y: 64, label: "Pele do pé",
      title: "Poda, hidratação e prevenção",
      lead: "A maior parte das consultas de urgência nasce de um cuidado que virou tarde demais. A podofilaxia existe para evitar isso.",
      care: ["Corte correto e lixamento das unhas", "Hidratação profunda e esfoliação controlada", "Plano de retorno conforme o risco"],
      tags: ["podofilaxia", "prevenção", "spa dos pés"],
      modal: "m-preventiva", wa: "podologia preventiva"
    },
    "plantar-lat": {
      view: "lateral", x: 40, y: 80, label: "Base dos dedos",
      title: "Ponto de pressão que não passa",
      lead: "Visto de lado, aparece o motivo: o osso apoia onde a pele não foi feita para apoiar. Tirar o calo sem tirar a pressão é recomeçar sempre.",
      care: ["Descarga da cabeça metatarsal", "Órtese e ajuste de calçado", "Acompanhamento do ciclo de tratamento"],
      tags: ["calo recorrente", "descarga", "ciclo de tratamento"],
      modal: "m-calo-nucleo", wa: "calo que sempre volta no mesmo ponto"
    },
    "tendao": {
      view: "lateral", x: 78, y: 77, label: "Calcanhar e tendão",
      title: "Atrito de tênis e dor atrás do calcanhar",
      lead: "A região do tendão sofre com contraforte rígido e com aumento brusco de caminhada. Pele espessa ali costuma arder antes de rachar.",
      care: ["Tratamento da hiperqueratose local", "Bandagem neuromuscular como complemento", "Orientação de calçado e progressão"],
      tags: ["tendinite de Aquiles", "atrito", "bandagem"],
      modal: "m-kinesio", wa: "bandagem no calcanhar e tornozelo"
    },
    "arco-lat": {
      view: "lateral", x: 50, y: 71, label: "Arco (vista lateral)",
      title: "Pé cavo ou plano demais",
      lead: "A altura do arco muda todo o apoio do pé. É o que explica calo em um ponto fixo, dor no joelho e unha que encrava sempre do mesmo lado.",
      care: ["Leitura do formato e do apoio", "Órtese de silicone sob medida", "Encaminhamento para palmilha/baropodometria quando necessário"],
      tags: ["pé cavo", "pé plano", "apoio"],
      modal: "m-avaliacao", wa: "formato do pé e apoio"
    },
    "hux-lat": {
      view: "lateral", x: 26, y: 75, label: "Dedo grande",
      title: "Joanete, unha e ortoníquia",
      lead: "O hálux concentra quase tudo: encravamento, curvatura, joanete e reconstrução de unha. É a região que mais pede técnica conservadora.",
      care: ["Órtese e fio de aço para redirecionar a lâmina", "Reconstrução em resina quando a unha se perdeu", "Alívio de pressão na articulação"],
      tags: ["ortoníquia", "reconstrução", "hallux valgus"],
      modal: "m-ortonyquia", wa: "ortoníquia e correção de unha"
    },
    "torno-lat": {
      view: "lateral", x: 72, y: 32, label: "Tornozelo",
      title: "Estabilidade e complemento terapêutico",
      lead: "Nem todo problema do pé começa no pé. Bandagem e descarga podem melhorar função e conforto dentro do escopo da podologia.",
      care: ["Bandagem neuromuscular complementar", "Avaliação de membros inferiores", "Encaminhamento quando é fisioterapia/ortopedia"],
      tags: ["kinesio taping", "função", "complemento"],
      modal: "m-kinesio", wa: "bandagem neuromuscular no tornozelo"
    }
  };
})();
