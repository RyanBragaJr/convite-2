// =====================================================================
//  CONFIGURAÇÃO DO CONVITE 2
//  © 2026 Braguinha (github.com/RyanBragaJr). Todos os direitos reservados.
//  Uso, cópia ou modificação só com autorização do autor.
//
//  Tudo que dá pra personalizar (textos, opções, cores, WhatsApp) está
//  aqui. Você não precisa mexer no app.js para mudar o conteúdo.
//
//  Palavras entre chaves são trocadas automaticamente:
//    {nome}      -> paraQuem
//    {seuNome}   -> seuNome
//    {etapa}     -> "1 de 3", "2 de 3"... (só nas etapas)
//    {data}      -> dia escolhido   (ex.: "sábado, 30 de maio")
//    {horario}   -> horário na frase (ex.: "às 19h", "à noite")
//    {hora}      -> horário curto    (ex.: "19h", "À noite")
//    {programa}  -> programas       (ex.: "Cinema e Barzinho")
//    {comida}    -> comidas         (ex.: "Pizza e Açaí")
//  Se uma etapa estiver desligada, a linha que usa o valor dela some.
//
//  Imagens/GIFs: coloque o arquivo na pasta img/ e escreva o caminho
//  em "imagem" (ex.: "img/gatinho.gif"). Se "imagem" ficar vazio,
//  aparece o "emoji" no lugar.
//
//  "etiqueta" é o textinho pequeno em cima do título. "" esconde.
// =====================================================================

window.CONFIG = {
  // ---- Quem é quem --------------------------------------------------
  paraQuem: "",           // nome da pessoa convidada (vazio = sem nome em lugar nenhum)
  seuNome: "Braguinha",   // seu nome (vai na mensagem do WhatsApp)

  // Seu WhatsApp com DDI + DDD, só números. Ex.: "5511987654321"
  // Vazio (recomendado se não quiser expor o número): o WhatsApp abre
  // e a pessoa escolhe o seu contato na lista dela.
  whatsapp: "",

  // Título da aba do navegador
  tituloAba: "Tenho uma pergunta pra você 💌",

  // Crédito que aparece embaixo do card em todas as telas.
  // Este projeto é do Braguinha: uso por outras pessoas só com autorização.
  credito: {
    texto: "feito com 💖 por Braguinha",
    link: "https://github.com/RyanBragaJr",
    direitos: "© 2026 Braguinha · todos os direitos reservados",
  },

  // Seu Instagram (aparece no rodapé, no final e na tela secreta). "" esconde.
  instagram: { usuario: "ryan.bragajr", botao: "Me chama no Insta 📸" },

  // ---- Cores --------------------------------------------------------
  cores: {
    principal: "#e8457a", // botões, títulos, corações
    clara: "#ffd6e3",     // detalhes e corações de fundo
    fundo: "#fff5f8",     // fundo da página
    texto: "#4a2b38",     // texto principal
  },

  // ---- Tema claro / escuro ------------------------------------------
  tema: {
    padrao: "auto",   // "auto" = segue o celular da pessoa | "claro" | "escuro"
    botao: true,      // mostra o botão 🌙/☀️ no canto de cima pra trocar
    escuro: {         // cores só do modo escuro (o rosa principal é o mesmo)
      fundo: "#1f181c",   // fundo da página
      card: "#151013",    // fundo do card
      texto: "#f7e8ee",   // texto principal
    },
  },

  // ---- Sons e vibração ----------------------------------------------
  // Sons gerados pelo próprio código (sem arquivo de música).
  // A pessoa pode desligar no botão 🔊 do canto. A vibração só
  // funciona em Android (o iPhone não deixa site vibrar).
  som: { ativo: true, vibrar: true },

  // ---- Noite estrelada ----------------------------------------------
  // No modo escuro, os corações do fundo viram estrelas piscando,
  // com uma estrela cadente de vez em quando. false = deixa os corações.
  estrelas: true,

  // ---- 1. Abertura (envelope) ---------------------------------------
  abertura: {
    ativa: true,
    envelope: true, // envelope que abre de verdade (false = só o emoji)
    emoji: "💌",
    imagem: "",
    etiqueta: "",
    titulo: "Oi! 👋",
    texto: "Tenho uma pergunta pra te fazer…",
    botao: "Abrir 💌",
  },

  // ---- 1.5 Carregando coragem… --------------------------------------
  // Barra de carregamento de mentirinha antes da pergunta.
  // Cada passo: pct (quanto enche), frase, emoji, travar (dá aquela
  // travada nervosa) e espera (quanto tempo fica, em milissegundos).
  coragem: {
    ativa: true,
    emoji: "😅",
    titulo: "Carregando coragem…",
    etapas: [
      { pct: 9, frase: "Respirando fundo…", emoji: "😌" },
      { pct: 31, frase: "Ensaiando no espelho…", emoji: "🪞" },
      { pct: 54, frase: "Arrumando o cabelo…", emoji: "💇" },
      { pct: 67, frase: "Travou 😰", emoji: "😰", travar: true, espera: 1500 },
      { pct: 68, frase: "Voltou! Ufa…", emoji: "😅" },
      { pct: 93, frase: "Tomando um copo d'água…", emoji: "🥤" },
      { pct: 100, frase: "Coragem carregada!", emoji: "😤" },
    ],
  },

  // ---- 2. A pergunta ------------------------------------------------
  pergunta: {
    emoji: "🥺",
    imagem: "",
    etiqueta: "uma perguntinha",
    titulo: "Quer sair comigo?",
    texto: "Pode pensar com calma. Só tem uma resposta certa 😉",
    botaoSim: "Sim! 😍",
    botaoNao: "Não",
    // A carinha de cima reage: perto do Sim, perto/fugindo do Não e
    // quando o Não cansa e vai pro cantinho
    emojiSim: "😍",
    emojiNao: "😭",
    emojiCansado: "🥹",
    // O "Não" foge do mouse/dedo. A cada fuga:
    // 1) o texto do botão muda para a próxima frase desta lista
    frasesNao: [
      "Tem certeza?",
      "Pensa bem…",
      "Errou o botão 👀",
      "Última chance!",
      "Erro 404",
      "Aperta o outro 🙏",
    ],
    // 2) a frase embaixo do título muda para a próxima desta lista
    provocacoes: [
      "Opa, quase! 😅",
      "Esse botão é meio tímido…",
      "Você ainda pode escolher o SIM 💖",
      "Tô vendo você tentando 👀",
      "Não desiste não… do SIM 😌",
    ],
    simCresce: true,  // o "Sim" cresce a cada fuga do "Não"
    // Depois de quantas fugas o "Não" cansa: para de fugir e fica bem
    // pequeno no canto inferior direito. Aí dá pra clicar de verdade
    // (e a pessoa vai para a tela "recusa"). 0 = foge pra sempre.
    cansaDepoisDe: 8,
    textoNaoCansado: "prefiro não",
    provocacaoFinal: "Tá bom, tá bom… o Não tá ali no cantinho ↘️",
  },

  // ---- Se a pessoa clicar no "Não" pequeno do canto -----------------
  recusa: {
    emoji: "🫶",
    imagem: "",
    etiqueta: "",
    titulo: "Tudo bem!",
    texto: "Valeu pela sinceridade. Sem climão, prometo 😊",
    botaoWhats: "Responder no WhatsApp 💬", // "" esconde o botão
    mensagem:
      "Oi, {seuNome}! Vi seu convite (muito criativo, aliás 😄), " +
      "mas dessa vez vou passar. Valeu pelo carinho 💛",
    voltar: "cliquei sem querer", // "" esconde o link
  },

  // ---- 3. Reação depois do Sim --------------------------------------
  reacao: {
    ativa: true,
    emoji: "😳",
    imagem: "",
    etiqueta: "",
    titulo: "Espera… você disse SIM mesmo??",
    texto: "Calma, tô tentando agir normal. Agora só falta acertar os detalhes.",
    botao: "Bora →",
  },

  // ---- 4. Dia e horário ---------------------------------------------
  quando: {
    ativa: true,
    emoji: "🗓️",
    etiqueta: "etapa {etapa}",
    titulo: "Então… quando você tá livre?",
    texto: "",
    rotuloData: "Escolhe um dia",
    rotuloHora: "Qual horário fica melhor pra você?",
    // A pessoa escolhe um período OU digita um horário exato.
    //   nome   -> texto do botão
    //   frase  -> como aparece na frase final ("sábado, 5 de dezembro, à noite")
    //   resumo -> (opcional) como aparece no quadrinho do resumo
    periodos: [
      { emoji: "☀️", nome: "De manhã", frase: "de manhã" },
      { emoji: "🌤️", nome: "À tarde", frase: "à tarde" },
      { emoji: "🌙", nome: "À noite", frase: "à noite" },
      { emoji: "🤷", nome: "Tanto faz", frase: "horário a combinar", resumo: "A combinar" },
    ],
    rotuloHoraExata: "…ou, se preferir, um horário certinho:", // "" esconde o campo
    botao: "Fechado →",
  },

  // ---- 5. Programa --------------------------------------------------
  programa: {
    ativa: true,
    emoji: "🎟️",
    etiqueta: "etapa {etapa}",
    titulo: "E o que a gente vai fazer?",
    texto: "Pode escolher mais de um",
    multiplo: true, // false = só uma opção
    opcoes: [
      { emoji: "🎬", nome: "Cinema" },
      { emoji: "🍻", nome: "Barzinho" },
      { emoji: "🧺", nome: "Piquenique" },
      { emoji: "⚽", nome: "Esportes" },
      { emoji: "🏋️", nome: "Academia" },
      { emoji: "🖼️", nome: "Exposição" },
      { emoji: "🎮", nome: "Jogar" },
      { emoji: "🏖️", nome: "Praia" },
      { emoji: "🤝", nome: "Decidimos juntos" },
    ],
    botao: "É isso →",
  },

  // ---- 6. Comida ----------------------------------------------------
  comida: {
    ativa: true,
    emoji: "🍽️",
    etiqueta: "etapa {etapa}",
    titulo: "Agora a parte mais importante…",
    texto: "O que a gente vai comer? (pode escolher mais de um)",
    multiplo: true,
    opcoes: [
      { emoji: "🍕", nome: "Pizza" },
      { emoji: "🍣", nome: "Japonês" },
      { emoji: "🍔", nome: "Hambúrguer" },
      { emoji: "🍝", nome: "Massa" },
      { emoji: "🌮", nome: "Mexicano" },
      { emoji: "🍜", nome: "Lamen" },
      { emoji: "🥩", nome: "Churrasco" },
      { emoji: "🫕", nome: "Fondue" },
      { emoji: "☕", nome: "Café" },
      { emoji: "🍧", nome: "Açaí" },
      { emoji: "🍦", nome: "Sorvete" },
      { emoji: "🧁", nome: "Docinhos" },
    ],
    botao: "Bora comer →",
  },

  // ---- 6.5 Contrato fofo --------------------------------------------
  // A pessoa marca que aceita e assina com o dedo. A assinatura
  // aparece no resumo e no ingresso.
  contrato: {
    ativa: true,
    emoji: "📜",
    etiqueta: "etapa {etapa}",
    titulo: "Termos e condições do encontro",
    texto: "Leia com atenção (ou finja, igual todo mundo faz)",
    clausulas: [
      // texto entre [[ ]] fica escondido (borrado) até a pessoa tocar nele
      "É proibido cancelar em cima da hora, exceto caso o mundo esteja acabando.",
      "Celular só pode sair do bolso pra tirar foto.",
      "Risadas são obrigatórias, inclusive nas piadas ruins.",
      "A conta será decidida com maturidade: no par eu pago, no ímpar também 😌",
      // o segredo é uma cláusula inteira escondida: aparece só o número, com o espaço vazio do lado
      "[[Curiosa, né? 👀]]",
      "Se chover, o encontro continua: só muda o lugar.",
      "Se for chegar atrasada(o), avise quanto tempo vai atrasar.",
      "Este contrato não vale nada na justiça, mas vale muito pra mim 💖",
    ],
    aceite: "Li e aceito os termos (juro que li)",
    rotuloAssinatura: "Assine aqui com o dedo ✍️",
    limpar: "apagar",
    botao: "Assinar e fechar →",
    // tela secreta que abre quando a pessoa acha o easter egg da cláusula 5
    segredo: {
      titulo: "🔓 Segredo desbloqueado!",
      texto: [
        "Pouca gente repara nos detalhes… mas você reparou. Ler as letras miúdas e procurar o que estava escondido diz muito sobre você.",
        "E eu prometo prestar a mesma atenção em quem teve esse cuidado comigo 💖",
      ],
      instagram: "me chama no direct 😉",
      botao: "Voltar pro contrato",
    },
  },

  // ---- 7. Final -----------------------------------------------------
  final: {
    emoji: "🥰",
    imagem: "",
    etiqueta: "",
    titulo: "É um encontro! 💌",
    texto: "Tá marcado: {data}, {horario}. Mal posso esperar ✨",
    rotulos: {
      dia: "Dia", hora: "Horário", programa: "Programa", comida: "Comida",
      clima: "Previsão do tempo", assinatura: "Assinatura",
    },
    // botõezinhos embaixo do WhatsApp
    atalhos: { copiar: "Copiar", ingresso: "Ingresso", agenda: "Agenda" },
    chuva: true,                          // chuva de corações/pétalas
    botaoWhats: "Mandar no WhatsApp 💬", // "" esconde o botão
    botaoCopiar: "Copiar o plano 📋",     // "" esconde o botão
    copiado: "Copiado! Agora é só colar na nossa conversa 💕",
    ps: "p.s.: gente normal manda mensagem. eu fiz um site 🤓",
    mudarPlano: "mudar o plano",
    // Mensagem que vai para o WhatsApp e para o "copiar":
    mensagem:
      "Oi, {seuNome}! Respondi o seu convite 💌\n\n" +
      "✅ Topei sair com você!\n\n" +
      "📅 Quando: {data}, {horario}\n" +
      "🎉 Programa: {programa}\n" +
      "🍴 Comida: {comida}\n\n" +
      "Mal posso esperar! 🥰",
    // Linha extra no fim da mensagem, só se a pessoa achou o segredo do contrato ("" desliga):
    mensagemSegredo: "🔓 P.S.: achei o segredo do contrato 👀",
  },

  // ---- Contagem regressiva ------------------------------------------
  // Aparece no final e quando a pessoa abre o link de novo.
  contagem: {
    ativa: true,
    titulo: "faltam",
    hoje: "É HOJE! 🎉",
    passou: "Esse encontro já aconteceu. Como foi? 😄",
  },

  // ---- Quando a pessoa abre o link de novo --------------------------
  // O plano fica salvo só no celular dela (nada vai pra servidor).
  volta: {
    emoji: "🥰",
    titulo: "Oi de novo! 👋",
    texto: "Nosso encontro tá marcado: {data}, {horario}.",
    botao: "Ver o plano 💌",
    recomecar: "começar do zero",
  },

  // ---- Previsão do tempo --------------------------------------------
  // Usa o Open-Meteo (grátis, sem cadastro). Só existe previsão pra
  // até ~15 dias. Troque a cidade e as coordenadas pela sua.
  clima: {
    ativo: true,
    cidade: "São Paulo",
    latitude: -23.55,
    longitude: -46.63,
    programasAoAr: ["Piquenique", "Praia", "Esportes"], // pra dar dica se chover
  },

  // ---- Salvar na agenda ---------------------------------------------
  agenda: {
    ativa: true,
    titulo: "Salvar na agenda 📅",
    texto: "Com um lembrete {lembrete} antes, pra ninguém esquecer 😉",
    textoDiaInteiro: "Fica marcado o dia todo, com um lembrete de manhã 😉",
    botaoGoogle: "Google Agenda",
    botaoIcs: "iPhone, Outlook e outros",
    tituloEvento: "Encontro com {seuNome} 💌",
    detalhes: "🎟️ {programa}\n🍽️ {comida}",
    aviso: "Daqui a pouco é o nosso encontro 💌",
    duracaoHoras: 3,
    lembreteHoras: 2,
    // horário usado na agenda e na contagem quando a pessoa escolhe um período
    horarios: { "De manhã": "10:00", "À tarde": "15:00", "À noite": "19:00" },
  },

  // ---- Ingresso do encontro -----------------------------------------
  ingresso: {
    ativo: true,
    titulo: "Seu ingresso 🎟️",
    carregando: "Imprimindo o ingresso…",
    etiqueta: "ENTRADA PARA DOIS",
    tituloIngresso: "É um encontro! 💌",
    rotuloAssinatura: "ASSINATURA",
    botaoSalvar: "Salvar imagem",
    botaoCompartilhar: "Compartilhar",
  },

  // ---- Aviso no seu celular -----------------------------------------
  // Manda uma notificação pro SEU celular quando a pessoa abre o
  // convite, diz sim, fecha o plano ou recusa. Usa o app grátis "ntfy".
  //   1. Instale o app ntfy (Android ou iPhone)
  //   2. Toque em + e assine um canal com um nome difícil de adivinhar
  //   3. Coloque o mesmo nome em "topico" e mude "ativo" pra true
  // Cuidado: como o repositório é público, quem ler este arquivo vê o
  // nome do canal (e poderia ler os avisos ou mandar avisos falsos).
  aviso: {
    ativo: false,
    topico: "",
    mensagens: {
      abriu: { titulo: "👀 Abriram o seu convite!", texto: "Agora é torcer 🤞" },
      sim: { titulo: "💖 Disseram SIM!", texto: "Agora a pessoa tá escolhendo os detalhes…" },
      plano: { titulo: "✅ Plano fechado!", texto: "🗓️ {data}, {horario}\n🎟️ {programa}\n🍽️ {comida}" },
      recusa: { titulo: "🫶 A pessoa preferiu não", texto: "Você teve coragem, e isso já conta 💪" },
    },
  },
};
