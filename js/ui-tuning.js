/* Tuning atelye: ichki (Stage 1-5 detallar, NOS) va tashqi (bo'yoq, vinil, disk, spoyler, neon...) */
(function () {
  'use strict';
  const DR = window.DR;
  const $ = id => document.getElementById(id);
  const G = () => DR.Game;
  let owned = null, prev = null, tab = 'in', sub = 'paint', raf = 0, t0 = 0, bound = false;

  const SUBS = [
    { id: 'paint', name: "Bo'yoq", ic: 'paint' }, { id: 'vinyl', name: 'Vinil', ic: 'vinyl' },
    { id: 'rims', name: 'Disklar', ic: 'rim' }, { id: 'spoiler', name: 'Spoyler', ic: 'spoiler' },
    { id: 'tint', name: 'Tonirovka', ic: 'tint' }, { id: 'neon', name: 'Neon', ic: 'neon' }, { id: 'smoke', name: 'Shina tutuni', ic: 'smoke' }
  ];
  const LISTS = { finish: DR.FINISHES, vinyl: DR.VINYLS, rims: DR.RIMS, spoiler: DR.SPOILERS, tint: DR.TINTS, neon: DR.NEONS, smoke: DR.SMOKES };

  const clone = o => JSON.parse(JSON.stringify(o));
  const cat = () => DR.carById(owned.id);

  /* ---------- kutilayotgan o'zgarishlar narxi ---------- */
  function pending() {
    const out = [], c = cat();
    Object.keys(prev.look).forEach(k => {
      const v = prev.look[k];
      if (v === owned.look[k]) return;
      let cost = { money: 0, gems: 0 };
      if (k === 'paint') cost = { money: Math.round(DR.PAINT_PRICE * DR.ECON.visMult[c.tier] / 50) * 50, gems: 0 };
      else if (LISTS[k] && !G().ownsLook(owned, k, v)) cost = DR.visPrice(c, LISTS[k].find(i => i.id === v));
      out.push({ k, v, cost });
    });
    return out;
  }
  function total(list) { return list.reduce((a, x) => ({ money: a.money + (x.cost.money || 0), gems: a.gems + (x.cost.gems || 0) }), { money: 0, gems: 0 }); }

  /* ---------- statistik panel ---------- */
  function stats(delta) {
    const sp = DR.Phys.spec(owned), e = DR.Phys.estimate(owned, 402);
    const d = delta || {};
    const cell = (l, v, dv) => '<div><small>' + l + '</small><b>' + v + '</b>' + (dv ? '<i>' + dv + '</i>' : '') + '</div>';
    $('tune-stats').innerHTML = cell('Quvvat', Math.round(sp.hp) + ' o.k.', d.hp) + cell('Vazn', Math.round(sp.kg) + ' kg', d.kg) +
      cell('1/4 mil', e.time.toFixed(2) + ' s', d.et) + cell('PR', DR.Phys.rating(e.time), d.pr);
  }

  /* ---------- ichki tuning ---------- */
  function renderIn() {
    $('tune-sub').innerHTML = '';
    const c = cat();
    const sp = DR.Phys.spec(owned), e = DR.Phys.estimate(owned, 402);
    $('tune-body').innerHTML = DR.PARTS.map(p => {
      const st = owned.up[p.id];
      let gain = '';
      if (st < 5) {
        const t = clone(owned); t.up[p.id]++;
        const s2 = DR.Phys.spec(t), e2 = DR.Phys.estimate(t, 402);
        const dt = e.time - e2.time;
        if (p.id === 'engine' || p.id === 'turbo') gain = '+' + Math.round(s2.hp - sp.hp) + ' o.k.';
        else if (p.id === 'weight') gain = '−' + Math.round(sp.kg - s2.kg) + ' kg';
        else if (p.id === 'nitro') gain = '+' + (s2.nosTime - sp.nosTime).toFixed(1) + ' s, +' + Math.round((s2.nosPow - sp.nosPow) * 100) + '%';
        else if (p.id === 'trans') gain = 'uzatma ' + s2.shiftTime.toFixed(2) + ' s';
        else gain = 'tutilish +8%';
        gain += dt > 0.005 ? ' · −' + dt.toFixed(2) + ' s' : '';
      }
      const cost = st < 5 ? DR.partCost(c, p.id, st + 1) : null;
      const bars = [1, 2, 3, 4, 5].map(i => '<span class="' + (i <= st ? (i === 5 ? 'f5' : 'f') : '') + '"></span>').join('');
      return '<div class="part"><div class="pic">' + DR.ic(p.ic) + '</div><div><h4>' + p.name + '</h4><p>' + p.desc + (gain ? '<br><b style="color:var(--go)">Keyingi: ' + gain + '</b>' : '') + '</p><div class="stages">' + bars + '</div></div>' +
        '<div class="buy"><span class="st">Stage ' + st + '/5</span>' +
        (cost ? '<button class="btn ' + (cost.gems ? 'gemb' : 'primary') + ' sm" data-p="' + p.id + '">' + DR.priceHTML(cost) + '</button>' : '<span class="tag win">MAX</span>') + '</div></div>';
    }).join('') + '<p style="color:var(--mute);font-size:13px">Stage 5 uchun pul bilan birga almaz kerak. Nitro har poygada avtomatik to\'ldiriladi.</p>';
    DR.fillIcons($('tune-body'));
    $('tune-body').querySelectorAll('[data-p]').forEach(b => (b.onclick = () => {
      const before = DR.Phys.estimate(owned, 402).time, hp0 = DR.Phys.spec(owned).hp;
      const r = G().buyPart(owned, b.dataset.p);
      if (!r.ok) { DR.Audio.error(); DR.UI.toast(r.err, 'bad'); return; }
      DR.Audio.buy(); DR.Audio.vibrate(20);
      const after = DR.Phys.estimate(owned, 402).time, hp1 = DR.Phys.spec(owned).hp;
      prev.up = clone(owned.up);
      DR.UI.toast(DR.PARTS.find(p => p.id === b.dataset.p).name + ' → Stage ' + r.stage, 'ok');
      DR.UI.topbar();
      renderIn();
      stats({ hp: hp1 > hp0 ? '+' + Math.round(hp1 - hp0) : '', et: before - after > 0.005 ? '−' + (before - after).toFixed(2) : '' });
      t0 = performance.now() - 300;
    }));
  }

  /* ---------- tashqi tuning ---------- */
  function optCard(k, item, extraCanvas) {
    const own = G().ownsLook(owned, k, item.id), on = prev.look[k] === item.id;
    const pr = own ? '<span class="own">Sizda bor</span>' : DR.priceHTML(DR.visPrice(cat(), item));
    return '<button class="opt ' + (on ? 'on' : '') + '" data-k="' + k + '" data-v="' + DR.esc(item.id) + '">' + (extraCanvas || '') + '<span>' + item.name + '</span>' + pr + '</button>';
  }
  function colorRow(key, colors, title) {
    return '<div class="lbl">' + title + '</div><div class="colors">' + colors.map(c => '<button class="sw ' + (prev.look[key] === c ? 'on' : '') + '" data-c="' + c + '" data-key="' + key + '" style="background:' + c + '"></button>').join('') + '</div>';
  }

  function renderOut() {
    $('tune-sub').innerHTML = SUBS.map(s => '<button class="' + (s.id === sub ? 'on' : '') + '" data-s="' + s.id + '">' + DR.ic(s.ic) + s.name + '</button>').join('');
    DR.fillIcons($('tune-sub'));
    $('tune-sub').querySelectorAll('[data-s]').forEach(b => (b.onclick = () => { sub = b.dataset.s; DR.Audio.click(); renderOut(); }));
    let h = '';
    const c = cat();
    if (sub === 'paint') {
      h = colorRow('paint', DR.PAINTS, "Rang (har bo'yash: $" + DR.fmt(Math.round(DR.PAINT_PRICE * DR.ECON.visMult[c.tier] / 50) * 50) + ')') +
        '<label class="custom-color">O\'z rangingiz: <input type="color" id="cc" value="' + (/^#[0-9a-f]{6}$/i.test(prev.look.paint) ? prev.look.paint : '#ff0000') + '"></label>' +
        '<div class="lbl" style="margin-top:12px">Qoplama</div><div class="opts">' + DR.FINISHES.map(f => optCard('finish', f, '<canvas data-fin="' + f.id + '"></canvas>')).join('') + '</div>';
    } else if (sub === 'vinyl') {
      h = '<div class="opts">' + DR.VINYLS.map(v => optCard('vinyl', v, '<canvas data-prev="vinyl" data-pv="' + v.id + '"></canvas>')).join('') + '</div>' + colorRow('vinylColor', DR.VINYL_COLORS, 'Vinil rangi (bepul)');
    } else if (sub === 'rims') {
      h = '<div class="opts">' + DR.RIMS.map(r => optCard('rims', r, '<canvas data-rim="' + r.id + '"></canvas>')).join('') + '</div>' + colorRow('rimColor', DR.RIM_COLORS, 'Disk rangi (bepul)');
    } else if (sub === 'spoiler') {
      h = '<div class="opts">' + DR.SPOILERS.map(s => optCard('spoiler', s, '<canvas data-prev="spoiler" data-pv="' + s.id + '"></canvas>')).join('') + '</div>';
    } else if (sub === 'tint') {
      h = '<div class="opts">' + DR.TINTS.map(t => optCard('tint', t, '<canvas data-prev="tint" data-pv="' + t.id + '"></canvas>')).join('') + '</div>';
    } else if (sub === 'neon') {
      h = '<div class="opts">' + DR.NEONS.map(n => optCard('neon', n, '<canvas data-glow="' + n.id + '"></canvas>')).join('') + '</div><p style="color:var(--mute);font-size:13px">Neon mashina ostini yoritadi — tungi poygada juda chiroyli.</p>';
    } else if (sub === 'smoke') {
      h = '<div class="opts">' + DR.SMOKES.map(s => optCard('smoke', s, '<canvas data-glow="' + s.id + '" data-puff="1"></canvas>')).join('') + '</div><p style="color:var(--mute);font-size:13px">Startda shinalar sirpanganda chiqadigan tutun rangi.</p>';
    }
    const pend = pending(), tot = total(pend);
    if (pend.length) {
      h += '<div class="apply-bar"><div>' + (tot.money || tot.gems ? DR.priceHTML(tot) : '<span class="price">Bepul</span>') + '</div><div class="row"><button class="btn ghost sm" id="t-cancel">Bekor</button><button class="btn primary sm" id="t-apply">' + (tot.money || tot.gems ? 'Sotib olish' : "O'rnatish") + '</button></div></div>';
    }
    const body = $('tune-body');
    body.innerHTML = h;
    DR.fillIcons(body);
    drawOptCanvases(body);
    body.querySelectorAll('.opt').forEach(b => (b.onclick = () => {
      const k = b.dataset.k; let v = b.dataset.v;
      if (k === 'tint') v = +v;
      prev.look[k] = v; DR.Audio.click(); renderOut();
    }));
    body.querySelectorAll('.sw[data-key]').forEach(b => (b.onclick = () => { prev.look[b.dataset.key] = b.dataset.c; DR.Audio.click(); renderOut(); }));
    const cc = body.querySelector('#cc');
    if (cc) cc.oninput = () => { prev.look.paint = cc.value; };
    if (cc) cc.onchange = () => renderOut();
    const ap = body.querySelector('#t-apply'), cn = body.querySelector('#t-cancel');
    if (cn) cn.onclick = () => { prev = clone(owned); DR.Audio.click(); renderOut(); };
    if (ap) ap.onclick = () => apply(pend, tot);
  }

  function drawOptCanvases(root) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    root.querySelectorAll('.opt canvas').forEach(cv => {
      const w = cv.clientWidth || 90, h = cv.clientHeight || 46;
      cv.width = w * dpr; cv.height = h * dpr;
      const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (cv.dataset.rim) DR.drawRimIcon(x, w / 2, h / 2, h * 0.45, cv.dataset.rim, prev.look.rimColor);
      else if (cv.dataset.fin) {
        const t = clone(prev); t.look.finish = cv.dataset.fin; t.look.vinyl = 'none';
        const len = Math.min(w * 0.95, (h - 2) / 0.42);
        DR.drawCar(x, t, (w - len) / 2, h - 1, len, { shadow: false });
      } else if (cv.dataset.glow) {
        const col = cv.dataset.glow;
        if (col === 'none') { x.strokeStyle = '#555'; x.lineWidth = 2; x.beginPath(); x.arc(w / 2, h / 2, h * 0.3, 0, Math.PI * 2); x.moveTo(w / 2 - h * 0.2, h / 2 + h * 0.2); x.lineTo(w / 2 + h * 0.2, h / 2 - h * 0.2); x.stroke(); return; }
        const g = x.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, h * 0.5);
        g.addColorStop(0, col); g.addColorStop(1, DR.Color.rgba(col, 0));
        x.fillStyle = g;
        if (cv.dataset.puff) { [[-12, 4, 12], [0, -2, 15], [12, 4, 12]].forEach(p => { x.beginPath(); x.arc(w / 2 + p[0], h / 2 + p[1], p[2], 0, Math.PI * 2); x.fill(); }); }
        else { x.save(); x.translate(w / 2, h / 2); x.scale(1, 0.35); x.beginPath(); x.arc(0, 0, w * 0.45, 0, Math.PI * 2); x.restore(); x.fill(); }
      } else if (cv.dataset.prev) {
        const t = clone(prev); let v = cv.dataset.pv; if (cv.dataset.prev === 'tint') v = +v;
        t.look[cv.dataset.prev] = v;
        const len = Math.min(w * 0.95, (h - 2) / 0.42);
        DR.drawCar(x, t, (w - len) / 2, h - 1, len, { shadow: false });
      }
    });
  }

  function apply(pend, tot) {
    if (!G().can(tot)) { DR.Audio.error(); DR.UI.toast(G().lackMsg(tot), 'bad'); return; }
    pend.forEach(p => {
      if (p.k === 'vinylColor' || p.k === 'rimColor') { owned.look[p.k] = p.v; return; }
      G().buyLook(owned, p.k, p.v, p.cost);
    });
    G().save();
    prev = clone(owned);
    DR.Audio.buy(); DR.Audio.vibrate(20);
    DR.UI.toast("Tashqi ko'rinish yangilandi!", 'ok');
    DR.UI.topbar();
    renderOut();
  }

  function render() {
    $('tune-tabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    if (tab === 'in') { prev = clone(owned); renderIn(); } else renderOut();
    stats();
  }

  function loop() {
    cancelAnimationFrame(raf);
    const cv = $('tune-canvas');
    const step = now => {
      if (DR.UI.current() !== 'tuning') { raf = 0; return; }
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      DR.Scene.drawShowroom(ctx, w, h, prev, (now - t0) / 1000, { lift: true });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  function bind() {
    if (bound) return;
    bound = true;
    $('tune-tabs').querySelectorAll('button').forEach(b => (b.onclick = () => { tab = b.dataset.t; DR.Audio.click(); render(); }));
    $('tune-back').onclick = () => { DR.Audio.click(); prev = null; DR.Menus.hub(); };
    $('cut-skip').onclick = () => DR.Cutscene.skip();
  }

  DR.Tuning = {
    open() {
      bind();
      DR.UI.closeModal();
      owned = G().activeCar();
      prev = clone(owned);
      DR.Audio.init();
      DR.Cutscene.play(owned, () => {
        DR.UI.show('tuning');
        t0 = performance.now();
        render();
        loop();
      });
    }
  };
})();
