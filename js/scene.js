/* Sahna: tungi shahar drag trassasi, garaj ko'rgazmasi (parallaks qatlamlar) */
(function () {
  'use strict';
  const DR = window.DR;
  const C = () => DR.Color;
  let tiles = null, noisePat = null, tileKey = '';

  function off(w, h, dpr) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    return { c, x, w, h };
  }

  function buildTiles(L, dpr) {
    const key = L.W + 'x' + L.H + '@' + dpr;
    if (tileKey === key) return;
    tileKey = key;
    const rnd = DR.Game.rng(42);
    // uzoq osmono'par binolar
    const fh = L.hor * 0.75, far = off(1400, fh, dpr);
    for (let x = 0; x < 1400;) {
      const w = 30 + rnd() * 70, h = fh * (0.25 + rnd() * 0.75);
      far.x.fillStyle = '#121626';
      far.x.fillRect(x, fh - h, w, h);
      if (rnd() < 0.3) far.x.fillRect(x + w / 2 - 1, fh - h - 14, 2, 14);
      for (let wy = fh - h + 6; wy < fh - 4; wy += 7) for (let wx = x + 4; wx < x + w - 4; wx += 6)
        if (rnd() < 0.22) { far.x.fillStyle = rnd() < 0.8 ? 'rgba(255,214,140,.55)' : 'rgba(140,200,255,.5)'; far.x.fillRect(wx, wy, 2, 3); }
      x += w + rnd() * 6;
    }
    // yaqin binolar
    const mh = L.hor * 0.6, mid = off(1600, mh, dpr);
    for (let x = 0; x < 1600;) {
      const w = 60 + rnd() * 120, h = mh * (0.35 + rnd() * 0.65);
      const g = mid.x.createLinearGradient(0, mh - h, 0, mh);
      g.addColorStop(0, '#1b2032'); g.addColorStop(1, '#0e111b');
      mid.x.fillStyle = g; mid.x.fillRect(x, mh - h, w, h);
      for (let wy = mh - h + 8; wy < mh - 6; wy += 10) for (let wx = x + 6; wx < x + w - 6; wx += 9)
        if (rnd() < 0.3) { mid.x.fillStyle = rnd() < 0.85 ? 'rgba(255,200,120,.7)' : 'rgba(120,220,255,.7)'; mid.x.fillRect(wx, wy, 4, 5); }
      if (rnd() < 0.35) {
        const col = ['#ff3b30', '#ff4fa0', '#4cc9ff', '#35e07a'][Math.floor(rnd() * 4)];
        mid.x.shadowColor = col; mid.x.shadowBlur = 12; mid.x.fillStyle = col;
        mid.x.fillRect(x + w * 0.2, mh - h + 10, w * 0.6, 4);
        mid.x.shadowBlur = 0;
      }
      x += w + 8 + rnd() * 30;
    }
    // asfalt shovqini
    const n = document.createElement('canvas'); n.width = n.height = 160;
    const nx = n.getContext('2d');
    for (let i = 0; i < 2200; i++) {
      const v = Math.floor(rnd() * 60);
      nx.fillStyle = 'rgba(' + (90 + v) + ',' + (90 + v) + ',' + (100 + v) + ',' + (0.05 + rnd() * 0.12) + ')';
      nx.fillRect(rnd() * 160, rnd() * 160, 1 + rnd() * 2, 1);
    }
    noisePat = n;
    const stars = [];
    for (let i = 0; i < 70; i++) stars.push([rnd(), rnd() * 0.8, rnd()]);
    tiles = { far, mid, stars };
  }

  /* Ekran o'lchamiga qarab trassa joylashuvi */
  function layout(W, H) {
    const portrait = H > W * 1.05;
    const L = { W, H, portrait };
    if (portrait) {
      L.hor = H * 0.2; L.wallBot = L.hor + H * 0.045; L.farY = H * 0.36; L.nearY = H * 0.47; L.bottom = H * 0.56;
      L.carPx = Math.min(W * 0.46, 260);
      L.anchor = W * 0.06;
    } else {
      L.hor = H * 0.33; L.wallBot = L.hor + H * 0.075; L.farY = H * 0.57; L.nearY = H * 0.75; L.bottom = H;
      L.carPx = Math.max(150, Math.min(W * 0.3, H * 0.6, 360));
      L.anchor = Math.max(W * 0.08, 90);
    }
    L.ppm = L.carPx / 4.5;
    L.kFar = 0.82;
    return L;
  }

  const sx = (L, camX, x, k) => L.anchorFront + (x - camX) * L.ppm * k;

  function drawSky(ctx, L, t) {
    const g = ctx.createLinearGradient(0, 0, 0, L.hor);
    g.addColorStop(0, '#05060b'); g.addColorStop(0.6, '#121327'); g.addColorStop(1, '#3a1d27');
    ctx.fillStyle = g; ctx.fillRect(0, 0, L.W, L.hor + 2);
    tiles.stars.forEach(s => {
      ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.5 * Math.abs(Math.sin(t * 0.8 + s[2] * 9))) + ')';
      ctx.fillRect(s[0] * L.W, s[1] * L.hor * 0.7, 1.5, 1.5);
    });
    const mx = L.W * 0.8, my = L.hor * 0.28, mr = Math.max(14, L.hor * 0.09);
    const mg = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4);
    mg.addColorStop(0, 'rgba(255,240,220,.25)'); mg.addColorStop(1, 'rgba(255,240,220,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr * 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f3ead8'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#121327'; ctx.beginPath(); ctx.arc(mx + mr * 0.45, my - mr * 0.2, mr * 0.9, 0, Math.PI * 2); ctx.fill();
  }

  function tileLayer(ctx, tile, offPx, y) {
    const w = tile.w;
    let x = -((offPx % w) + w) % w;
    for (; x < ctx.canvas.width; x += w) ctx.drawImage(tile.c, x, y, w, tile.h);
  }

  const BOARDS = ['NITRO', 'DRAG UZ', 'TURBO', 'ATLAS OIL', 'SHIFT!', '1/4 MIL', 'TUNGI LIGA'];

  /* Asosiy trassa foni. v = {camX, t, speed, dist, lights} */
  function drawTrack(ctx, L, v) {
    buildTiles(L, Math.min(2, window.devicePixelRatio || 1));
    const camX = v.camX, t = v.t;
    drawSky(ctx, L, t);
    tileLayer(ctx, tiles.far, camX * L.ppm * 0.03, L.hor - tiles.far.h);
    tileLayer(ctx, tiles.mid, camX * L.ppm * 0.1, L.hor - tiles.mid.h + 2);
    const hg = ctx.createLinearGradient(0, L.hor - 40, 0, L.hor);
    hg.addColorStop(0, 'rgba(255,120,80,0)'); hg.addColorStop(1, 'rgba(255,120,80,.12)');
    ctx.fillStyle = hg; ctx.fillRect(0, L.hor - 40, L.W, 40);

    // tribunalar (start va marra atrofida)
    const kS = 0.6, standH = (L.wallBot - L.hor) * 1.3;
    [[-90, 45], [v.dist - 40, v.dist + 60]].forEach(([a, b]) => {
      const x1 = sx(L, camX, a, kS), x2 = sx(L, camX, b, kS);
      if (x2 < 0 || x1 > L.W) return;
      ctx.fillStyle = '#1a1d27';
      ctx.beginPath(); ctx.moveTo(x1, L.hor); ctx.lineTo(x1 + 20, L.hor - standH); ctx.lineTo(x2 - 20, L.hor - standH); ctx.lineTo(x2, L.hor); ctx.fill();
      const rnd = DR.Game.rng(Math.round(a) + 999);
      for (let x = x1 + 10; x < x2 - 10; x += 7) for (let r = 0; r < 3; r++) {
        const y = L.hor - standH * 0.2 - r * standH * 0.28 + Math.sin(t * 6 + x) * 1.2;
        ctx.fillStyle = ['#2d3242', '#3b4154', '#4a3a3a', '#283246'][Math.floor(rnd() * 4)];
        ctx.beginPath(); ctx.arc(x + r * 3, y, 2.6, 0, Math.PI * 2); ctx.fill();
        if (rnd() < 0.04 && Math.sin(t * 9 + x * 3) > 0.7) { ctx.fillStyle = '#fff'; ctx.fillRect(x + r * 3 - 1, y - 5, 2, 2); }
      }
    });

    // devor va reklama taxtalari
    const kW = 0.72, wallTop = L.hor;
    const wg = ctx.createLinearGradient(0, wallTop, 0, L.wallBot);
    wg.addColorStop(0, '#2c303a'); wg.addColorStop(1, '#171a21');
    ctx.fillStyle = wg; ctx.fillRect(0, wallTop, L.W, L.wallBot - wallTop);
    const span = 30, wh = L.wallBot - wallTop;
    const i0 = Math.floor((camX - 40) / span), i1 = Math.ceil((camX + L.W / (L.ppm * kW)) / span) + 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = i0; i <= i1; i++) {
      const x = sx(L, camX, i * span, kW), w = span * L.ppm * kW * 0.8;
      if (x + w < 0 || x > L.W) continue;
      const isMark = (i * span) % 100 === 0 && i * span > 0 && i * span <= v.dist;
      ctx.fillStyle = isMark ? '#ffb31a' : ['#b3141b', '#16181d', '#1f5fbf', '#f2f2f2'][((i % 4) + 4) % 4];
      ctx.fillRect(x, wallTop + wh * 0.18, w, wh * 0.62);
      ctx.fillStyle = isMark ? '#16181d' : ((i % 4) + 4) % 4 === 3 ? '#b3141b' : '#fff';
      ctx.font = Math.round(wh * 0.38) + 'px "Russo One",sans-serif';
      ctx.fillText(isMark ? i * span + ' m' : BOARDS[((i % BOARDS.length) + BOARDS.length) % BOARDS.length], x + w / 2, wallTop + wh * 0.5);
    }

    // trassa
    const tg = ctx.createLinearGradient(0, L.wallBot, 0, L.bottom);
    tg.addColorStop(0, '#1c1e24'); tg.addColorStop(1, '#2a2d34');
    ctx.fillStyle = tg; ctx.fillRect(0, L.wallBot, L.W, L.bottom - L.wallBot);
    if (noisePat) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, L.wallBot, L.W, L.bottom - L.wallBot); ctx.clip();
      const pat = ctx.createPattern(noisePat, 'repeat');
      ctx.translate(-((camX * L.ppm * 0.9) % 160), 0);
      ctx.fillStyle = pat; ctx.fillRect(0, L.wallBot, L.W + 160, L.bottom - L.wallBot);
      ctx.restore();
    }
    // rezina izlari (start yonida)
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    [L.farY, L.nearY].forEach((y, li) => {
      const k = li ? 1 : L.kFar;
      const x1 = sx(L, camX, -2, k), x2 = sx(L, camX, 70, k);
      if (x2 > 0 && x1 < L.W) {
        const gg = ctx.createLinearGradient(x1, 0, x2, 0);
        gg.addColorStop(0, 'rgba(0,0,0,.5)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gg; ctx.fillRect(x1, y - 4 * k, x2 - x1, 6 * k);
      }
    });
    // chiziqlar
    const divY = (L.farY + L.nearY) / 2 - (L.nearY - L.farY) * 0.08;
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.fillRect(0, L.wallBot + 3, L.W, 2);
    const dashK = 0.9;
    for (let i = Math.floor(camX / 6) - 2; i < camX / 6 + L.W / (L.ppm * dashK * 6) + 2; i++) {
      const x = sx(L, camX, i * 6, dashK);
      ctx.fillStyle = 'rgba(255,236,170,.75)'; ctx.fillRect(x, divY, 3 * L.ppm * dashK, 3);
    }
    // start va marra chiziqlari
    const line = (x, checker) => {
      const xa = sx(L, camX, x, 0.72), xb = sx(L, camX, x, 1.2);
      if (Math.max(xa, xb) < -50 || Math.min(xa, xb) > L.W + 50) return;
      const w = 1.2 * L.ppm;
      if (!checker) {
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.beginPath(); ctx.moveTo(xa, L.wallBot); ctx.lineTo(xa + w * 0.3, L.wallBot); ctx.lineTo(xb + w * 0.4, L.bottom); ctx.lineTo(xb, L.bottom); ctx.fill();
      } else {
        const rows = 10;
        for (let r = 0; r < rows; r++) for (let c = 0; c < 2; c++) {
          const f0 = r / rows, f1 = (r + 1) / rows;
          const y0 = L.wallBot + (L.bottom - L.wallBot) * f0, y1 = L.wallBot + (L.bottom - L.wallBot) * f1;
          const xl0 = xa + (xb - xa) * f0, xl1 = xa + (xb - xa) * f1, cw = w * 0.5;
          ctx.fillStyle = (r + c) % 2 ? '#111' : '#f4f4f4';
          ctx.beginPath(); ctx.moveTo(xl0 + c * cw, y0); ctx.lineTo(xl0 + (c + 1) * cw, y0); ctx.lineTo(xl1 + (c + 1) * cw, y1); ctx.lineTo(xl1 + c * cw, y1); ctx.fill();
        }
      }
    };
    line(0, false);
    line(v.dist, true);

    // chiroq ustunlari
    const poleK = 0.72, ps = 40;
    for (let i = Math.floor((camX - 60) / ps); i <= Math.ceil((camX + L.W / (L.ppm * poleK)) / ps) + 1; i++) {
      const x = sx(L, camX, i * ps + 15, poleK);
      if (x < -60 || x > L.W + 60) continue;
      const top = L.hor - L.hor * 0.35;
      ctx.fillStyle = '#2a2e38'; ctx.fillRect(x - 2, top, 4, L.wallBot - top);
      ctx.fillRect(x - 2, top, 22, 3);
      const lg = ctx.createRadialGradient(x + 18, top + 4, 1, x + 18, top + 4, 26);
      lg.addColorStop(0, 'rgba(255,230,180,.9)'); lg.addColorStop(1, 'rgba(255,230,180,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x + 18, top + 4, 26, 0, Math.PI * 2); ctx.fill();
      const cg = ctx.createLinearGradient(0, L.wallBot, 0, L.bottom);
      cg.addColorStop(0, 'rgba(255,220,160,.10)'); cg.addColorStop(1, 'rgba(255,220,160,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.moveTo(x + 10, L.wallBot); ctx.lineTo(x + 28, L.wallBot); ctx.lineTo(x + 90, L.bottom); ctx.lineTo(x - 50, L.bottom); ctx.fill();
    }

    // marra darvozasi (uzoq ustun)
    const fx = sx(L, camX, v.dist, 0.72);
    if (fx > -200 && fx < L.W + 400) {
      const top = L.hor * 0.45;
      ctx.fillStyle = '#3a3f4b'; ctx.fillRect(fx - 4, top, 8, L.wallBot - top);
      const fx2 = sx(L, camX, v.dist, 1.2);
      ctx.fillStyle = '#b3141b';
      ctx.beginPath(); ctx.moveTo(fx - 6, top); ctx.lineTo(fx2 + 8, top - 6); ctx.lineTo(fx2 + 8, top + 22); ctx.lineTo(fx - 6, top + 18); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '18px "Russo One",sans-serif';
      ctx.fillText('MARRA', (fx + fx2) / 2, top + 9);
    }
  }

  /* Start chirog'i (Christmas tree) — ikki yo'lak orasida */
  function drawTree(ctx, L, camX, lights) {
    const k = 0.9, x = sx(L, camX, 3, k);
    if (x < -40 || x > L.W + 40) return;
    const base = (L.farY + L.nearY) / 2, h = (L.nearY - L.hor) * 0.95, s = Math.max(4, L.carPx * 0.022);
    ctx.fillStyle = '#23262e'; ctx.fillRect(x - s * 0.4, base - h, s * 0.8, h);
    ctx.fillStyle = '#121418'; ctx.fillRect(x - s * 1.6, base - h - s * 0.6, s * 3.2, s * 9.6);
    const cols = [
      lights.stage ? '#ffffff' : '#3a3a3a',
      lights.amber >= 1 ? '#ffb31a' : '#3d2e12', lights.amber >= 2 ? '#ffb31a' : '#3d2e12', lights.amber >= 3 ? '#ffb31a' : '#3d2e12',
      lights.green ? '#35e07a' : '#123a22', lights.red ? '#ff2a2a' : '#3a1414'
    ];
    cols.forEach((c, i) => {
      const y = base - h + s * (0.6 + i * 1.5);
      if (c === '#ffb31a' || c === '#35e07a' || c === '#ff2a2a' || c === '#ffffff') {
        const g = ctx.createRadialGradient(x, y, 0, x, y, s * 3);
        g.addColorStop(0, C().rgba(c, 0.7)); g.addColorStop(1, C().rgba(c, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s * 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, s * 0.55, 0, Math.PI * 2); ctx.fill();
    });
  }

  /* Old plan: to'siq ustunlari, tezlik chiziqlari */
  function drawForeground(ctx, L, camX, speed, dist) {
    const k = 1.25, sp = 8;
    const y0 = L.bottom - Math.max(14, (L.bottom - L.nearY) * 0.35);
    for (let i = Math.floor((camX - 20) / sp); i <= Math.ceil((camX + L.W / (L.ppm * k)) / sp) + 1; i++) {
      const x = sx(L, camX, i * sp, k);
      if (x < -20 || x > L.W + 20) continue;
      ctx.fillStyle = '#3b404c'; ctx.fillRect(x, y0, 6, L.bottom - y0);
    }
    ctx.fillStyle = '#8a909c'; ctx.fillRect(0, y0, L.W, 4);
    const fx = sx(L, camX, dist, 1.2);
    if (fx > -40 && fx < L.W + 40) { ctx.fillStyle = '#3a3f4b'; ctx.fillRect(fx + 2, L.hor * 0.45, 10, L.bottom - L.hor * 0.45); }
    if (speed > 22) {
      const a = Math.min(0.35, (speed - 22) / 120);
      ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = 1.2;
      for (let i = 0; i < 14; i++) {
        const y = L.wallBot + Math.random() * (L.bottom - L.wallBot), x = Math.random() * L.W, len = 40 + speed * 2.5;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len, y); ctx.stroke();
      }
    }
  }

  /* ---------- garaj ko'rgazmasi ---------- */
  let showBg = null, showKey = '';
  function buildShowroom(W, H, lift) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const key = W + 'x' + H + lift + dpr;
    if (showKey === key) return showBg;
    showKey = key;
    const o = off(W, H, dpr), x = o.x, floorY = H * 0.74;
    const g = x.createLinearGradient(0, 0, 0, floorY);
    g.addColorStop(0, '#0c0d11'); g.addColorStop(1, '#1d2028');
    x.fillStyle = g; x.fillRect(0, 0, W, floorY);
    x.strokeStyle = 'rgba(255,255,255,.04)'; x.lineWidth = 1;
    for (let yy = floorY; yy > 0; yy -= 34) { x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy); x.stroke(); }
    for (let xx = 0; xx < W; xx += 120) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, floorY); x.stroke(); }
    // asboblar taxtasi
    const bw = Math.min(260, W * 0.28), bx = W * 0.06, by = floorY * 0.22;
    x.fillStyle = '#272b35'; x.fillRect(bx, by, bw, floorY * 0.34);
    x.strokeStyle = '#8a909c'; x.lineWidth = 4; x.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const tx = bx + 20 + i * (bw - 40) / 5; x.beginPath(); x.moveTo(tx, by + 16); x.lineTo(tx, by + floorY * 0.2 + (i % 2) * 14); x.stroke(); }
    // shinalar
    for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#15161a' : '#1c1d22'; x.fillRect(W * 0.86, floorY - (i + 1) * 22, Math.min(90, W * 0.1), 20); }
    // neon yozuv
    const fs = Math.max(18, Math.min(46, W * 0.045));
    x.font = 'italic ' + fs + 'px "Russo One",sans-serif'; x.textAlign = 'right';
    x.shadowColor = '#ff3b30'; x.shadowBlur = 22; x.fillStyle = '#ff6a5e';
    x.fillText('NITRO', W * 0.93 - fs * 3.1, floorY * 0.3);
    x.shadowColor = '#ffb31a'; x.fillStyle = '#ffd27a';
    x.fillText('DRAG', W * 0.93, floorY * 0.3);
    x.shadowBlur = 0;
    // shift chiroqlari
    for (let i = 0; i < 3; i++) {
      const lx = W * (0.25 + i * 0.25);
      x.fillStyle = '#e8f0ff'; x.fillRect(lx - 60, 6, 120, 5);
      const lg = x.createRadialGradient(lx, 10, 4, lx, 10, 140);
      lg.addColorStop(0, 'rgba(220,235,255,.25)'); lg.addColorStop(1, 'rgba(220,235,255,0)');
      x.fillStyle = lg; x.fillRect(lx - 140, 0, 280, 150);
    }
    // pol
    const fg = x.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, '#2a2e37'); fg.addColorStop(1, '#0d0e11');
    x.fillStyle = fg; x.fillRect(0, floorY, W, H - floorY);
    x.strokeStyle = 'rgba(255,179,26,.5)'; x.lineWidth = 3; x.setLineDash([18, 12]);
    x.beginPath(); x.moveTo(0, floorY + (H - floorY) * 0.7); x.lineTo(W, floorY + (H - floorY) * 0.7); x.stroke(); x.setLineDash([]);
    if (lift) {
      x.fillStyle = '#ffb31a';
      x.fillRect(W * 0.16, floorY * 0.35, 14, floorY * 0.65); x.fillRect(W * 0.84 - 14, floorY * 0.35, 14, floorY * 0.65);
      x.fillStyle = '#16181d';
      for (let yy = floorY * 0.38; yy < floorY; yy += 18) { x.fillRect(W * 0.16, yy, 14, 6); x.fillRect(W * 0.84 - 14, yy, 14, 6); }
    }
    showBg = { c: o.c, floorY };
    return showBg;
  }

  function drawShowroom(ctx, W, H, owned, t, opts) {
    opts = opts || {};
    const bg = buildShowroom(W, H, !!opts.lift);
    ctx.drawImage(bg.c, 0, 0, W, H);
    const floorY = bg.floorY;
    const len = Math.min(W * (W < 600 ? 0.86 : 0.62), (H * 0.62) / 0.38 * 0.95, 720);
    const ppm = len / DR.BODIES[DR.carById(owned.id).body].len;
    const carLen = DR.carLenPx(owned, ppm);
    const x = (W - carLen) / 2, y = floorY + (H - floorY) * 0.35;
    const lift = opts.lift ? Math.max(0, Math.sin(Math.min(1, t * 0.8) * Math.PI / 2)) * H * 0.05 : 0;
    // yorug'lik dog'i
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(1, 0.18);
    const sg = ctx.createRadialGradient(0, 0, 10, 0, 0, carLen * 0.75);
    sg.addColorStop(0, 'rgba(255,255,255,.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, carLen * 0.75, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // aks
    ctx.save(); ctx.globalAlpha = 0.16; ctx.translate(0, y * 2); ctx.scale(1, -1);
    DR.drawCar(ctx, owned, x, y, carLen, { shadow: false, wheelA: opts.wheelA || 0 });
    ctx.restore();
    if (opts.lift) {
      ctx.fillStyle = '#3a3f4b'; ctx.fillRect(x + carLen * 0.12, y - lift - 4, carLen * 0.76, 6);
    }
    DR.drawCar(ctx, owned, x, y, carLen, { lights: true, lift, wheelA: opts.wheelA || 0 });
    return { x, y, carLen };
  }

  DR.Scene = { layout, drawTrack, drawTree, drawForeground, drawShowroom, sx };
})();
