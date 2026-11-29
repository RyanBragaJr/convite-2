// =====================================================================
//  Salvar na agenda: link do Google Agenda e arquivo .ics
//  (o .ics abre no calendário do iPhone, Outlook, Samsung…)
// =====================================================================
window.Agenda = (() => {
  "use strict";

  const dois = (n) => String(n).padStart(2, "0");
  const dia = (d) => `${d.getFullYear()}${dois(d.getMonth() + 1)}${dois(d.getDate())}`;
  // hora "solta" (sem fuso): o calendário usa o fuso do próprio celular
  const local = (d) => `${dia(d)}T${dois(d.getHours())}${dois(d.getMinutes())}00`;
  const utc = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const escICS = (s) =>
    String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

  // ev: { inicio: Date, diaInteiro, duracaoHoras, titulo, detalhes, aviso, lembreteHoras }
  function intervalo(ev) {
    if (ev.diaInteiro) {
      const fim = new Date(ev.inicio);
      fim.setDate(fim.getDate() + 1);
      return { ini: dia(ev.inicio), fim: dia(fim) };
    }
    const fim = new Date(ev.inicio.getTime() + (ev.duracaoHoras || 3) * 36e5);
    return { ini: local(ev.inicio), fim: local(fim) };
  }

  function google(ev) {
    const { ini, fim } = intervalo(ev);
    const p = new URLSearchParams({ action: "TEMPLATE", text: ev.titulo, dates: `${ini}/${fim}`, details: ev.detalhes || "" });
    return `https://calendar.google.com/calendar/render?${p}`;
  }

  function ics(ev) {
    const { ini, fim } = intervalo(ev);
    const linhas = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Braguinha//Convite Romantico//PT-BR",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@convite-romantico`,
      `DTSTAMP:${utc(new Date())}`,
      ev.diaInteiro ? `DTSTART;VALUE=DATE:${ini}` : `DTSTART:${ini}`,
      ev.diaInteiro ? `DTEND;VALUE=DATE:${fim}` : `DTEND:${fim}`,
      `SUMMARY:${escICS(ev.titulo)}`,
      `DESCRIPTION:${escICS(ev.detalhes || "")}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escICS(ev.aviso || ev.titulo)}`,
      // dia inteiro: lembra às 9h do dia; com horário: X horas antes
      ev.diaInteiro ? "TRIGGER:PT9H" : `TRIGGER:-PT${ev.lembreteHoras || 2}H`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ];
    return new Blob([linhas.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  }

  return { google, ics };
})();
