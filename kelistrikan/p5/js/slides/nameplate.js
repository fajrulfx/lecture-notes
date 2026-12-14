/* Slide 26 · Name plate motor induksi — spotlight on "3~" (needs 3 fasa).
   Click the slide (or P) to toggle the spotlight. */
(function () {
  const PLATE = `
    <div class="np-plate">
      <i class="np-rivet" style="left:26px;top:26px"></i><i class="np-rivet" style="right:26px;top:26px"></i>
      <i class="np-rivet" style="left:26px;bottom:26px"></i><i class="np-rivet" style="right:26px;bottom:26px"></i>
      <div class="np-top">
        <div class="np-brand">INDUCTION MOTOR</div>
        <div class="np-std">IEC 60034-1</div>
      </div>
      <div class="np-row np-r1">
        <span class="np-hl np-3" data-hl="a">3~ Mot.</span>
        <span><small>Type</small> IM 112M-4</span>
        <span><small>No.</small> 24 117 0385</span>
        <span><small>Th.Cl.</small> F</span>
      </div>
      <table class="np-tab">
        <thead><tr><th>V</th><th>Hz</th><th>A</th><th>kW</th><th>cos φ</th><th>r/min</th></tr></thead>
        <tbody>
          <tr><td>380</td><td>50</td><td>8,2</td><td>4,0</td><td>0,82</td><td>1440</td></tr>
        </tbody>
      </table>
      <div class="np-row np-r3">
        <span><small>IP</small> 55</span><span><small>S1</small></span><span><small>IM</small> B3</span>
        <span><small>m</small> 38 kg</span><span><small>Bearing</small> 6206-2Z · 6206-2Z</span>
      </div>
    </div>`;

  function layout(el, c) {
    // place the spotlight holes over the highlighted elements (stage coordinates)
    const sr = el.getBoundingClientRect(), k = sr.width / 1920;
    let holes = '';
    c.spots.forEach((d, i) => {
      const r = c.targets[i].getBoundingClientRect(), pad = 16;
      const x = (r.left - sr.left) / k - pad, y = (r.top - sr.top) / k - pad, w = r.width / k + 2 * pad, h = r.height / k + 2 * pad;
      Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      holes += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#000"/>`;
      if (i === 0) {
        c.tag.style.left = (x + w + 34) + 'px'; c.tag.style.top = (y + h / 2) + 'px';
      }
    });
    c.mask.innerHTML = `<rect width="1920" height="1080" fill="#fff"/>${holes}`;
  }

  Deck.register('nameplate', {
    enter(el, c) {
      if (!c.built) {
        c.built = true;
        const m = el.querySelector('.mount');
        m.innerHTML = `<div class="bar"></div>${PLATE}
          <svg class="np-dim" viewBox="0 0 1920 1080"><defs><mask id="npMask"></mask></defs>
            <rect width="1920" height="1080" fill="rgba(12,13,16,.62)" mask="url(#npMask)"/></svg>
          <div class="np-spot"></div>
          <div class="np-tag">3 fasa</div>`;
        c.mask = m.querySelector('#npMask');
        c.spots = [...m.querySelectorAll('.np-spot')];
        c.targets = [m.querySelector('[data-hl="a"]')];
        c.tag = m.querySelector('.np-tag');
        el.addEventListener('click', (e) => { if (e.target.closest('#prev,#cue,#fs')) return; el.classList.toggle('lit'); });
      }
      el.classList.remove('lit');
      requestAnimationFrame(() => layout(el, c));
      clearTimeout(c.to); c.to = setTimeout(() => { layout(el, c); el.classList.add('lit'); }, 450);
    },
    leave(el, c) { clearTimeout(c.to); el.classList.remove('lit'); },
    key(k, el) { if (k === 'p' || k === 'P') el.classList.toggle('lit'); },
  });
})();
