/* =========================================================
   P1 · Dasar Kelistrikan — deck scripts
   1. cord(): the extension cord (front / back view), drawn once
      as SVG and reused on slides 3, 4, 10, 12.
   2. #fast-charging: sliders for the fast charger's V and I.
   3. #energi-joule: E = P × t calculator (P and t sliders).
   ========================================================= */
(function () {
  const fmt = (v, d = 0) => v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmtAuto = (v) => fmt(v, Number.isInteger(v) ? 0 : (Number.isInteger(v * 10) ? 1 : 2));

  /* ---------- 1. extension cord ----------
     SVG coordinates are slide pixels; the strip's top edge sits at y = 140
     inside the SVG, so the mount's CSS top = strip top − 140.            */
  function cord(opts) {
    const plug = opts.includes('plug');
    const cable = opts.includes('red') ? '#A31F34' : '#444';
    const T = 140, cy = T + 134;
    const H = plug ? 820 : 430;
    const socket = (cx) => `
      <circle cx="${cx}" cy="${cy}" r="75" fill="#E3E3E3" stroke="#444" stroke-width="3"/>
      <rect x="${cx - 13}" y="${cy - 75}" width="26" height="12" fill="#A8A8A8"/>
      <rect x="${cx - 13}" y="${cy + 63}" width="26" height="12" fill="#A8A8A8"/>
      <circle cx="${cx - 24}" cy="${cy}" r="13" fill="#444"/><circle cx="${cx + 24}" cy="${cy}" r="13" fill="#444"/>`;
    const screw = (cx) => `<circle cx="${cx}" cy="${cy}" r="22" fill="#C8C8C8" stroke="#444" stroke-width="3"/><path d="M${cx - 11} ${cy} H${cx + 11}" stroke="#444" stroke-width="3"/>`;
    return `<svg viewBox="0 0 1920 ${H}" width="1920" height="${H}" aria-label="Stop kontak: tampak depan dan tampak belakang, label MAX 2A – 250V~">
      <text class="lbl" x="172" y="${T - 52}">Tampak depan</text>
      <text class="lbl" x="1052" y="${T - 52}">Tampak belakang</text>
      <path d="M73 ${cy} H155" stroke="#444" stroke-width="11"/>
      <rect x="153" y="${T}" width="720" height="268" rx="42" fill="#F4F4F4" stroke="#444" stroke-width="4"/>
      ${socket(281)}${socket(462)}${socket(644)}
      <rect x="735" y="${T + 80}" width="86" height="108" rx="10" fill="#A31F34" stroke="#444" stroke-width="2.5"/>
      <path d="M905 ${cy} H972" stroke="#A0A0A0" stroke-width="4"/><path d="M966 ${cy - 13} L1001 ${cy} L966 ${cy + 13} Z" fill="#A0A0A0"/>
      <path d="M1778 ${cy} H1847" stroke="#444" stroke-width="11"/>
      <rect x="1060" y="${T}" width="720" height="268" rx="42" fill="#E5E5E5" stroke="#444" stroke-width="4"/>
      <rect x="1219" y="${T + 37}" width="402" height="193" fill="#fff" stroke="#A31F34" stroke-width="4"/>
      <text class="max" x="1420" y="${cy + 15}" text-anchor="middle">MAX 2A – 250V~</text>
      ${screw(1140)}${screw(1700)}
      ${plug ? `
        <path d="M281 ${T + 190} V${T + 612} H402" fill="none" stroke="${cable}" stroke-width="8"/>
        <rect x="222" y="${T + 76}" width="118" height="118" rx="12" fill="#444"/>
        <use href="#i-iron" x="404" y="${T + 478}" width="318" height="191" fill="none" stroke="#444" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
    </svg>`;
  }
  document.querySelectorAll('[data-cord]').forEach((el) => { el.innerHTML = cord(el.dataset.cord); });

  /* ---------- 2. fast-charging: V and I of the fast charger ---------- */
  (function () {
    const slide = document.getElementById('fast-charging');
    if (!slide) return;
    const PX_PER_W = 506 / 60, BASE = 906;
    const $ = (id) => document.getElementById(id);
    let V = 20, I = 3;
    function upd() {
      const P = V * I;
      $('fc-f').textContent = `P = ${fmtAuto(I)} A × ${fmtAuto(V)} V`;
      $('fc-p').textContent = `${fmtAuto(P)} W`;
      $('fc-bv').textContent = `${fmtAuto(P)} W`;
      const h = P * PX_PER_W;
      $('fc-bar').style.height = h + 'px';
      $('fc-bar').style.top = (BASE - h) + 'px';
      $('fc-bv').style.top = (BASE - h - 82) + 'px';
      $('fc-ratio').textContent = fmtAuto(Math.round(P / 10 * 10) / 10);
    }
    const sV = Viz.slider({ label: 'Tegangan', min: 5, max: 20, step: 1, value: V, format: (v) => `${v}<small>V</small>`, onInput: (v) => { V = v; upd(); } });
    const sI = Viz.slider({ label: 'Arus', min: 1, max: 3, step: 0.25, value: I, format: (v) => `${fmtAuto(v)}<small>A</small>`, onInput: (v) => { I = v; upd(); } });
    $('fc-ctl').append(sV.el, sI.el);
    upd();
    Deck.register('fast-charging', { leave() { sV.set(20); sI.set(3); } });
  })();

  /* ---------- 3. E = P × t calculator ---------- */
  (function () {
    const slide = document.getElementById('energi-joule');
    if (!slide) return;
    const $ = (id) => document.getElementById(id);
    let P = 600, t = 3;
    function upd() {
      $('ej-p').textContent = `${fmt(P)} W`;
      $('ej-t').textContent = `${fmt(t)} detik`;
      $('ej-e').textContent = `${fmt(P * t)} J`;
      $('ej-n1').textContent = fmt(P);
      $('ej-n2').textContent = fmt(P);
    }
    const sP = Viz.slider({ label: 'Daya (P)', min: 10, max: 2000, step: 10, value: P, format: (v) => `${fmt(v)}<small>W</small>`, onInput: (v) => { P = v; upd(); } });
    const sT = Viz.slider({ label: 'Waktu (t)', min: 1, max: 60, step: 1, value: t, format: (v) => `${v}<small>detik</small>`, onInput: (v) => { t = v; upd(); } });
    $('ej-ctl').append(sP.el, sT.el);
    upd();
    Deck.register('energi-joule', { leave() { sP.set(600); sT.set(3); } });
  })();
})();
