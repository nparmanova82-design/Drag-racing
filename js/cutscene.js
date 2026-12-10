/* "Garajga kirish" qisqa videosi (kanvas animatsiyasi, ~4.5 s) */
(function () {
  'use strict';
  const DR = window.DR;
  const DUR = 4.6;
  let raf = 0, done = null, startT = 0, guard = 0;

  const ease = t => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
  const clamp01 = t => Math.max(0, Math.min(1, t));

  function frame(ctx, W, H, t, owned) {
    ctx.save();
    // oxirida kamera yaqinlashadi
    const z = 1 + ease((t - 3.1) / 1.2) * 0.18;
    ctx.translate(W * 0.62, H * 0.7); ctx.scale(z, z); ctx.translate(-W * 0.62, -H * 0.7);

    const ground = H * 0.78;
    // osmon
    const sky = ctx.createLinearGradient(0, 0, 0, ground);
    sky.addColorStop(0, '#04050a'); sky.addColorStop(1, '#1b1426');
    ctx.fillStyle = sky; ctx.fillRect(-W, -H, W * 3, H * 3);
    // ko'cha
    ctx.fillStyle = '#16181d'; ctx.fillRect(-W, ground, W * 3, H);
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(-W, ground + 6, W * 3, 2);

    // garaj binosi (kesim ko'rinish)
    const gx = W * 0.34, gw = W * 0.62, gt = H * 0.24, wall = Math.max(10, W * 0.012);
    const lightsOn = t > 0.6 ? (t < 0.9 ? (Math.sin(t * 90) > 0 ? 1 : 0.2) : 1) : 0;
    ctx.fillStyle = '#2a2d35'; ctx.fillRect(gx, gt, gw, ground - gt);
    const ig = ctx.createLinearGradient(0, gt, 0, ground);
    ig.addColorStop(0, lightsOn ? '#3a3f4c' : '#111317'); ig.addColorStop(1, lightsOn ? '#23262e' : '#0b0c0f');
    ctx.fillStyle = ig; ctx.fillRect(gx + wall, gt + wall, gw - wall * 2, ground - gt - wall);
    if (lightsOn) {
      for (let i = 0; i < 3; i++) {
        const lx = gx + gw * (0.25 + i * 0.25);
        ctx.fillStyle = '#eef4ff'; ctx.fillRect(lx - 40, gt + wall + 4, 80, 4);
        const lg = ctx.createLinearGradient(0, gt + wall, 0, ground);
        lg.addColorStop(0, 'rgba(230,240,255,' + 0.22 * lightsOn + ')'); lg.addColorStop(1, 'rgba(230,240,255,0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.moveTo(lx - 40, gt + wall + 8); ctx.lineTo(lx + 40, gt + wall + 8); ctx.lineTo(lx + 110, ground); ctx.lineTo(lx - 110, ground); ctx.fill();
      }
      // asboblar va shinalar
      ctx.fillStyle = '#323844'; ctx.fillRect(gx + gw * 0.62, gt + (ground - gt) * 0.25, gw * 0.3, (ground - gt) * 0.3);
      ctx.strokeStyle = '#9aa1ad'; ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) { const tx = gx + gw * 0.65 + i * gw * 0.055; ctx.beginPath(); ctx.moveTo(tx, gt + (ground - gt) * 0.3); ctx.lineTo(tx, gt + (ground - gt) * 0.45); ctx.stroke(); }
      ctx.fillStyle = '#ffb31a';
      ctx.fillRect(gx + gw * 0.3, gt + (ground - gt) * 0.35, 10, (ground - gt) * 0.65);
      ctx.fillRect(gx + gw * 0.8, gt + (ground - gt) * 0.35, 10, (ground - gt) * 0.65);
    }
    ctx.fillStyle = '#2a2d35'; ctx.fillRect(gx, gt - wall * 1.5, gw, wall * 1.5);
    // tom
    ctx.fillStyle = '#1d2027';
    ctx.beginPath(); ctx.moveTo(gx - 20, gt - wall * 1.5); ctx.lineTo(gx + gw * 0.5, gt - H * 0.1); ctx.lineTo(gx + gw + 20, gt - wall * 1.5); ctx.fill();
    // neon yozuv
    const fs = Math.max(16, Math.min(40, W * 0.035));
    const on = t > 0.25 && !(t > 0.35 && t < 0.42);
    ctx.font = 'italic ' + fs + 'px "Russo One",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#ff3b30'; ctx.shadowBlur = on ? 24 : 0;
    ctx.fillStyle = on ? '#ff6a5e' : '#3a1a18';
    ctx.fillText('TUNING ATELYE', gx + gw * 0.5, gt - H * 0.035);
    ctx.shadowBlur = 0;

    // chap devordagi ko'tariladigan eshik (jalyuzi)
    const doorH = ground - gt - wall;
    const open = ease((t - 0.7) / 0.8) - ease((t - 2.75) / 0.5);
    const shutter = doorH * (1 - open);
    ctx.fillStyle = '#4a505c'; ctx.fillRect(gx - 4, gt + wall - 16, wall + 8, 16);
    for (let y = 0; y < shutter; y += 8) {
      ctx.fillStyle = (y / 8) % 2 ? '#7d8492' : '#6a717e';
      ctx.fillRect(gx, gt + wall + y, wall, Math.min(8, shutter - y));
    }
    if (lightsOn && open > 0.05) {
      ctx.save(); ctx.translate(gx, ground); ctx.scale(1, 0.12);
      const sg = ctx.createRadialGradient(0, 0, 4, 0, 0, W * 0.3);
      sg.addColorStop(0, 'rgba(255,240,210,' + 0.45 * open + ')'); sg.addColorStop(1, 'rgba(255,240,210,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, W * 0.3, Math.PI * 0.5, Math.PI * 1.5); ctx.fill(); ctx.restore();
    }

    // mashina chapdan kirib keladi
    const cat = DR.carById(owned.id), b = DR.BODIES[cat.body];
    const lenPx = Math.min(W * 0.34, (ground - gt) * 1.9);
    const carL = lenPx / 4.5 * b.len;
    const xStart = -carL - 40, xEnd = gx + gw * 0.5 - carL / 2;
    const p = ease(clamp01((t - 1.0) / 1.7));
    const cx = xStart + (xEnd - xStart) * p;
    const moving = t > 1.0 && t < 2.7;
    const liftY = ease((t - 2.9) / 0.6) * (ground - gt) * 0.06;
    if (t > 2.6) { ctx.fillStyle = '#3a3f4b'; ctx.fillRect(xEnd + carL * 0.12, ground - liftY - 4, carL * 0.76, 6); }
    DR.drawCar(ctx, owned, cx, ground, carL, { lights: true, brake: t > 2.3 && t < 3.0, wheelA: p * 40, lift: liftY });
    if (moving && Math.random() < 0.5) {
      ctx.fillStyle = 'rgba(200,200,210,.12)';
      ctx.beginPath(); ctx.arc(cx - 6 - Math.random() * 20, ground - 8 - Math.random() * 6, 6 + Math.random() * 8, 0, Math.PI * 2); ctx.fill();
    }
    // old devor qopqog'i (mashina ichkarida ko'rinadi, lekin devor oldida)
    ctx.fillStyle = '#2a2d35'; ctx.fillRect(gx + gw - wall, gt, wall, ground - gt);
    ctx.restore();

    // sarlavha
    const tt = ease((t - 3.2) / 0.5);
    if (tt > 0) {
      ctx.save();
      ctx.globalAlpha = tt;
      const fs2 = Math.max(26, Math.min(64, W * 0.06));
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, H * 0.4 - fs2, W, fs2 * 2.1);
      ctx.font = 'italic ' + fs2 + 'px "Russo One",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff'; ctx.fillText('TUNING ATELYE', W / 2 + (1 - tt) * 60, H * 0.4 - fs2 * 0.1);
      ctx.font = '700 ' + Math.round(fs2 * 0.32) + 'px "Exo 2",sans-serif'; ctx.fillStyle = '#ffb31a';
      ctx.fillText('Xush kelibsiz! Mashinangiz ko\'targichda', W / 2, H * 0.4 + fs2 * 0.7);
      ctx.restore();
    }
    // qorong'ilikdan chiqish / kirish
    const fade = Math.max(1 - t / 0.4, ease((t - (DUR - 0.35)) / 0.35));
    if (fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + fade + ')'; ctx.fillRect(0, 0, W, H); }
  }

  function finish() {
    cancelAnimationFrame(raf); raf = 0; clearTimeout(guard);
    document.getElementById('cutscene').hidden = true;
    DR.Audio.engineStop();
    const cb = done; done = null;
    if (cb) cb();
  }

  DR.Cutscene = {
    play(owned, cb) {
      done = cb;
      const wrap = document.getElementById('cutscene'), cv = document.getElementById('cut-canvas');
      wrap.hidden = false;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = wrap.clientWidth, H = wrap.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      const ctx = cv.getContext('2d');
      startT = performance.now();
      DR.Audio.engineStart(); DR.Audio.engineSet(0.15, 0.2);
      setTimeout(() => raf && DR.Audio.shutter(0.8), 700);
      setTimeout(() => raf && DR.Audio.shutter(0.5), 2750);
      const loop = now => {
        const t = (now - startT) / 1000;
        if (t >= DUR) return finish();
        DR.Audio.engineSet(t > 1 && t < 2.6 ? 0.3 - (t - 1) * 0.1 : 0.12, t > 1 && t < 2.2 ? 0.6 : 0.1);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        frame(ctx, W, H, t, owned);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      clearTimeout(guard);
      guard = setTimeout(() => { if (raf) finish(); }, DUR * 1000 + 600);
    },
    skip() { if (raf) finish(); }
  };
})();
