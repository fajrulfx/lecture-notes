/* Slides 5–6 · Mesin CNC DTECH.
   5: two photos side by side, no text.
   6: same right photo; the "Voltase · fase" row is spotlighted and magnified on the left. */
(function () {
  const PHOTO = 'img/cnc-controller.jpg';
  const SPEC = 'img/supermill.webp';           // 1080 × 1350 source
  const SW = 1080, SH = 1350;
  const SCALE = 1080 / SH;                     // spec shown full height: 0.8
  const SPEC_W = SW * SCALE;                   // 864
  const SPEC_X = 960 + (960 - SPEC_W) / 2;     // 1008 (centred in the right half)
  const sx = (px) => SPEC_X + px * SCALE;
  const sy = (py) => py * SCALE;

  const specImg = `<img class="dt-spec" src="${SPEC}" alt="Spesifikasi Supermill M3" style="left:${SPEC_X}px; width:${SPEC_W}px;">`;

  Deck.register('dtech', {
    enter(el, c) {
      if (c.built) return; c.built = true;
      el.querySelector('.mount').innerHTML = `
        <img class="dt-photo" src="${PHOTO}" alt="Mesin CNC DTECH">
        ${specImg}`;
    },
  });

  // a magnified crop of the source image: source rect (x0..x1, y0..y1) at zoom z
  function crop(x0, y0, x1, y1, z, extra = '') {
    return `<div class="dt-crop ${extra}" style="width:${(x1 - x0) * z}px; height:${(y1 - y0) * z}px;
      background-image:url(${SPEC}); background-size:${SW * z}px auto; background-position:${-x0 * z}px ${-y0 * z}px;"></div>`;
  }

  Deck.register('dtech-spec', {
    enter(el, c) {
      if (!c.built) {
        c.built = true;
        const Z = 1.7;
        // row "Voltase · fase" sits at y ≈ 950–982 in the source, the columns start at x ≈ 480
        el.querySelector('.mount').innerHTML = `
          ${specImg}
          <div class="dt-dim"></div>
          <div class="dt-spot" style="left:${sx(84)}px; top:${sy(948)}px; width:${(1000 - 84) * SCALE}px; height:${36 * SCALE}px;"></div>
          <svg class="dt-lead" viewBox="0 0 1920 1080"><path d="M${sx(84) - 8} ${sy(966)} C 960 ${sy(966)}, 960 600, 944 600" /></svg>
          <div class="dt-card">
            <div class="dt-row"><span class="dt-lbl"></span>${crop(480, 192, 1000, 226, Z)}</div>
            <div class="dt-row"><span class="dt-lbl">Daya</span>${crop(480, 660, 1000, 692, Z)}</div>
            <div class="dt-row hot"><span class="dt-lbl">Listrik</span>${crop(480, 950, 1000, 982, Z, 'hot')}</div>
          </div>`;
      }
      // replay the spotlight animation every time the slide is entered
      el.classList.remove('lit'); void el.offsetWidth;
      setTimeout(() => el.classList.add('lit'), 350);
    },
    leave(el) { el.classList.remove('lit'); },
  });
})();
