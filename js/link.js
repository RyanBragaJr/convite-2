// =====================================================================
//  "Crie o seu convite": guarda as escolhas da pessoa no próprio link
//  (depois do #, então nada vai pra servidor nenhum).
//
//  Só textos, listas e cores conhecidos são aceitos. O crédito
//  "feito com 💖 por Braguinha" nunca muda, e os avisos pro celular
//  do Braguinha ficam desligados em convites dos outros.
// =====================================================================
window.ConviteLink = (() => {
  "use strict";

  const paraBase64 = (texto) => {
    let bin = "";
    new TextEncoder().encode(texto).forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const deBase64 = (b64) => {
    const bin = atob(b64.replace(/-/g, "+").replace(/_/g, "/"));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  };

  const texto = (v, max) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);
  const lista = (v, max, tam) => (Array.isArray(v) ? v.map((x) => texto(x, tam)).filter(Boolean).slice(0, max) : []);
  const opcoes = (v) =>
    Array.isArray(v)
      ? v
          .map((o) => ({ emoji: texto(o?.emoji, 12) || "✨", nome: texto(o?.nome, 30) }))
          .filter((o) => o.nome)
          .slice(0, 12)
      : [];
  const cor = (v) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined);

  const codificar = (dados) => paraBase64(JSON.stringify(dados));

  // Lê o #c=... e aplica no CONFIG. Devolve um id curto do convite (ou "").
  function aplicar(C) {
    const m = location.hash.match(/[#&]c=([\w-]+)/);
    if (!m) return "";
    let d;
    try {
      d = JSON.parse(deBase64(m[1]));
    } catch {
      return "";
    }
    if (!d || typeof d !== "object") return "";

    C.seuNome = texto(d.seuNome, 40) || "";
    if (texto(d.titulo, 80)) C.pergunta.titulo = texto(d.titulo, 80);
    if (texto(d.texto, 160)) C.pergunta.texto = texto(d.texto, 160);
    const frases = lista(d.frasesNao, 10, 40);
    if (frases.length) C.pergunta.frasesNao = frases;
    const programas = opcoes(d.programas);
    if (programas.length) C.programa.opcoes = programas;
    const comidas = opcoes(d.comidas);
    if (comidas.length) C.comida.opcoes = comidas;
    C.whatsapp = typeof d.whatsapp === "string" ? d.whatsapp.replace(/\D/g, "").slice(0, 15) : "";
    if (cor(d.cor)) C.cores.principal = cor(d.cor);
    if (["auto", "claro", "escuro"].includes(d.tema)) C.tema.padrao = d.tema;
    if (typeof d.coragem === "boolean") C.coragem.ativa = d.coragem;
    if (typeof d.contrato === "boolean") C.contrato.ativa = d.contrato;
    if (C.aviso) C.aviso.ativo = false;

    // id simples pra separar o plano salvo de cada convite
    let h = 7;
    for (const ch of m[1]) h = (h * 31 + ch.charCodeAt(0)) | 0;
    return (h >>> 0).toString(36);
  }

  return { codificar, aplicar };
})();
