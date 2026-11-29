// =====================================================================
//  "Crie o seu convite": monta um link com as escolhas da pessoa.
//  Tudo vai depois do # do link, então não passa por servidor nenhum.
// =====================================================================
(() => {
  "use strict";

  const C = window.CONFIG;
  const $ = (sel) => document.querySelector(sel);

  // "🎬 Cinema" -> { emoji: "🎬", nome: "Cinema" } (sem emoji vira ✨)
  const EMOJI = /^(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*)\s*(.*)$/u;
  const linhas = (texto) => texto.split("\n").map((l) => l.trim()).filter(Boolean);
  const lerOpcoes = (texto) =>
    linhas(texto).map((l) => {
      const m = l.match(EMOJI);
      return m && m[2].trim() ? { emoji: m[1], nome: m[2].trim() } : { emoji: "✨", nome: l };
    });
  const escreverOpcoes = (lista) => lista.map((o) => `${o.emoji} ${o.nome}`).join("\n");
  const iguais = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  const f = {
    nome: $("#f-nome"),
    titulo: $("#f-titulo"),
    texto: $("#f-texto"),
    frases: $("#f-frases"),
    programas: $("#f-programas"),
    comidas: $("#f-comidas"),
    whats: $("#f-whats"),
    cor: $("#f-cor"),
    tema: $("#f-tema"),
    coragem: $("#f-coragem"),
    contrato: $("#f-contrato"),
  };

  // começa com o convite original como exemplo (menos o nome)
  const padrao = {
    titulo: C.pergunta.titulo,
    texto: C.pergunta.texto,
    frases: C.pergunta.frasesNao,
    programas: C.programa.opcoes.map(({ emoji, nome }) => ({ emoji, nome })),
    comidas: C.comida.opcoes.map(({ emoji, nome }) => ({ emoji, nome })),
    cor: C.cores.principal.toLowerCase(),
    tema: C.tema?.padrao || "auto",
    coragem: C.coragem?.ativa !== false,
    contrato: C.contrato?.ativa !== false,
  };
  f.titulo.value = padrao.titulo;
  f.texto.value = padrao.texto;
  f.frases.value = padrao.frases.join("\n");
  f.programas.value = escreverOpcoes(padrao.programas);
  f.comidas.value = escreverOpcoes(padrao.comidas);
  f.cor.value = padrao.cor;
  f.tema.value = padrao.tema;
  f.coragem.checked = padrao.coragem;
  f.contrato.checked = padrao.contrato;

  // a cor escolhida já pinta esta página
  f.cor.addEventListener("input", () => document.documentElement.style.setProperty("--rosa", f.cor.value));

  // só vai pro link o que for diferente do original (link mais curto)
  function montarDados() {
    const d = { seuNome: f.nome.value.trim() };
    const titulo = f.titulo.value.trim();
    const texto = f.texto.value.trim();
    const frases = linhas(f.frases.value);
    const programas = lerOpcoes(f.programas.value);
    const comidas = lerOpcoes(f.comidas.value);
    const whats = f.whats.value.replace(/\D/g, "");
    if (titulo && titulo !== padrao.titulo) d.titulo = titulo;
    if (texto && texto !== padrao.texto) d.texto = texto;
    if (frases.length && !iguais(frases, padrao.frases)) d.frasesNao = frases;
    if (programas.length && !iguais(programas, padrao.programas)) d.programas = programas;
    if (comidas.length && !iguais(comidas, padrao.comidas)) d.comidas = comidas;
    if (whats) d.whatsapp = whats;
    if (f.cor.value.toLowerCase() !== padrao.cor) d.cor = f.cor.value;
    if (f.tema.value !== padrao.tema) d.tema = f.tema.value;
    if (f.coragem.checked !== padrao.coragem) d.coragem = f.coragem.checked;
    if (f.contrato.checked !== padrao.contrato) d.contrato = f.contrato.checked;
    return d;
  }

  function mostrarAviso(texto) {
    const aviso = $("#aviso");
    aviso.textContent = texto;
    aviso.classList.add("visivel");
    clearTimeout(mostrarAviso.t);
    mostrarAviso.t = setTimeout(() => aviso.classList.remove("visivel"), 2600);
  }

  $("#formulario").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!f.nome.value.trim()) {
      f.nome.focus();
      mostrarAviso("Coloca o seu nome primeiro 😉");
      return;
    }
    const link = new URL("./", location.href);
    link.hash = `c=${ConviteLink.codificar(montarDados())}`;
    $("#link-gerado").value = link.href;
    $("#previa").href = link.href;
    $("#compartilhar-link").hidden = !navigator.share;
    const resultado = $("#resultado");
    resultado.hidden = false;
    resultado.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  $("#copiar-link").addEventListener("click", async () => {
    const campo = $("#link-gerado");
    try {
      await navigator.clipboard.writeText(campo.value);
    } catch {
      campo.select();
      document.execCommand("copy");
    }
    mostrarAviso("Link copiado! Agora é só mandar 💌");
  });

  $("#compartilhar-link").addEventListener("click", () => {
    navigator.share?.({ title: "Tenho uma pergunta pra você 💌", url: $("#link-gerado").value }).catch(() => {});
  });

  // ---- tema claro/escuro (versão simples) ----
  const botaoTema = $("#tema");
  const aplicarTema = (t) => {
    document.documentElement.dataset.tema = t;
    const rotulo = t === "escuro" ? "Mudar para o modo claro" : "Mudar para o modo escuro";
    botaoTema.setAttribute("aria-label", rotulo);
    botaoTema.title = rotulo;
  };
  aplicarTema(document.documentElement.dataset.tema === "escuro" ? "escuro" : "claro");
  botaoTema.hidden = false;
  botaoTema.addEventListener("click", () => {
    const novo = document.documentElement.dataset.tema === "escuro" ? "claro" : "escuro";
    try {
      localStorage.setItem("convite-tema", novo);
    } catch {}
    aplicarTema(novo);
  });

  // ---- corações de fundo ----
  const caixa = $(".coracoes");
  for (let i = 0; i < (innerWidth < 500 ? 10 : 18); i++) {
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
})();
