/* Slide 7 · Grafik listrik 1 fasa.
   Oscilloscope-style sweep of the 220 V / 50 Hz mains (slowed down).
   Click the graph to pause. */
Deck.register('ac-dasar', {
  enter(el, c) {
    if (c.built) return; c.built = true;
    el.querySelector('.mount').innerHTML = `
      <div class="bar"></div>
      <div class="vhead"><h2>Listrik 1 fasa</h2><span class="tag">220 V · 50 Hz</span></div>
      <div class="plate" style="position:absolute; left:120px; right:120px; top:210px; bottom:110px;">
        <canvas class="full" data-click></canvas>
      </div>`;
    c.cv = el.querySelector('canvas');
    c.t = 0; c.playing = true;
    c.cv.addEventListener('click', (e) => { e.stopPropagation(); c.playing = !c.playing; });
  },
  frame(time, dt, el, c) {
    if (!c.built) return;
    const { g, w, h } = Deck.util.canvas(c.cv);
    const TAU = Math.PI * 2;
    if (c.playing) c.t += dt * 0.55;                  // cycles per real second (slowed)
    const CYC = 3;                                    // window = 3 cycles = 60 ms
    const X0 = 150, X1 = w - 60, Y0 = 70, Y1 = h - 90;
    const cy = (Y0 + Y1) / 2, amp = (Y1 - Y0) / 2 * 0.86;
    const X = (u) => X0 + u * (X1 - X0);
    const head = (c.t % CYC) / CYC;                   // sweep position 0..1
    const v = (u) => Math.sin(TAU * u * CYC);

    g.clearRect(0, 0, w, h);
    // grid
    g.lineWidth = 2;
    for (let i = 0; i <= 12; i++) {                   // every 5 ms
      g.strokeStyle = i % 4 === 0 ? '#E2E4E8' : '#F0F1F3';
      g.beginPath(); g.moveTo(X(i / 12), Y0 - 10); g.lineTo(X(i / 12), Y1 + 10); g.stroke();
    }
    g.strokeStyle = '#9CA3AF'; g.beginPath(); g.moveTo(X0, cy); g.lineTo(X1, cy); g.stroke();
    // peak + RMS guides
    g.setLineDash([14, 12]);
    g.strokeStyle = '#D1D5DB'; [1, -1].forEach((s) => { g.beginPath(); g.moveTo(X0, cy - s * amp); g.lineTo(X1, cy - s * amp); g.stroke(); });
    g.strokeStyle = 'rgba(163,31,52,.55)'; g.lineWidth = 3;
    const rms = amp * 220 / 311;
    g.beginPath(); g.moveTo(X0, cy - rms); g.lineTo(X1, cy - rms); g.stroke();
    g.setLineDash([]);

    // labels
    g.font = '600 26px Inter'; g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillStyle = '#6B7280';
    g.fillText('+311 V', X0 - 18, cy - amp); g.fillText('0', X0 - 18, cy); g.fillText('−311 V', X0 - 18, cy + amp);
    g.fillStyle = '#A31F34'; g.fillText('220 V', X0 - 18, cy - rms);
    g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#6B7280'; g.font = '500 24px Inter';
    for (let i = 0; i <= 6; i++) g.fillText((i * 10) + ' ms', X(i / 6), Y1 + 26);

    // trace: what has been written this sweep is solid, the previous sweep fades out ahead of the head
    const N = 900;
    const path = (u0, u1) => {
      g.beginPath();
      for (let i = 0; i <= N; i++) {
        const u = u0 + (u1 - u0) * i / N;
        const y = cy - v(u) * amp; i ? g.lineTo(X(u), y) : g.moveTo(X(u), y);
      }
    };
    // filled lobes: + above (red tint), − below (blue tint)
    g.save();
    g.beginPath(); g.rect(X0, Y0 - 20, X(head) - X0, Y1 - Y0 + 40); g.clip();
    path(0, 1); g.lineTo(X1, cy); g.lineTo(X0, cy); g.closePath();
    g.save(); g.beginPath(); g.rect(X0, 0, X1 - X0, cy); g.clip();
    g.fillStyle = 'rgba(215,38,61,.10)'; path(0, 1); g.lineTo(X1, cy); g.lineTo(X0, cy); g.fill(); g.restore();
    g.save(); g.beginPath(); g.rect(X0, cy, X1 - X0, h); g.clip();
    g.fillStyle = 'rgba(31,111,209,.10)'; path(0, 1); g.lineTo(X1, cy); g.lineTo(X0, cy); g.fill(); g.restore();
    g.restore();

    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(215,38,61,.18)'; g.lineWidth = 6;
    path(Math.min(head + 0.04, 1), 1); g.stroke();
    g.strokeStyle = '#D7263D'; g.lineWidth = 7;
    path(0, head); g.stroke();

    // write head
    const hx = X(head), hy = cy - v(head) * amp;
    g.fillStyle = '#fff'; g.strokeStyle = '#D7263D'; g.lineWidth = 6;
    g.beginPath(); g.arc(hx, hy, 15, 0, TAU); g.fill(); g.stroke();
    const volts = Math.round(v(head) * 311);
    g.font = '700 30px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#1f2328';
    g.fillText(`${volts > 0 ? '+' : ''}${volts} V`, Math.min(hx + 28, X1 - 130), hy - 34 * Math.sign(v(head) || 1));

    // one-cycle bracket (second cycle)
    const b0 = X(1 / 3), b1 = X(2 / 3), by = Y0 - 34;
    g.strokeStyle = '#1f2328'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(b0, by + 12); g.lineTo(b0, by); g.lineTo(b1, by); g.lineTo(b1, by + 12); g.stroke();
    g.fillStyle = '#fff'; g.fillRect((b0 + b1) / 2 - 190, by - 20, 380, 40);
    g.fillStyle = '#1f2328'; g.font = '650 26px Inter'; g.textAlign = 'center';
    g.fillText('1 siklus = 20 ms = 1/50 detik', (b0 + b1) / 2, by);

  },
});
