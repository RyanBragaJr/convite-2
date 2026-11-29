// =====================================================================
//  Sons e vibração
//  Os sons são gerados na hora pelo navegador (Web Audio), então não
//  tem arquivo de música nem direito autoral. O botão 🔊 desliga tudo.
// =====================================================================
window.Som = (() => {
  "use strict";

  let ctx = null;
  let ativo = true; // config.som.ativo
  let podeVibrar = true; // config.som.vibrar
  let ligado = true; // botão de mudo
  try {
    ligado = localStorage.getItem("convite-som") !== "off";
  } catch {}

  function contexto() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
      } catch {
        return null;
      }
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  // uma notinha: frequência, começo (s), duração (s)
  function nota(freq, inicio, dur, { tipo = "sine", volume = 0.16, ate = 0 } = {}) {
    const c = contexto();
    if (!c) return;
    const t0 = c.currentTime + inicio;
    const osc = c.createOscillator();
    const ganho = c.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, t0);
    if (ate) osc.frequency.exponentialRampToValueAtTime(ate, t0 + dur);
    ganho.gain.setValueAtTime(0.0001, t0);
    ganho.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(ganho).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // chiado filtrado: barulhinho de papel do envelope
  function papel(dur = 0.35, volume = 0.18) {
    const c = contexto();
    if (!c) return;
    const n = Math.floor(c.sampleRate * dur);
    const buffer = c.createBuffer(1, n, c.sampleRate);
    const dados = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) dados[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const fonte = c.createBufferSource();
    fonte.buffer = buffer;
    const filtro = c.createBiquadFilter();
    filtro.type = "bandpass";
    filtro.Q.value = 1.2;
    filtro.frequency.setValueAtTime(600, c.currentTime);
    filtro.frequency.exponentialRampToValueAtTime(3200, c.currentTime + dur);
    const ganho = c.createGain();
    ganho.gain.value = volume;
    fonte.connect(filtro).connect(ganho).connect(c.destination);
    fonte.start();
  }

  const sons = {
    clique: () => nota(660, 0, 0.07, { tipo: "triangle", volume: 0.07 }),
    tique: () => nota(1320, 0, 0.05, { tipo: "triangle", volume: 0.05 }),
    plim: () => {
      nota(988, 0, 0.2);
      nota(1319, 0.1, 0.4);
    },
    fiu: () => nota(1500, 0, 0.25, { volume: 0.08, ate: 350 }),
    erro: () => {
      nota(220, 0, 0.12, { tipo: "square", volume: 0.035 });
      nota(175, 0.14, 0.2, { tipo: "square", volume: 0.035 });
    },
    triste: () => {
      nota(523, 0, 0.25, { tipo: "triangle", volume: 0.08 });
      nota(440, 0.22, 0.25, { tipo: "triangle", volume: 0.08 });
      nota(349, 0.44, 0.45, { tipo: "triangle", volume: 0.08 });
    },
    papel: () => papel(),
    tada: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.09, 0.5, { tipo: "triangle", volume: 0.1 })),
  };

  return {
    configurar(opcoes = {}) {
      ativo = opcoes.ativo !== false;
      podeVibrar = opcoes.vibrar !== false;
    },
    // chamado em todo toque: o celular só libera som depois de um toque
    preparar() {
      if (ativo && ligado) contexto();
    },
    tocar(nome) {
      if (!ativo || !ligado) return;
      try {
        sons[nome]?.();
      } catch {}
    },
    vibrar(padrao) {
      if (!ativo || !ligado || !podeVibrar || !navigator.vibrate) return;
      // o navegador só deixa vibrar depois que a pessoa tocou na página
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      try {
        navigator.vibrate(padrao);
      } catch {}
    },
    ligado: () => ativo && ligado,
    alternar() {
      ligado = !ligado;
      try {
        localStorage.setItem("convite-som", ligado ? "on" : "off");
      } catch {}
      if (ligado) contexto();
    },
  };
})();
