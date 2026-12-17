// =====================================================================
//  Convite 2: lógica
//  © 2026 Braguinha (github.com/RyanBragaJr). Todos os direitos reservados.
//  Uso, cópia ou modificação só com autorização do autor.
//
//  O conteúdo vem do config.js. Os extras moram em arquivos próprios:
//    som.js      -> sons e vibração
//    clima.js    -> previsão do tempo
//    agenda.js   -> Google Agenda / iPhone
//    ingresso.js -> imagem do ingresso
// =====================================================================
(() => {
  "use strict";

  const C = window.CONFIG;

  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const card = $("#card");
  const progresso = $("#progresso");
  const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const Som = window.Som || { tocar() {}, vibrar() {}, preparar() {}, configurar() {} };

  // Respostas da pessoa
  // hora = horário exato ("19:30") | periodo = nome do período ("À noite")
  // segredo = achou o easter egg do contrato (aí a mensagem do WhatsApp ganha o P.S.)
  const ESTADO_VAZIO = { data: "", hora: "", periodo: "", programa: [], comida: [], aceitou: false, assinatura: "", segredo: false };
  const estado = structuredClone(ESTADO_VAZIO);

  // coisas pra desligar quando sai da tela (timers da barra, da contagem…)
  let limpezas = [];
  const agendar = (fn, ms) => {
    const id = setTimeout(fn, ms);
    limpezas.push(() => clearTimeout(id));
  };

  // ---------------------------------------------------------------
  //  Utilidades
  // ---------------------------------------------------------------
  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const juntar = (lista) => {
    try {
      return new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" }).format(lista);
    } catch {
      return lista.join(", ");
    }
  };

  // "2026-05-30" -> "sábado, 30 de maio" (sem bug de fuso horário)
  const formatarData = (iso) => {
    if (!iso) return "";
    const [a, m, d] = iso.split("-").map(Number);
    return new Date(a, m - 1, d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  };

  // "19:00" -> "19h" | "19:30" -> "19h30"
  const formatarHora = (h) => {
    if (!h) return "";
    const [hh, mm] = h.split(":");
    return mm === "00" ? `${Number(hh)}h` : `${Number(hh)}h${mm}`;
  };

  // "19:00" -> "às 19h" | "01:00" -> "à 1h" | "12:00" -> "ao meio-dia"
  const fraseHora = (h) => {
    const [hh, mm] = h.split(":").map(Number);
    if (mm === 0 && hh === 0) return "à meia-noite";
    if (mm === 0 && hh === 12) return "ao meio-dia";
    return `${hh === 1 ? "à" : "às"} ${formatarHora(h)}`;
  };

  const periodoEscolhido = () => (C.quando.periodos || []).find((p) => p.nome === estado.periodo);

  const hojeISO = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  };

  const valores = (extra = {}) => {
    const p = periodoEscolhido();
    return {
      nome: C.paraQuem,
      seuNome: C.seuNome,
      data: formatarData(estado.data),
      hora: estado.hora ? formatarHora(estado.hora) : p ? p.resumo || p.nome : "",
      horario: estado.hora ? fraseHora(estado.hora) : p ? p.frase || p.nome.toLowerCase() : "",
      programa: juntar(estado.programa),
      comida: juntar(estado.comida),
      ...extra,
    };
  };

  // Troca {palavras}. Linhas que usam um valor vazio são removidas.
  const preencher = (modelo = "", extra) => {
    const v = valores(extra);
    return String(modelo)
      .split("\n")
      .filter((linha) => [...linha.matchAll(/\{(\w+)\}/g)].every((m) => v[m[1]]))
      .map((linha) => linha.replace(/\{(\w+)\}/g, (_, t) => v[t]))
      .join("\n");
  };

  const midia = (tela) =>
    tela.imagem
      ? `<img class="midia-img" src="${esc(tela.imagem)}" alt="">`
      : tela.emoji
        ? `<div class="midia-emoji" aria-hidden="true">${esc(tela.emoji)}</div>`
        : "";

  const etiqueta = (tela, extra) => {
    const txt = tela.etiqueta ? preencher(tela.etiqueta, extra) : "";
    return txt ? `<p class="etiqueta">${esc(txt)}</p>` : "";
  };

  const botaoVoltar = () => `<button type="button" class="voltar" data-acao="voltar">← voltar</button>`;

  function mostrarAviso(texto) {
    const aviso = $("#aviso");
    aviso.textContent = texto;
    aviso.classList.add("visivel");
    clearTimeout(mostrarAviso.t);
    mostrarAviso.t = setTimeout(() => aviso.classList.remove("visivel"), 2600);
  }

  // Data e hora em que o encontro começa (período vira um horário do config.agenda)
  function inicioDoEncontro() {
    if (!estado.data) return null;
    const [a, m, d] = estado.data.split("-").map(Number);
    const hora = estado.hora || C.agenda?.horarios?.[estado.periodo] || "";
    const [hh, mm] = hora ? hora.split(":").map(Number) : [0, 0];
    return { quando: new Date(a, m - 1, d, hh, mm), diaInteiro: !hora };
  }

  // ---------------------------------------------------------------
  //  Plano salvo no celular da pessoa (pra contagem quando ela voltar)
  // ---------------------------------------------------------------
  const CHAVE_PLANO = "convite-plano";

  function salvarPlano() {
    try {
      localStorage.setItem(CHAVE_PLANO, JSON.stringify(estado));
    } catch {}
  }
  function lerPlano() {
    try {
      const p = JSON.parse(localStorage.getItem(CHAVE_PLANO));
      if (p && typeof p.data === "string" && p.data && Array.isArray(p.programa) && Array.isArray(p.comida)) return p;
    } catch {}
    return null;
  }
  function apagarPlano() {
    try {
      localStorage.removeItem(CHAVE_PLANO);
    } catch {}
  }

  // ---------------------------------------------------------------
  //  Aviso no SEU celular (app ntfy). Desligado por padrão.
  // ---------------------------------------------------------------
  function avisar(evento) {
    const a = C.aviso;
    const msg = a?.mensagens?.[evento];
    if (!a?.ativo || !a.topico || !msg) return;
    // cada aviso vai uma vez só por visita
    try {
      const chave = `convite-avisado-${evento}`;
      if (sessionStorage.getItem(chave)) return;
      sessionStorage.setItem(chave, "1");
    } catch {}
    fetch("https://ntfy.sh/", {
      method: "POST",
      body: JSON.stringify({ topic: a.topico, title: msg.titulo, message: preencher(msg.texto) || msg.titulo }),
      keepalive: true,
    }).catch(() => {});
  }

  // ---------------------------------------------------------------
  //  Telas
  // ---------------------------------------------------------------
  const ETAPAS = ["quando", "programa", "comida", "contrato"].filter((id) => C[id]?.ativa);
  const numeroEtapa = (id) => ({ etapa: `${ETAPAS.indexOf(id) + 1} de ${ETAPAS.length}` });

  const telas = [
    C.abertura.ativa && { id: "abertura", render: telaAbertura },
    C.coragem?.ativa && { id: "coragem", render: telaCoragem, semProgresso: true },
    { id: "pergunta", render: telaPergunta, progresso: true },
    C.reacao.ativa && { id: "reacao", render: telaReacao },
    C.quando.ativa && { id: "quando", render: telaQuando, progresso: true },
    C.programa.ativa && { id: "programa", render: telaOpcoes("programa"), progresso: true },
    C.comida.ativa && { id: "comida", render: telaOpcoes("comida"), progresso: true },
    C.contrato?.ativa && { id: "contrato", render: telaContrato, progresso: true },
    { id: "final", render: telaFinal, progresso: true },
    // fora do caminho normal
    { id: "recusa", render: telaRecusa, semProgresso: true },
    { id: "volta", render: telaVolta, semProgresso: true },
  ].filter(Boolean);

  const indiceDe = (id) => telas.findIndex((t) => t.id === id);

  // ---- 1. Abertura com envelope ----
  let abrindo = false;

  function telaAbertura(el) {
    const t = C.abertura;
    abrindo = false;
    const envelope = `
      <button type="button" class="envelope" data-acao="abrir" aria-label="Abrir o envelope">
        <span class="env-fundo"></span>
        <span class="env-carta" aria-hidden="true">♥</span>
        <span class="env-frente"></span>
        <span class="env-aba"></span>
        <span class="env-selo" aria-hidden="true">♥</span>
      </button>`;
    el.innerHTML = `
      ${t.envelope !== false && !t.imagem ? envelope : midia(t)}
      ${etiqueta(t)}
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      <p class="texto">${esc(preencher(t.texto))}</p>
      <div class="botoes">
        <button type="button" class="botao botao-principal" data-acao="abrir">${esc(t.botao)}</button>
      </div>`;
  }

  function abrirEnvelope() {
    if (abrindo) return;
    abrindo = true;
    Som.tocar("papel");
    Som.vibrar(15);
    avisar("abriu");
    const env = $(".envelope", card);
    if (!env || reduzMovimento) return irPara(atual + 1);
    env.classList.add("aberto");
    agendar(() => irPara(atual + 1), 1150);
  }

  // ---- 2. Carregando coragem ----
  function telaCoragem(el) {
    const t = C.coragem;
    el.innerHTML = `
      <div class="midia-emoji" aria-hidden="true">${esc(t.emoji || "😅")}</div>
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      <div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="barra-cheia"></div>
      </div>
      <p class="barra-num">0%</p>
      <p class="texto barra-frase">&nbsp;</p>`;

    const barra = $(".barra", el);
    const cheia = $(".barra-cheia", el);
    const numero = $(".barra-num", el);
    const frase = $(".barra-frase", el);
    const emoji = $(".midia-emoji", el);
    const etapas = t.etapas || [];
    let i = 0;

    const passo = () => {
      if (i >= etapas.length) return agendar(() => irPara(indiceDe("pergunta")), 650);
      const e = etapas[i++];
      cheia.style.width = `${e.pct}%`;
      numero.textContent = `${e.pct}%`;
      barra.setAttribute("aria-valuenow", e.pct);
      frase.textContent = e.frase || "";
      if (e.emoji) emoji.textContent = e.emoji;
      barra.classList.toggle("travada", !!e.travar);
      Som.tocar(e.travar ? "erro" : "tique");
      if (e.travar) Som.vibrar([60, 40, 60]);
      agendar(passo, e.espera || 750);
    };
    agendar(passo, 450);
  }

  // ---- 3. A pergunta (com a carinha que reage) ----
  function telaPergunta(el) {
    const t = C.pergunta;
    el.innerHTML = `
      ${midia(t)}
      ${etiqueta(t)}
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      <p class="texto">${esc(preencher(t.texto))}</p>
      <p class="provocacao" aria-live="polite"></p>
      <div class="botoes">
        <button type="button" class="botao botao-principal botao-sim" data-acao="sim">${esc(t.botaoSim)}</button>
        <button type="button" class="botao botao-secundario botao-nao">${esc(t.botaoNao)}</button>
      </div>`;
    prepararNao($(".botao-nao", el), $(".botao-sim", el), $(".provocacao", el));
  }

  let emojiTravadoAte = 0;
  let emojiTimer = 0;

  function trocarEmoji(novo) {
    const el = $(".midia-emoji", card);
    if (!el || !novo || el.textContent === novo) return;
    el.textContent = novo;
    if (!reduzMovimento) el.animate([{ scale: 0.55 }, { scale: 1.15 }, { scale: 1 }], { duration: 320, easing: "ease-out" });
  }

  // mostra uma carinha por um tempinho e depois volta pra normal
  function emojiPor(novo, ms) {
    if (card.dataset.tela !== "pergunta") return;
    clearTimeout(emojiTimer);
    trocarEmoji(novo);
    emojiTravadoAte = performance.now() + ms;
    emojiTimer = setTimeout(() => card.dataset.tela === "pergunta" && trocarEmoji(C.pergunta.emoji), ms);
  }

  // mouse chegando perto do Sim ou do Não muda a carinha
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || card.dataset.tela !== "pergunta" || performance.now() < emojiTravadoAte) return;
    const t = C.pergunta;
    const perto = (el) => {
      if (!el?.isConnected) return false;
      const r = el.getBoundingClientRect();
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      return Math.hypot(dx, dy) < 70;
    };
    let novo = t.emoji;
    if (perto($(".botao-sim", card))) novo = t.emojiSim || t.emoji;
    else if (perto(naoSolto || $(".botao-nao", card))) novo = t.emojiNao || t.emoji;
    trocarEmoji(novo);
  });

  function telaReacao(el) {
    const t = C.reacao;
    el.innerHTML = `
      ${midia(t)}
      ${etiqueta(t)}
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      <p class="texto">${esc(preencher(t.texto))}</p>
      <div class="botoes">
        <button type="button" class="botao botao-principal" data-acao="proxima">${esc(t.botao)}</button>
      </div>`;
  }

  // ---- Dia e horário (+ previsão do tempo) ----
  function telaQuando(el) {
    const t = C.quando;
    el.innerHTML = `
      ${botaoVoltar()}
      ${midia(t)}
      ${etiqueta(t, numeroEtapa("quando"))}
      <h1 class="titulo">${esc(t.titulo)}</h1>
      ${t.texto ? `<p class="texto">${esc(t.texto)}</p>` : ""}
      <div class="campo">
        <label for="campo-data">${esc(t.rotuloData)}</label>
        <input type="date" id="campo-data" min="${hojeISO()}" value="${esc(estado.data)}">
        <p class="clima" id="clima-quando" aria-live="polite" hidden></p>
      </div>
      <div class="campo">
        <span class="rotulo-campo" id="rotulo-hora">${esc(t.rotuloHora)}</span>
        <div class="periodos" role="group" aria-labelledby="rotulo-hora">
          ${(t.periodos || [])
            .map(
              (p) => `
            <button type="button" class="opcao-periodo" data-periodo="${esc(p.nome)}" aria-pressed="${estado.periodo === p.nome}">
              <span aria-hidden="true">${esc(p.emoji)}</span>${esc(p.nome)}
            </button>`
            )
            .join("")}
        </div>
        ${
          t.rotuloHoraExata
            ? `<label class="rotulo-exato" for="campo-hora">${esc(t.rotuloHoraExata)}</label>
               <input type="time" id="campo-hora" value="${esc(estado.hora)}">`
            : ""
        }
      </div>
      <div class="botoes">
        <button type="button" class="botao botao-principal" data-acao="proxima" id="avancar">${esc(t.botao)}</button>
      </div>`;

    const campoData = $("#campo-data", el);
    const campoHora = $("#campo-hora", el);
    const avancar = $("#avancar", el);
    const climaQuando = $("#clima-quando", el);
    const marcarPeriodos = () =>
      $$(".opcao-periodo", el).forEach((o) => o.setAttribute("aria-pressed", o.dataset.periodo === estado.periodo));
    const validar = () => {
      avancar.disabled = !(estado.data && estado.data >= hojeISO() && (estado.periodo || estado.hora));
    };

    campoData.addEventListener("input", () => {
      estado.data = campoData.value;
      validar();
      mostrarClima(climaQuando);
    });
    // escolher um período apaga o horário exato, e vice-versa
    $$(".opcao-periodo", el).forEach((b) =>
      b.addEventListener("click", () => {
        Som.tocar("tique");
        estado.periodo = b.dataset.periodo;
        estado.hora = "";
        if (campoHora) campoHora.value = "";
        marcarPeriodos();
        validar();
      })
    );
    campoHora?.addEventListener("input", () => {
      estado.hora = campoHora.value;
      if (estado.hora) estado.periodo = "";
      marcarPeriodos();
      validar();
    });
    validar();
    if (estado.data) mostrarClima(climaQuando);
  }

  const textoClima = (c) =>
    c.longe
      ? "🔮 Ainda é cedo pra saber o tempo desse dia"
      : `${c.emoji} ${c.descricao} · ${c.max}° / ${c.min}°${c.chuva != null ? ` · chuva ${c.chuva}%` : ""}`;

  async function mostrarClima(alvo) {
    const iso = estado.data;
    if (!alvo) return;
    if (!C.clima?.ativo || !window.Clima || !iso || iso < hojeISO()) {
      alvo.hidden = true;
      return;
    }
    alvo.hidden = false;
    alvo.classList.add("carregando");
    alvo.textContent = `🔎 Olhando a previsão em ${C.clima.cidade}…`;
    const c = await Clima.buscar(iso, C.clima);
    if (!alvo.isConnected || iso !== estado.data) return; // trocou de dia no meio
    alvo.classList.remove("carregando");
    if (!c) {
      alvo.hidden = true;
      return;
    }
    alvo.textContent = c.longe ? textoClima(c) : `${textoClima(c)} em ${C.clima.cidade}`;
  }

  function dicaDoClima(c) {
    if (!c || c.longe) return "";
    const aoAr = estado.programa.filter((p) => (C.clima.programasAoAr || []).includes(p));
    if (c.chuva >= 60)
      return aoAr.length
        ? `☔ Previsão de chuva: talvez trocar ${juntar(aoAr).toLowerCase()} por algo coberto 😅`
        : "☔ Previsão de chuva: leva um guarda-chuva!";
    if (c.max >= 31) return `🥵 Vai fazer ${c.max}°: água e protetor solar!`;
    if (c.max <= 15) return `🧣 Vai esfriar (${c.min}°): leva um casaco!`;
    if (aoAr.length && (c.chuva ?? 0) < 30) return `✨ Dia perfeito pra ${juntar(aoAr).toLowerCase()}!`;
    return "";
  }

  // ---- Programa / comida ----
  function telaOpcoes(chave) {
    return (el) => {
      const t = C[chave];
      const ordem = t.opcoes.map((o) => o.nome);
      el.innerHTML = `
        ${botaoVoltar()}
        ${midia(t)}
        ${etiqueta(t, numeroEtapa(chave))}
        <h1 class="titulo">${esc(t.titulo)}</h1>
        ${t.texto ? `<p class="texto">${esc(t.texto)}</p>` : ""}
        <div class="grade" role="group" aria-label="${esc(t.titulo)}">
          ${t.opcoes
            .map(
              (o) => `
            <button type="button" class="opcao-card" data-nome="${esc(o.nome)}" aria-pressed="${estado[chave].includes(o.nome)}">
              <span class="emoji" aria-hidden="true">${esc(o.emoji)}</span>${esc(o.nome)}
            </button>`
            )
            .join("")}
        </div>
        <div class="botoes">
          <button type="button" class="botao botao-principal" data-acao="proxima" id="avancar">${esc(t.botao)}</button>
        </div>`;

      const avancar = $("#avancar", el);
      const validar = () => {
        avancar.disabled = estado[chave].length === 0;
      };
      $$(".opcao-card", el).forEach((b) =>
        b.addEventListener("click", () => {
          const nome = b.dataset.nome;
          const marcados = new Set(t.multiplo ? estado[chave] : []);
          if (t.multiplo && marcados.has(nome)) marcados.delete(nome);
          else marcados.add(nome);
          estado[chave] = ordem.filter((n) => marcados.has(n));
          $$(".opcao-card", el).forEach((o) => o.setAttribute("aria-pressed", marcados.has(o.dataset.nome)));
          Som.tocar(marcados.has(nome) ? "tique" : "clique");
          Som.vibrar(10);
          validar();
        })
      );
      validar();
    };
  }

  // ---- Contrato com assinatura ----
  const corDaTinta = () =>
    temaAtual() === "escuro" ? C.tema?.escuro?.texto || "#f7e8ee" : C.cores?.texto || "#4a2b38";

  function telaContrato(el) {
    const t = C.contrato;
    el.innerHTML = `
      ${botaoVoltar()}
      ${midia(t)}
      ${etiqueta(t, numeroEtapa("contrato"))}
      <h1 class="titulo">${esc(t.titulo)}</h1>
      ${t.texto ? `<p class="texto">${esc(t.texto)}</p>` : ""}
      <ol class="clausulas" tabindex="0" aria-label="Cláusulas">
        ${(t.clausulas || []).map((c) => `<li>${comSegredo(esc(preencher(c)))}</li>`).join("")}
      </ol>
      <label class="aceite"><input type="checkbox" id="aceite" ${estado.aceitou ? "checked" : ""}><span>${esc(t.aceite)}</span></label>
      <div class="campo">
        <div class="assinatura-topo">
          <span class="rotulo-campo">${esc(t.rotuloAssinatura)}</span>
          <button type="button" class="link" id="limpar-assinatura">${esc(t.limpar)}</button>
        </div>
        <canvas class="assinatura" id="assinatura" role="img" aria-label="Espaço pra assinar com o dedo"></canvas>
      </div>
      <div class="botoes">
        <button type="button" class="botao botao-principal" data-acao="proxima" id="avancar">${esc(t.botao)}</button>
      </div>`;

    const aceite = $("#aceite", el);
    const avancar = $("#avancar", el);
    const pad = criarAssinatura($("#assinatura", el), () => validar());
    const validar = () => {
      avancar.disabled = !(aceite.checked && pad.assinou());
    };
    aceite.addEventListener("change", () => {
      estado.aceitou = aceite.checked;
      Som.tocar("tique");
      validar();
    });
    $("#limpar-assinatura", el).addEventListener("click", () => pad.limpar());
    // easter egg: só aparece se a pessoa tocar (sem querer) bem ali
    $$(".segredo", el).forEach((s) =>
      s.addEventListener("click", () => {
        if (s.classList.contains("revelado")) return;
        s.classList.add("revelado");
        s.removeAttribute("aria-hidden");
        estado.segredo = true;
        Som.tocar("plim");
        Som.vibrar(20);
        // dá um segundinho pra pessoa ler a frase e abre a tela secreta
        agendar(abrirSegredo, 900);
      })
    );
    validar();
  }

  // "[[Eu que pago]]" vira um easter egg invisível: a frase nem fica no
  // texto da página (só no CSS), então não dá pra achar selecionando ou
  // buscando. Recebe o texto já escapado, então não dá pra injetar HTML.
  const comSegredo = (html) =>
    html.replace(/\s*\[\[(.+?)\]\]/g, (_, s) => `<span class="segredo" data-segredo="${s}" aria-hidden="true"></span>`);

  // Tela secreta: sobe depois que a pessoa acha o easter egg
  function abrirSegredo() {
    const t = C.contrato?.segredo;
    if (!t) return;
    const insta = linkInstagram();
    abrirFolha(`
      <p class="folha-titulo">${esc(t.titulo)}</p>
      ${(t.texto || []).map((p) => `<p class="texto segredo-texto">${esc(p)}</p>`).join("")}
      <div class="botoes coluna">
        ${insta && t.instagram ? `<a class="botao botao-secundario" href="${esc(insta)}" target="_blank" rel="noopener">${esc(t.instagram)}</a>` : ""}
        <button type="button" class="botao botao-principal" data-folha="fechar">${esc(t.botao)}</button>
      </div>`);
    Som.tocar("tada");
    Som.vibrar([40, 30, 80]);
  }

  function criarAssinatura(canvas, aoMudar) {
    const ctx = canvas.getContext("2d");
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.8;
    let tracado = 0; // quanto já foi desenhado (pra não valer um pontinho)
    let ultimo = null;

    // assinatura de antes (se voltou pra essa tela): repinta na cor do tema atual
    if (estado.assinatura) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width / dpr, canvas.height / dpr);
        ctx.globalCompositeOperation = "source-in";
        ctx.fillStyle = corDaTinta();
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "source-over";
      };
      img.src = estado.assinatura;
      tracado = 999;
    }

    const ponto = (e) => {
      const b = canvas.getBoundingClientRect();
      return { x: e.clientX - b.left, y: e.clientY - b.top };
    };
    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      canvas.setPointerCapture?.(e.pointerId);
      ultimo = ponto(e);
      ctx.strokeStyle = ctx.fillStyle = corDaTinta();
      ctx.beginPath();
      ctx.arc(ultimo.x, ultimo.y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!ultimo) return;
      const p = ponto(e);
      ctx.beginPath();
      ctx.moveTo(ultimo.x, ultimo.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      tracado += Math.hypot(p.x - ultimo.x, p.y - ultimo.y);
      ultimo = p;
    });
    const soltar = () => {
      if (!ultimo) return;
      ultimo = null;
      estado.assinatura = canvas.toDataURL("image/png");
      aoMudar();
    };
    canvas.addEventListener("pointerup", soltar);
    canvas.addEventListener("pointercancel", soltar);

    return {
      assinou: () => tracado > 40,
      limpar() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        tracado = 0;
        estado.assinatura = "";
        Som.tocar("clique");
        aoMudar();
      },
    };
  }

  // ---- Contagem regressiva (final e "volta") ----
  function montarContagem(el) {
    const caixa = $(".contagem", el);
    const t = C.contagem;
    if (!caixa || !t?.ativa) return;
    const atualizar = () => {
      const alvo = inicioDoEncontro();
      if (!alvo) return;
      const hoje = hojeISO();
      if (estado.data < hoje) {
        caixa.innerHTML = `<p class="contagem-frase">${esc(t.passou)}</p>`;
        return;
      }
      const ms = alvo.quando - new Date();
      if (estado.data === hoje && (ms <= 0 || alvo.diaInteiro)) {
        caixa.innerHTML = `<p class="contagem-frase">${esc(t.hoje)}</p>`;
        return;
      }
      const s = Math.max(0, Math.floor(ms / 1000));
      const n = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
      const rotulos = [n[0] === 1 ? "dia" : "dias", n[1] === 1 ? "hora" : "horas", "min", "seg"];
      caixa.innerHTML = `
        <p class="contagem-titulo">${esc(t.titulo)}</p>
        <div class="contagem-numeros">
          ${n.map((v, i) => `<div><b>${String(v).padStart(2, "0")}</b><span>${rotulos[i]}</span></div>`).join("")}
        </div>`;
    };
    atualizar();
    const id = setInterval(atualizar, 1000);
    limpezas.push(() => clearInterval(id));
  }

  // ---- Final ----
  function telaFinal(el) {
    const t = C.final;
    const v = valores();
    const r = t.rotulos || {};
    const at = t.atalhos || {};
    const normais = [
      estado.data && { icone: "🗓️", rotulo: r.dia, valor: v.data },
      v.hora && { icone: "⏰", rotulo: r.hora, valor: v.hora },
      estado.programa.length && { icone: "🎟️", rotulo: r.programa, valor: v.programa },
      estado.comida.length && { icone: "🍽️", rotulo: r.comida, valor: v.comida },
    ].filter(Boolean);
    const largos = [
      C.clima?.ativo && estado.data && { icone: "🌤️", rotulo: `${r.clima} · ${C.clima.cidade}`, valor: "…", id: "item-clima" },
      C.contrato?.ativa && estado.assinatura && { icone: "✍️", rotulo: r.assinatura, assinatura: true },
    ].filter(Boolean);
    const itens = [...normais, ...largos];

    el.innerHTML = `
      ${midia(t)}
      ${etiqueta(t)}
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      ${preencher(t.texto) ? `<p class="texto">${esc(preencher(t.texto))}</p>` : ""}
      ${C.contagem?.ativa && estado.data ? `<div class="contagem"></div>` : ""}
      ${
        itens.length
          ? `<div class="resumo">${itens
              .map((i, n) => {
                const largo = n >= normais.length || (normais.length % 2 && n === normais.length - 1);
                return `
          <div class="item${largo ? " largo" : ""}"${i.id ? ` id="${i.id}"` : ""}>
            <span class="icone" aria-hidden="true">${i.icone}</span>
            <div>
              <div class="rotulo">${esc(i.rotulo)}</div>
              ${i.assinatura ? `<span class="assinatura-mini" role="img" aria-label="Assinatura"></span>` : `<div class="valor">${esc(i.valor)}</div>`}
            </div>
          </div>`;
              })
              .join("")}</div>`
          : ""
      }
      <p class="dica" aria-live="polite"></p>
      <div class="botoes">
        ${t.botaoWhats ? `<button type="button" class="botao botao-principal" data-acao="whats">${esc(t.botaoWhats)}</button>` : ""}
        ${linkInstagram() && C.instagram?.botao ? `<a class="botao botao-secundario" href="${esc(linkInstagram())}" target="_blank" rel="noopener">${esc(C.instagram.botao)}</a>` : ""}
      </div>
      <div class="extras">
        ${t.botaoCopiar ? `<button type="button" class="botao botao-secundario" data-acao="copiar"><span aria-hidden="true">📋</span>${esc(at.copiar || "Copiar")}</button>` : ""}
        ${C.ingresso?.ativo && window.Ingresso ? `<button type="button" class="botao botao-secundario" data-acao="ingresso"><span aria-hidden="true">🎟️</span>${esc(at.ingresso || "Ingresso")}</button>` : ""}
        ${C.agenda?.ativa && window.Agenda && estado.data ? `<button type="button" class="botao botao-secundario" data-acao="agenda"><span aria-hidden="true">📅</span>${esc(at.agenda || "Agenda")}</button>` : ""}
      </div>
      ${t.ps ? `<p class="ps">${esc(t.ps)}</p>` : ""}
      ${t.mudarPlano ? `<button type="button" class="link" data-acao="mudar">${esc(t.mudarPlano)}</button>` : ""}`;

    // assinatura pintada com a cor do texto (acompanha o tema)
    const mini = $(".assinatura-mini", el);
    if (mini) mini.style.setProperty("--img", `url("${estado.assinatura}")`);

    montarContagem(el);

    if (C.clima?.ativo && window.Clima && estado.data) {
      Clima.buscar(estado.data, C.clima).then((c) => {
        const item = $("#item-clima", el);
        if (!item?.isConnected) return;
        if (!c) return item.remove();
        $(".valor", item).textContent = textoClima(c);
        $(".dica", el).textContent = dicaDoClima(c);
      });
    }

    salvarPlano();
    avisar("plano");
    agendar(() => {
      estouroCoracoes(card, 36);
      if (t.chuva) chuvaDeCoracoes();
      Som.tocar("tada");
      Som.vibrar([80, 40, 80, 40, 160]);
    }, 250);
  }

  // Só aparece se a pessoa clicar no "Não" pequeno do canto
  function telaRecusa(el) {
    const t = C.recusa || { titulo: "Tudo bem!" };
    el.innerHTML = `
      ${midia(t)}
      ${etiqueta(t)}
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      ${t.texto ? `<p class="texto">${esc(preencher(t.texto))}</p>` : ""}
      ${
        t.botaoWhats
          ? `<div class="botoes"><button type="button" class="botao botao-secundario" data-acao="whats-recusa">${esc(t.botaoWhats)}</button></div>`
          : ""
      }
      ${t.voltar ? `<button type="button" class="link" data-acao="pergunta">${esc(t.voltar)}</button>` : ""}`;
    avisar("recusa");
  }

  // Quando a pessoa abre o link de novo depois de responder
  function telaVolta(el) {
    const t = C.volta;
    el.innerHTML = `
      ${midia(t)}
      ${etiqueta(t)}
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      ${preencher(t.texto) ? `<p class="texto">${esc(preencher(t.texto))}</p>` : ""}
      ${C.contagem?.ativa ? `<div class="contagem"></div>` : ""}
      <div class="botoes">
        <button type="button" class="botao botao-principal" data-acao="ver-plano">${esc(t.botao)}</button>
      </div>
      <button type="button" class="link" data-acao="recomecar">${esc(t.recomecar)}</button>`;
    montarContagem(el);
  }

  // ---------------------------------------------------------------
  //  O botão "Não" que foge
  // ---------------------------------------------------------------
  let naoSolto = null;

  function prepararNao(nao, sim, provocacao) {
    const t = C.pergunta;
    let fugas = 0;
    let ultimaFuga = 0;
    let ponteiro = { x: innerWidth / 2, y: innerHeight / 2 };

    let cansouEm = 0; // momento em que o "Não" foi pro cantinho (0 = ainda fugindo)

    const sobrepoe = (x, y, w, h, r, folga = 12) =>
      x < r.right + folga && x + w > r.left - folga && y < r.bottom + folga && y + h > r.top - folga;

    const provocar = (texto) => {
      if (!provocacao || !texto) return;
      provocacao.textContent = texto;
      provocacao.classList.remove("troca");
      void provocacao.offsetWidth;
      provocacao.classList.add("troca");
    };

    // tira o botão do card e passa a ser "fixed" no mesmo lugar
    const soltar = () => {
      if (nao.classList.contains("fugindo")) return;
      const r = nao.getBoundingClientRect();
      nao.style.left = `${r.left}px`;
      nao.style.top = `${r.top}px`;
      nao.classList.add("fugindo");
      document.body.appendChild(nao);
      naoSolto = nao;
      nao.getBoundingClientRect(); // força o navegador a aplicar antes de animar
    };

    // cansou de fugir: fica pequeno no canto inferior direito
    const cansar = () => {
      cansouEm = performance.now();
      nao.classList.add("cansado");
      nao.textContent = t.textoNaoCansado || t.botaoNao;
      nao.setAttribute("aria-label", nao.textContent);
      provocar(t.provocacaoFinal);
      irProCantinho(nao);
      Som.tocar("triste");
      emojiPor(t.emojiCansado || t.emoji, 1600);
    };

    const fugir = (e) => {
      if (e) {
        e.preventDefault();
        if (typeof e.clientX === "number" && (e.clientX || e.clientY)) ponteiro = { x: e.clientX, y: e.clientY };
      }
      if (!nao.isConnected || cansouEm) return;
      // um toque dispara vários eventos (pointerdown + click): conta só uma fuga
      const agora = performance.now();
      if (agora - ultimaFuga < 350) return;
      ultimaFuga = agora;
      fugas++;
      soltar();

      if (t.simCresce) sim.style.setProperty("--escala", Math.min(1 + fugas * 0.1, 1.7).toFixed(2));
      if (t.cansaDepoisDe && fugas >= t.cansaDepoisDe) {
        cansar();
        return;
      }
      Som.tocar("fiu");
      Som.vibrar(25);
      emojiPor(t.emojiNao || t.emoji, 900);
      if (t.frasesNao?.length) nao.textContent = t.frasesNao[(fugas - 1) % t.frasesNao.length];
      if (t.provocacoes?.length) provocar(t.provocacoes[(fugas - 1) % t.provocacoes.length]);

      // novo lugar: longe do mouse/dedo e sem cobrir nada importante.
      // 1º tenta fora do card; se não couber (tela pequena), só evita o "Sim" e os textos.
      const margem = 16;
      const w = nao.offsetWidth;
      const h = nao.offsetHeight;
      const sorteia = () => [
        margem + Math.random() * Math.max(0, innerWidth - w - margem * 2),
        margem + Math.random() * Math.max(0, innerHeight - h - margem * 2),
      ];
      const longeDoDedo = (x, y) => Math.hypot(x + w / 2 - ponteiro.x, y + h / 2 - ponteiro.y) >= 170;
      const ferramentas = $(".ferramentas");
      const evitarSempre = ferramentas ? [ferramentas.getBoundingClientRect()] : [];
      const evitarCard = [card.getBoundingClientRect(), ...evitarSempre];
      const evitarTextos = [sim, ...card.querySelectorAll(".titulo, .texto, .provocacao, .etiqueta, .midia-emoji, .midia-img")]
        .map((el) => el.getBoundingClientRect())
        .concat(evitarSempre);

      let pos = null;
      for (const evitar of [evitarCard, evitarTextos]) {
        for (let i = 0; i < 60 && !pos; i++) {
          const [x, y] = sorteia();
          if (longeDoDedo(x, y) && !evitar.some((r) => sobrepoe(x, y, w, h, r))) pos = [x, y];
        }
        if (pos) break;
      }
      pos ??= sorteia();
      nao.style.left = `${pos[0]}px`;
      nao.style.top = `${pos[1]}px`;
    };

    // Enquanto foge: mouse chegando perto, dedo encostando ou Enter no teclado fazem fugir.
    // Depois de cansado: o clique vale de verdade e leva para a tela "recusa".
    nao.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && fugir(e));
    nao.addEventListener("pointerdown", (e) => !cansouEm && fugir(e));
    nao.addEventListener("click", (e) => {
      e.preventDefault();
      if (!cansouEm) return fugir(e);
      // ignora o clique do mesmo toque que fez ele cansar
      if (performance.now() - cansouEm < 500) return;
      irPara(indiceDe("recusa"));
    });
  }

  // posiciona o "Não" cansado no canto inferior direito (com animação)
  function irProCantinho(nao) {
    const margem = 16;
    nao.style.left = `${innerWidth - nao.offsetWidth - margem}px`;
    nao.style.top = `${innerHeight - nao.offsetHeight - margem}px`;
  }

  function soltarNao() {
    if (naoSolto) naoSolto.remove();
    naoSolto = null;
  }

  // mantém o "Não" dentro da tela se a janela mudar de tamanho
  addEventListener("resize", () => {
    if (!naoSolto) return;
    if (naoSolto.classList.contains("cansado")) return irProCantinho(naoSolto);
    const r = naoSolto.getBoundingClientRect();
    naoSolto.style.left = `${Math.min(r.left, innerWidth - r.width - 16)}px`;
    naoSolto.style.top = `${Math.min(r.top, innerHeight - r.height - 16)}px`;
  });

  // ---------------------------------------------------------------
  //  Navegação
  // ---------------------------------------------------------------
  let atual = -1;
  let ultimoPreenchido = 0;
  let trocando = false;

  async function irPara(indice) {
    if (trocando || indice < 0 || indice >= telas.length) return;
    trocando = true;
    limpezas.forEach((f) => f());
    limpezas = [];
    soltarNao();

    if (atual >= 0 && !reduzMovimento) {
      const saida = card.animate(
        [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-8px) scale(.98)" }],
        { duration: 170, easing: "ease-in", fill: "forwards" }
      );
      // não fica preso se o navegador pausar a animação (aba em segundo plano, economia de bateria)
      await Promise.race([saida.finished, new Promise((r) => setTimeout(r, 220))]);
      saida.cancel();
    }

    atual = indice;
    const tela = telas[atual];
    card.dataset.tela = tela.id;
    tela.render(card);
    atualizarProgresso();
    scrollTo({ top: 0, behavior: reduzMovimento ? "auto" : "smooth" });

    if (!reduzMovimento) {
      card.animate(
        [{ opacity: 0, transform: "translateY(14px) scale(.98)" }, { opacity: 1, transform: "none" }],
        { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }
      );
    }
    trocando = false;
  }

  function atualizarProgresso() {
    const tela = telas[atual];
    const comProgresso = telas.filter((t) => t.progresso);
    if (tela.id === "abertura" || tela.semProgresso) {
      progresso.hidden = true;
      return;
    }
    let preenchidos = 0;
    for (let i = 0; i <= atual; i++) if (telas[i].progresso) preenchidos++;
    progresso.hidden = false;
    progresso.setAttribute("aria-label", `Passo ${preenchidos} de ${comProgresso.length}`);
    progresso.innerHTML = comProgresso
      .map((_, i) => {
        const cls = [i < preenchidos ? "cheio" : "", i === preenchidos - 1 && preenchidos > ultimoPreenchido ? "novo" : ""];
        return `<span class="${cls.join(" ").trim()}">♥</span>`;
      })
      .join("");
    ultimoPreenchido = preenchidos;
  }

  // ---------------------------------------------------------------
  //  Ações dos botões
  // ---------------------------------------------------------------
  // o celular só libera som depois de um toque: prepara em qualquer toque
  addEventListener("pointerdown", () => Som.preparar(), { capture: true });

  card.addEventListener("click", (e) => {
    const b = e.target.closest("[data-acao]");
    if (!b || b.disabled) return;
    switch (b.dataset.acao) {
      case "abrir":
        abrirEnvelope();
        break;
      case "proxima":
        Som.tocar("clique");
        irPara(atual + 1);
        break;
      case "voltar":
        Som.tocar("clique");
        irPara(atual - 1);
        break;
      case "sim":
        trocarEmoji(C.pergunta.emojiSim);
        Som.tocar("plim");
        Som.vibrar([30, 40, 60]);
        avisar("sim");
        estouroCoracoes(b, 28);
        irPara(atual + 1);
        break;
      case "whats":
        abrirWhats(mensagem());
        break;
      case "whats-recusa":
        abrirWhats(preencher(C.recusa.mensagem));
        break;
      case "pergunta":
        irPara(indiceDe("pergunta"));
        break;
      case "copiar":
        Som.tocar("clique");
        copiarPlano();
        break;
      case "ingresso":
        abrirIngresso();
        break;
      case "agenda":
        abrirAgenda();
        break;
      case "ver-plano":
        irPara(indiceDe("final"));
        break;
      case "recomecar":
        apagarPlano();
        Object.assign(estado, structuredClone(ESTADO_VAZIO));
        ultimoPreenchido = 0;
        irPara(0);
        break;
      case "mudar": {
        const primeiraEtapa = ETAPAS.length ? indiceDe(ETAPAS[0]) : indiceDe("pergunta");
        irPara(primeiraEtapa);
        break;
      }
    }
  });

  // O P.S. do segredo só entra se a pessoa achou o easter egg: quem não achou não recebe pista
  const mensagem = () =>
    preencher(C.final.mensagem) + (estado.segredo && C.final.mensagemSegredo ? `\n\n${preencher(C.final.mensagemSegredo)}` : "");

  function abrirWhats(texto) {
    const numero = String(C.whatsapp || "").replace(/\D/g, "");
    // Direto no api.whatsapp.com: o redirecionamento do wa.me troca cada emoji por "�"
    const fone = numero ? `phone=${numero}&` : "";
    const url = `https://api.whatsapp.com/send?${fone}text=${encodeURIComponent(texto)}`;
    window.open(url, "_blank", "noopener");
  }

  // link do perfil no Instagram (config.instagram.usuario); "" se não tiver
  const linkInstagram = () => {
    const usuario = String(C.instagram?.usuario || "").replace(/^@/, "").trim();
    return usuario ? `https://www.instagram.com/${encodeURIComponent(usuario)}/` : "";
  };

  async function copiarPlano() {
    const texto = mensagem();
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      const area = document.createElement("textarea");
      area.value = texto;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;opacity:0;top:0;left:0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    mostrarAviso(C.final.copiado);
  }

  // ---------------------------------------------------------------
  //  Janelinha de baixo (ingresso e agenda)
  // ---------------------------------------------------------------
  const folha = $("#folha");
  const folhaConteudo = $(".folha-conteudo", folha);
  let folhaVez = 0;
  let folhaTimer = 0;

  function abrirFolha(html) {
    clearTimeout(folhaTimer);
    folhaConteudo.innerHTML = html;
    folha.hidden = false;
    requestAnimationFrame(() => folha.classList.add("aberta"));
    $(".folha-fechar", folha).focus({ preventScroll: true });
    return ++folhaVez;
  }
  function fecharFolha() {
    folhaVez++;
    folha.classList.remove("aberta");
    folhaTimer = setTimeout(() => {
      folha.hidden = true;
      folhaConteudo.innerHTML = "";
    }, 250);
  }
  folha.addEventListener("click", (e) => {
    if (e.target === folha || e.target.closest(".folha-fechar, [data-folha='fechar']")) fecharFolha();
  });
  addEventListener("keydown", (e) => e.key === "Escape" && !folha.hidden && fecharFolha());

  // ---- Ingresso ----
  function coresDoTema() {
    const c = C.cores || {};
    const e = C.tema?.escuro || {};
    return temaAtual() === "escuro"
      ? { rosa: c.principal, clara: "#3b2531", fundo: e.fundo || "#1f181c", papel: e.card || "#151013", texto: e.texto || "#f7e8ee" }
      : { rosa: c.principal, clara: c.clara, fundo: c.fundo, papel: "#ffffff", texto: c.texto };
  }

  // número do ingresso: sempre o mesmo pro mesmo plano
  function numeroDoIngresso() {
    let h = 17;
    for (const ch of JSON.stringify([estado.data, estado.hora, estado.periodo, estado.programa, estado.comida]))
      h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return String(h % 1000000).padStart(6, "0");
  }

  async function abrirIngresso() {
    const t = C.ingresso;
    Som.tocar("clique");
    const vez = abrirFolha(
      `<p class="folha-titulo">${esc(t.titulo)}</p><p class="ingresso-carregando">${esc(t.carregando)}</p>`
    );
    const v = valores();
    const r = C.final.rotulos || {};
    const canvas = await Ingresso.desenhar({
      cores: coresDoTema(),
      etiqueta: t.etiqueta,
      titulo: t.tituloIngresso,
      itens: [
        estado.data && { rotulo: r.dia, valor: v.data },
        v.hora && { rotulo: r.hora, valor: v.hora },
        estado.programa.length && { rotulo: r.programa, valor: v.programa },
        estado.comida.length && { rotulo: r.comida, valor: v.comida },
      ].filter(Boolean),
      assinatura: C.contrato?.ativa ? estado.assinatura : "",
      rotuloAssinatura: t.rotuloAssinatura,
      numero: numeroDoIngresso(),
      credito: C.credito?.texto ? preencher(C.credito.texto) : "",
    });
    if (vez !== folhaVez) return; // fechou antes de terminar
    const url = canvas.toDataURL("image/png");
    folhaConteudo.innerHTML = `
      <p class="folha-titulo">${esc(t.titulo)}</p>
      <img class="ingresso-img" src="${url}" alt="Ingresso do encontro">
      <div class="botoes">
        <a class="botao botao-principal" href="${url}" download="ingresso-encontro.png">${esc(t.botaoSalvar)}</a>
        ${navigator.share ? `<button type="button" class="botao botao-secundario" id="compartilhar-ingresso">${esc(t.botaoCompartilhar)}</button>` : ""}
      </div>`;
    $("#compartilhar-ingresso", folhaConteudo)?.addEventListener("click", () => compartilharImagem(canvas));
    Som.tocar("plim");
  }

  async function compartilharImagem(canvas) {
    try {
      const blob = await new Promise((ok) => canvas.toBlob(ok, "image/png"));
      const arquivo = new File([blob], "ingresso-encontro.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [arquivo] })) await navigator.share({ files: [arquivo], title: "Nosso encontro 💌" });
      else await navigator.share({ title: "Nosso encontro 💌", text: mensagem() });
    } catch {}
  }

  // ---- Agenda ----
  let urlIcs = "";

  function abrirAgenda() {
    const t = C.agenda;
    const inicio = inicioDoEncontro();
    if (!inicio) return;
    Som.tocar("clique");
    const horas = t.lembreteHoras || 2;
    const ev = {
      inicio: inicio.quando,
      diaInteiro: inicio.diaInteiro,
      duracaoHoras: t.duracaoHoras,
      lembreteHoras: horas,
      titulo: preencher(t.tituloEvento),
      detalhes: preencher(t.detalhes),
      aviso: preencher(t.aviso),
    };
    if (urlIcs) URL.revokeObjectURL(urlIcs);
    urlIcs = URL.createObjectURL(Agenda.ics(ev));
    const texto = inicio.diaInteiro ? t.textoDiaInteiro : preencher(t.texto, { lembrete: `${horas} hora${horas > 1 ? "s" : ""}` });
    abrirFolha(`
      <p class="folha-titulo">${esc(t.titulo)}</p>
      <p class="texto">${esc(texto)}</p>
      <div class="botoes coluna">
        <a class="botao botao-principal" href="${esc(Agenda.google(ev))}" target="_blank" rel="noopener">${esc(t.botaoGoogle)}</a>
        <a class="botao botao-secundario" href="${urlIcs}" download="encontro.ics">${esc(t.botaoIcs)}</a>
      </div>`);
  }

  // ---------------------------------------------------------------
  //  Efeitos: corações de fundo, estrelas, estouro e chuva
  // ---------------------------------------------------------------
  function coracoesDeFundo() {
    const caixa = $(".coracoes");
    const qtd = innerWidth < 500 ? 12 : 22;
    for (let i = 0; i < qtd; i++) {
      const s = document.createElement("span");
      s.textContent = "♥";
      s.style.left = `${Math.random() * 100}%`;
      s.style.fontSize = `${10 + Math.random() * 22}px`;
      s.style.opacity = (0.12 + Math.random() * 0.3).toFixed(2);
      s.style.animationDuration = `${12 + Math.random() * 14}s`;
      s.style.animationDelay = `${-Math.random() * 26}s`;
      s.style.setProperty("--deriva", `${Math.random() * 80 - 40}px`);
      s.style.setProperty("--y", `${Math.random() * 100}%`);
      caixa.appendChild(s);
    }
  }

  // Noite estrelada: só aparece no modo escuro (o CSS cuida disso)
  function ceuEstrelado() {
    if (C.estrelas === false) return;
    document.documentElement.classList.add("com-estrelas");
    const caixa = document.createElement("div");
    caixa.className = "estrelas";
    caixa.setAttribute("aria-hidden", "true");
    const qtd = innerWidth < 500 ? 45 : 90;
    for (let i = 0; i < qtd; i++) {
      const s = document.createElement("span");
      const tam = (1 + Math.random() * 2.2).toFixed(1);
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${tam}px;height:${tam}px;` +
        `animation-duration:${(2 + Math.random() * 4).toFixed(1)}s;animation-delay:${(-Math.random() * 6).toFixed(1)}s`;
      caixa.appendChild(s);
    }
    for (let i = 0; i < 7; i++) {
      const s = document.createElement("i");
      s.textContent = "✦";
      s.style.cssText = `left:${Math.random() * 96}%;top:${Math.random() * 96}%;font-size:${10 + Math.random() * 8}px;` +
        `animation-duration:${(2.5 + Math.random() * 3).toFixed(1)}s;animation-delay:${(-Math.random() * 5).toFixed(1)}s`;
      caixa.appendChild(s);
    }
    document.body.prepend(caixa);
    if (reduzMovimento) return;

    // estrela cadente de vez em quando
    const cadente = () => {
      if (temaAtual() === "escuro" && !document.hidden) {
        const c = document.createElement("span");
        c.className = "cadente";
        c.style.left = `${innerWidth * (0.35 + Math.random() * 0.65)}px`;
        c.style.top = `${innerHeight * Math.random() * 0.4}px`;
        caixa.appendChild(c);
        c.animate(
          [
            { transform: "rotate(-35deg) translateX(0)", opacity: 0 },
            { opacity: 1, offset: 0.15 },
            { transform: "rotate(-35deg) translateX(-440px)", opacity: 0 },
          ],
          { duration: 1100, easing: "ease-out" }
        ).onfinish = () => c.remove();
      }
      setTimeout(cadente, 4000 + Math.random() * 6000);
    };
    setTimeout(cadente, 2500);
  }

  function estouroCoracoes(origem, qtd = 24) {
    if (reduzMovimento) return;
    const r = origem.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + Math.min(r.height / 2, 120);
    const simbolos = ["❤️", "💖", "💕", "💗", "✨"];
    for (let i = 0; i < qtd; i++) {
      const s = document.createElement("span");
      s.className = "estouro";
      s.textContent = simbolos[i % simbolos.length];
      s.style.left = `${cx}px`;
      s.style.top = `${cy}px`;
      s.style.fontSize = `${14 + Math.random() * 18}px`;
      document.body.appendChild(s);
      const ang = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 180;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist - 60;
      s.animate(
        [
          { transform: "translate(-50%,-50%) scale(.4)", opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)`, opacity: 1, offset: 0.7 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 70}px)) scale(.9)`, opacity: 0 },
        ],
        { duration: 1100 + Math.random() * 500, easing: "cubic-bezier(.15,.7,.3,1)" }
      ).onfinish = () => s.remove();
    }
  }

  function chuvaDeCoracoes(qtd = 45) {
    if (reduzMovimento) return;
    const simbolos = ["❤️", "🌸", "💕", "💖", "✨", "🌷"];
    for (let i = 0; i < qtd; i++) {
      const s = document.createElement("span");
      s.className = "chuva";
      s.textContent = simbolos[i % simbolos.length];
      s.style.left = `${Math.random() * 100}vw`;
      s.style.top = "-40px";
      s.style.fontSize = `${14 + Math.random() * 16}px`;
      document.body.appendChild(s);
      const deriva = Math.random() * 120 - 60;
      const giro = Math.random() * 360 - 180;
      s.animate(
        [
          { transform: "translate(0, 0) rotate(0deg)", opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: `translate(${deriva}px, 112vh) rotate(${giro}deg)`, opacity: 0.9 },
        ],
        { duration: 3200 + Math.random() * 2600, delay: Math.random() * 2200, easing: "linear", fill: "backwards" }
      ).onfinish = () => s.remove();
    }
  }

  // ---------------------------------------------------------------
  //  Cores e tema claro / escuro
  // ---------------------------------------------------------------
  // As cores do config.js viram variáveis de CSS. As do modo escuro
  // só valem quando o <html> está com data-tema="escuro".
  function aplicarCores() {
    const c = C.cores || {};
    const e = C.tema?.escuro || {};
    const bloco = (seletor, vars) => {
      const linhas = Object.entries(vars).filter(([, v]) => v).map(([k, v]) => `${k}: ${v};`);
      return linhas.length ? `${seletor} { ${linhas.join(" ")} }\n` : "";
    };
    const css =
      bloco(":root", { "--rosa": c.principal, "--rosa-clara": c.clara, "--fundo": c.fundo, "--texto": c.texto }) +
      bloco(':root[data-tema="escuro"]', { "--fundo": e.fundo, "--card": e.card, "--texto": e.texto });
    if (!css) return;
    const estilo = document.createElement("style");
    estilo.textContent = css;
    document.head.appendChild(estilo);
  }

  const CHAVE_TEMA = "convite-tema";
  const sistemaEscuro = matchMedia("(prefers-color-scheme: dark)");

  const temaSalvo = () => {
    try {
      const t = localStorage.getItem(CHAVE_TEMA);
      return t === "claro" || t === "escuro" ? t : null;
    } catch {
      return null;
    }
  };

  function temaAtual() {
    return document.documentElement.dataset.tema === "escuro" ? "escuro" : "claro";
  }

  function aplicarTema(tema) {
    document.documentElement.dataset.tema = tema;
    const botao = $("#tema");
    if (botao) {
      const rotulo = tema === "escuro" ? "Mudar para o modo claro" : "Mudar para o modo escuro";
      botao.setAttribute("aria-label", rotulo);
      botao.title = rotulo;
    }
    // cor da barra do navegador no celular acompanha o fundo
    const fundo = getComputedStyle(document.documentElement).getPropertyValue("--fundo").trim();
    $('meta[name="theme-color"]')?.setAttribute("content", fundo || "#fff5f8");
  }

  // troca o tema com um círculo que se espalha a partir do botão
  function trocarTema(botao) {
    const novo = temaAtual() === "escuro" ? "claro" : "escuro";
    try {
      localStorage.setItem(CHAVE_TEMA, novo);
    } catch {}
    Som.tocar("clique");
    if (reduzMovimento || !document.startViewTransition) return aplicarTema(novo);

    const r = botao.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transicao = document.startViewTransition(() => aplicarTema(novo));
    transicao.ready
      .then(() =>
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }
        )
      )
      .catch(() => {});
  }

  function prepararTema() {
    const cfg = C.tema || {};
    const salvo = temaSalvo();
    const padrao = cfg.padrao === "claro" || cfg.padrao === "escuro" ? cfg.padrao : null;
    aplicarTema(salvo || padrao || (sistemaEscuro.matches ? "escuro" : "claro"));

    // no "auto", se o celular mudar de tema com a página aberta, acompanha
    if (!salvo && !padrao) {
      sistemaEscuro.addEventListener?.("change", (ev) => {
        if (!temaSalvo()) aplicarTema(ev.matches ? "escuro" : "claro");
      });
    }

    const botao = $("#tema");
    if (botao && cfg.botao !== false) {
      botao.hidden = false;
      botao.addEventListener("click", () => trocarTema(botao));
    }
  }

  // botão 🔊/🔇
  function prepararSom() {
    Som.configurar({ ativo: C.som?.ativo !== false, vibrar: C.som?.vibrar !== false });
    const botao = $("#som");
    if (!botao || C.som?.ativo === false || !window.Som) return;
    const atualizar = () => {
      document.documentElement.dataset.som = Som.ligado() ? "on" : "off";
      const rotulo = Som.ligado() ? "Desligar os sons" : "Ligar os sons";
      botao.setAttribute("aria-label", rotulo);
      botao.title = rotulo;
    };
    botao.hidden = false;
    atualizar();
    botao.addEventListener("click", () => {
      Som.alternar();
      atualizar();
      Som.tocar("clique");
    });
  }

  function mostrarCredito() {
    const cr = C.credito;
    const el = $("#credito");
    if (!el || !cr?.texto) return;
    const texto = esc(preencher(cr.texto));
    const insta = linkInstagram();
    const arroba = String(C.instagram?.usuario || "").replace(/^@/, "").trim();
    el.innerHTML =
      (cr.link ? `<a href="${esc(cr.link)}" target="_blank" rel="noopener">${texto}</a>` : texto) +
      (insta ? `<span class="sep" aria-hidden="true">·</span><a href="${esc(insta)}" target="_blank" rel="noopener">📸 @${esc(arroba)}</a>` : "") +
      (cr.direitos ? `<small class="direitos">${esc(cr.direitos)}</small>` : "");
    el.hidden = false;
  }

  // ---------------------------------------------------------------
  //  Início
  // ---------------------------------------------------------------
  if (C.tituloAba) document.title = C.tituloAba;
  aplicarCores();
  prepararTema();
  prepararSom();
  mostrarCredito();
  coracoesDeFundo();
  ceuEstrelado();

  // já respondeu antes? mostra a contagem em vez de perguntar de novo
  const salvo = lerPlano();
  if (salvo) {
    for (const chave of Object.keys(ESTADO_VAZIO)) if (chave in salvo) estado[chave] = salvo[chave];
    irPara(indiceDe("volta"));
  } else {
    irPara(0);
  }
})();
