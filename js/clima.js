// =====================================================================
//  Previsão do tempo (Open-Meteo: grátis e sem cadastro)
//  Só existe previsão pra até uns 15 dias pra frente.
// =====================================================================
window.Clima = (() => {
  "use strict";

  const cache = new Map();

  // códigos de tempo da OMM -> emoji + descrição
  const CODIGOS = [
    [[0], "☀️", "Céu limpo"],
    [[1], "🌤️", "Quase sem nuvens"],
    [[2], "⛅", "Parcialmente nublado"],
    [[3], "☁️", "Nublado"],
    [[45, 48], "🌫️", "Neblina"],
    [[51, 53, 55, 56, 57], "🌦️", "Garoa"],
    [[61, 63, 65, 66, 67], "🌧️", "Chuva"],
    [[71, 73, 75, 77, 85, 86], "❄️", "Neve"],
    [[80, 81, 82], "🌦️", "Pancadas de chuva"],
    [[95, 96, 99], "⛈️", "Tempestade"],
  ];

  const descrever = (codigo) => {
    const achado = CODIGOS.find(([lista]) => lista.includes(codigo));
    return achado ? { emoji: achado[1], descricao: achado[2] } : { emoji: "🌡️", descricao: "Previsão" };
  };

  const diasAte = (iso) => {
    const [a, m, d] = iso.split("-").map(Number);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    return Math.round((new Date(a, m - 1, d) - hoje) / 864e5);
  };

  // devolve { emoji, descricao, max, min, chuva } | { longe: true } | null
  function buscar(iso, cfg) {
    if (!iso || !cfg) return Promise.resolve(null);
    const dias = diasAte(iso);
    if (dias < 0) return Promise.resolve(null);
    if (dias > 15) return Promise.resolve({ longe: true });
    if (cache.has(iso)) return cache.get(iso);

    const url =
      "https://api.open-meteo.com/v1/forecast" +
      `?latitude=${cfg.latitude}&longitude=${cfg.longitude}` +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
      `&timezone=auto&start_date=${iso}&end_date=${iso}`;

    const promessa = fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then((j) => {
        const d = j.daily;
        return {
          ...descrever(d.weather_code[0]),
          max: Math.round(d.temperature_2m_max[0]),
          min: Math.round(d.temperature_2m_min[0]),
          chuva: d.precipitation_probability_max?.[0] ?? null,
        };
      })
      .catch(() => {
        cache.delete(iso); // tenta de novo na próxima
        return null;
      });
    cache.set(iso, promessa);
    return promessa;
  }

  return { buscar };
})();
