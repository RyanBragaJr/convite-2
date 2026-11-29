// =====================================================================
//  Ingresso do encontro: desenha uma imagem (1080x1600) estilo
//  ingresso de cinema, com picote, assinatura e código de barras.
// =====================================================================
window.Ingresso = (() => {
  "use strict";

  const L = 1080;
  const A = 1600;
  const TITULO = '"Fraunces", Georgia, serif';
  const TEXTO = '"Nunito", system-ui, sans-serif';

  function retangulo(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  const espacar = (ctx, v) => {
    if ("letterSpacing" in ctx) ctx.letterSpacing = v;
  };

  // quebra o texto em até N linhas (a última ganha "…" se sobrar)
  function quebrar(ctx, texto, largura, maxLinhas) {
    const linhas = [];
    let linha = "";
    for (const p of String(texto).split(/\s+/)) {
      const teste = linha ? `${linha} ${p}` : p;
      if (ctx.measureText(teste).width > largura && linha) {
        linhas.push(linha);
        linha = p;
      } else linha = teste;
    }
    if (linha) linhas.push(linha);
    if (linhas.length > maxLinhas) {
      let ultima = linhas.slice(maxLinhas - 1).join(" ");
      while (ultima && ctx.measureText(`${ultima}…`).width > largura) ultima = ultima.slice(0, -1);
      linhas.length = maxLinhas - 1;
      linhas.push(`${ultima.trim()}…`);
    }
    return linhas;
  }

  async function carregarFontes() {
    if (!document.fonts?.load) return;
    const fontes = Promise.all([
      document.fonts.load(`700 88px ${TITULO}`),
      document.fonts.load(`800 40px ${TEXTO}`),
      document.fonts.load(`700 40px ${TEXTO}`),
    ]);
    await Promise.race([fontes, new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
  }

  const carregarImagem = (src) =>
    new Promise((ok) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => ok(null);
      img.src = src;
    });

  // pinta a assinatura com a cor do texto do ingresso
  function tingir(img, cor) {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const x = c.getContext("2d");
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = "source-in";
    x.fillStyle = cor;
    x.fillRect(0, 0, c.width, c.height);
    return c;
  }

  // acha onde a assinatura realmente está (tira a borda vazia)
  function aparar(c) {
    const { width: w, height: h } = c;
    const px = c.getContext("2d").getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (px[(y * w + x) * 4 + 3] > 20) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  // d: { cores: {rosa, clara, fundo, papel, texto}, etiqueta, titulo,
  //      itens: [{rotulo, valor}], assinatura, rotuloAssinatura, numero, credito }
  async function desenhar(d) {
    await carregarFontes();
    const cv = document.createElement("canvas");
    cv.width = L;
    cv.height = A;
    const ctx = cv.getContext("2d");
    const c = d.cores;

    // fundo + coraçõezinhos
    const fundo = ctx.createLinearGradient(0, 0, L, A);
    fundo.addColorStop(0, c.clara);
    fundo.addColorStop(1, c.fundo);
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, L, A);
    ctx.fillStyle = c.rosa;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.globalAlpha = 0.2;
    for (const [x, y, s] of [[60, 50, 46], [1020, 60, 34], [40, 820, 30], [1045, 720, 50], [990, 1550, 40], [90, 1560, 34], [540, 38, 26]]) {
      ctx.font = `${s}px ${TEXTO}`;
      ctx.fillText("♥", x, y);
    }
    ctx.globalAlpha = 1;
    ctx.textBaseline = "alphabetic";

    // corpo do ingresso
    const x = 90, y = 90, w = L - 180, h = 1400, r = 44;
    const corte = y + 1060;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.22)";
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 24;
    retangulo(ctx, x, y, w, h, r);
    ctx.fillStyle = c.papel;
    ctx.fill();
    ctx.restore();

    // faixa colorida no topo
    ctx.save();
    retangulo(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.fillStyle = c.rosa;
    ctx.fillRect(x, y, w, 150);
    ctx.restore();

    // meias-luas do picote + linha tracejada
    ctx.fillStyle = fundo;
    for (const cx of [x, x + w]) {
      ctx.beginPath();
      ctx.arc(cx, corte, 40, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.setLineDash([18, 16]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = c.texto;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.moveTo(x + 60, corte);
    ctx.lineTo(x + w - 60, corte);
    ctx.stroke();
    ctx.restore();

    // etiqueta e título
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.font = `800 40px ${TEXTO}`;
    espacar(ctx, "10px");
    ctx.fillText(d.etiqueta, L / 2, y + 90);
    espacar(ctx, "0px");
    ctx.fillStyle = c.rosa;
    ctx.font = `700 88px ${TITULO}`;
    ctx.fillText(d.titulo, L / 2, y + 268, w - 100);

    // dia, horário, programa, comida (a letra diminui se não couber)
    const esq = x + 90;
    const larg = w - 180;
    const topo = y + 380;
    const espaco = corte - 40 - topo + 56;
    const alturaBloco = (tam, n) => 20 + tam * (1 + 1.2 * (n - 1)) + 86;
    let tam = 50;
    let blocos = [];
    for (; tam >= 34; tam -= 4) {
      ctx.font = `700 ${tam}px ${TEXTO}`;
      blocos = d.itens.map((it) => ({ ...it, linhas: quebrar(ctx, it.valor, larg, 2) }));
      if (blocos.reduce((s, b) => s + alturaBloco(tam, b.linhas.length), 0) <= espaco) break;
    }
    tam = Math.max(tam, 34);
    ctx.textAlign = "left";
    let yy = topo;
    for (const b of blocos) {
      ctx.fillStyle = c.rosa;
      ctx.font = `800 28px ${TEXTO}`;
      espacar(ctx, "5px");
      ctx.fillText(String(b.rotulo || "").toUpperCase(), esq, yy);
      espacar(ctx, "0px");
      ctx.fillStyle = c.texto;
      ctx.font = `700 ${tam}px ${TEXTO}`;
      b.linhas.forEach((l, i) => ctx.fillText(l, esq, yy + 20 + tam * (1 + 1.2 * i)));
      yy += alturaBloco(tam, b.linhas.length);
    }

    // canhoto: assinatura
    const sy = corte + 80;
    ctx.fillStyle = c.rosa;
    ctx.font = `800 26px ${TEXTO}`;
    espacar(ctx, "5px");
    ctx.fillText(d.rotuloAssinatura || "ASSINATURA", esq, sy);
    espacar(ctx, "0px");
    const caixa = { x: esq, y: sy + 18, w: 430, h: 160 };
    if (d.assinatura) {
      const img = await carregarImagem(d.assinatura);
      if (img) {
        const tinta = tingir(img, c.texto);
        const a = aparar(tinta);
        if (a) {
          const k = Math.min(caixa.w / a.w, caixa.h / a.h, 1.6);
          ctx.drawImage(tinta, a.x, a.y, a.w, a.h, caixa.x, caixa.y + (caixa.h - a.h * k) / 2, a.w * k, a.h * k);
        }
      }
    }
    ctx.save();
    ctx.strokeStyle = c.texto;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(caixa.x, caixa.y + caixa.h + 8);
    ctx.lineTo(caixa.x + caixa.w, caixa.y + caixa.h + 8);
    ctx.stroke();
    ctx.restore();

    // canhoto: código de barras de mentirinha + número
    const bw = 240;
    const bx = x + w - 90 - bw;
    const by = sy - 26;
    const bh = 170;
    let semente = [...String(d.numero)].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const sorteio = () => ((semente = (semente * 1103515245 + 12345) >>> 0) % 1000) / 1000;
    ctx.fillStyle = c.texto;
    for (let bx2 = bx; bx2 < bx + bw; ) {
      const lw = 3 + Math.floor(sorteio() * 4) * 3;
      ctx.fillRect(bx2, by, Math.min(lw, bx + bw - bx2), bh);
      bx2 += lw + 4 + Math.floor(sorteio() * 3) * 3;
    }
    ctx.textAlign = "center";
    ctx.font = `800 28px ${TEXTO}`;
    espacar(ctx, "6px");
    ctx.fillText(`Nº ${d.numero}`, bx + bw / 2, by + bh + 46);
    espacar(ctx, "0px");

    // crédito embaixo
    if (d.credito) {
      ctx.fillStyle = c.texto;
      ctx.globalAlpha = 0.65;
      ctx.font = `700 30px ${TEXTO}`;
      ctx.fillText(d.credito, L / 2, A - 42);
      ctx.globalAlpha = 1;
    }
    return cv;
  }

  return { desenhar };
})();
