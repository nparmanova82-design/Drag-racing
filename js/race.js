/* Poyga boshqaruvchisi: start chiroqlari, gaz/start, uzatma, nitro, HUD */
(function () {
  'use strict';
  const DR = window.DR;
  const Ph = () => DR.Phys;
  const SUB = 1 / 120;

  let cfg, cv, ctx, W, H, dpr, L, raf = 0, last = 0, acc = 0;
  let me, opp, oppAI, meOwned, oppOwned;
  let phase, phaseT, lights, gasDown, revU, greenAt, clock, reactT, oppReact, oppLaunched;
  let msgs, parts, shake, flameMe, flameOpp, paused, ended, endT, meFin, oppFin, launchType, bound = false, rotateShown = false;
  let netSnap = null, netT = 0, netSent = false, netWait = 0, netFs = false;

  const $ = id => document.getElementById(id);
  const kmh = v => Math.round(v * 3.6);

  function msg(text, color, big) { msgs.push({ text, color: color || '#fff', t: 0, big: !!big }); if (msgs.length > 3) msgs.shift(); }

  function resize() {
    const sec = $('scr-race');
    W = sec.clientWidth; H = sec.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    L = DR.Scene.layout(W, H);
    if (meOwned) L.anchorFront = L.anchor + DR.carLenPx(meOwned, L.ppm);
  }

  /* ---------- kiritish ---------- */
  function setGas(v) { gasDown = v; $('r-gas').classList.toggle('down', v); }
  function actShift() {
    if (paused || ended) return;
    DR.Audio.init();
    if (phase === 'stage' || phase === 'count') return falseStart();
    if (phase === 'go' && !me.launched) {
      launchType = Ph().launch(me, revU);
      reactT = clock - greenAt;
      shake = 6;
      DR.Audio.vibrate(30);
      if (launchType === 'perfect') msg('MUKAMMAL START!', '#35e07a', true);
      else if (launchType === 'spin') msg('Shinalar sirpandi!', '#ffb31a', true);
      else msg("Dvigatel bo'g'ildi!", '#ff6b62', true);
      msg('Reaksiya ' + reactT.toFixed(3) + ' s', reactT < 0.25 ? '#35e07a' : '#fff');
      phase = 'run';
      $('r-gas').hidden = true;
      $('r-shift').querySelector('b').textContent = 'UZATMA';
      return;
    }
    if (phase === 'run' && me.launched && !meFin) {
      const q = Ph().shift(me);
      if (!q) return;
      DR.Audio.shift(); DR.Audio.vibrate(15);
      flameMe = 0.3;
      if (q === 'perfect') { msg('MUKAMMAL!', '#35e07a'); DR.Audio.backfire(); }
      else if (q === 'good') msg('YAXSHI', '#4cc9ff');
      else if (q === 'early') msg('ERTA', '#ffb31a');
      else msg('KECH', '#ff6b62');
      $('r-shift').classList.add('down'); setTimeout(() => $('r-shift').classList.remove('down'), 90);
    }
  }
  function actNitro() {
    if (paused || ended || phase !== 'run' || !me.launched || meFin) return;
    if (me.nos > 0 && !me.nosOn) {
      me.nosOn = true; shake = 5;
      DR.Audio.nitro(true); DR.Audio.vibrate(40);
      msg('NITRO!', '#4cc9ff', true);
    }
  }
  function falseStart() {
    lights.red = true;
    msg('FALSTART!', '#ff3b30', true);
    DR.Audio.error();
    if (cfg.net) {
      netFs = true; phase = 'fs'; netWait = clock;
      cfg.net.fin({ fs: true });
      return;
    }
    finish({ falseStart: true });
  }

  function onKey(e) {
    if (!cfg || $('scr-race').classList.contains('on') === false) return;
    const k = e.code;
    if (e.type === 'keydown') {
      if (k === 'ArrowUp' || k === 'KeyW') { setGas(true); e.preventDefault(); }
      else if (!e.repeat && (k === 'Space' || k === 'ArrowRight' || k === 'KeyD' || k === 'Enter')) { actShift(); e.preventDefault(); }
      else if (!e.repeat && (k === 'KeyN' || k === 'ShiftLeft' || k === 'ShiftRight')) { actNitro(); e.preventDefault(); }
      else if (!e.repeat && (k === 'Escape' || k === 'KeyP')) pause();
    } else if (k === 'ArrowUp' || k === 'KeyW') setGas(false);
  }

  function bind() {
    if (bound) return;
    bound = true;
    const gas = $('r-gas'), sh = $('r-shift'), nos = $('r-nos');
    const down = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* */ } fn(); });
    down(gas, () => { DR.Audio.init(); setGas(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => gas.addEventListener(ev, () => setGas(false)));
    down(sh, actShift);
    down(nos, actNitro);
    $('r-pause').addEventListener('click', pause);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('resize', () => { if (cfg) resize(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && cfg && !ended && !cfg.net) pause(); });
    ['contextmenu', 'selectstart'].forEach(ev => $('scr-race').addEventListener(ev, e => e.preventDefault()));
  }

  function pause() {
    if (!cfg || ended || paused) return;
    if (cfg.net) {
      DR.UI.modal({
        title: 'Onlayn poyga',
        html: "<p>Onlayn poyga to'xtamaydi. Chiqsangiz mag'lubiyat hisoblanadi.</p>",
        buttons: [
          { label: 'Davom etish', cls: 'primary' },
          { label: "Chiqish (mag'lubiyat)", cls: 'ghost', onClick: () => { if (!netSent) cfg.net.fin({ fs: true }); netSent = true; finish({ quit: true }); } }
        ]
      });
      return;
    }
    paused = true; setGas(false);
    DR.Audio.engineSet(0, 0); DR.Audio.nitro(false);
    DR.UI.modal({
      title: 'Pauza',
      html: '<p>Poyga to\'xtatildi.</p>',
      buttons: [
        { label: 'Davom etish', cls: 'primary', onClick: () => { paused = false; last = performance.now(); } },
        { label: 'Chiqish (mag\'lubiyat)', cls: 'ghost', onClick: () => { paused = false; finish({ quit: true }); } }
      ],
      noClose: true
    });
  }

  /* ---------- poyga tugashi ---------- */
  function finish(extra) {
    if (ended) return;
    ended = true; endT = 0;
    DR.Audio.nitro(false);
    const res = {
      falseStart: !!(extra && extra.falseStart), quit: !!(extra && extra.quit),
      react: reactT, et: meFin ? meFin.et : null, playerTime: meFin ? meFin.total : null,
      oppTime: oppFin ? oppFin.total : null, top: me.top, t100: me.t100,
      perfect: me.perfect, shifts: me.shifts, launch: launchType
    };
    if (opp && !oppFin && meFin) res.oppTime = clock - greenAt + Math.max(0, cfg.dist - opp.x) / Math.max(5, opp.v);
    res.win = !res.falseStart && !res.quit && !!meFin && (!opp || res.playerTime < res.oppTime);
    if (cfg.net) {
      const m = extra && extra.net;
      res.falseStart = netFs;
      res.win = !!(m && m.winner && m.winner === DR.Net.id) && !res.quit;
      const ot = m && m.times && m.times[cfg.net.oppId];
      res.oppTime = ot && ot.total != null ? ot.total : null;
      res.oppFalse = !!(ot && ot.fs);
      res.forfeit = !!(m && m.forfeit && m.forfeit === cfg.net.oppId);
      res.noResult = !m && !res.quit;
    }
    setTimeout(() => {
      stop();
      DR.Audio.engineStop();
      if (res.win || (!opp && meFin)) DR.Audio.win(); else DR.Audio.lose();
      cfg.onEnd(res);
    }, res.falseStart || res.quit ? 1100 : 1600);
  }

  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    setGas(false);
  }

  /* ---------- yangilash ---------- */
  function update(dt) {
    phaseT += dt; clock += dt;
    msgs.forEach(m => (m.t += dt));
    msgs = msgs.filter(m => m.t < 1.3);
    shake *= Math.pow(0.02, dt);
    flameMe = Math.max(0, flameMe - dt); flameOpp = Math.max(0, flameOpp - dt);

    if (phase === 'intro' && phaseT > 1.9) { phase = 'stage'; phaseT = 0; lights.stage = true; DR.Audio.beep(false); msg('GAZni bosib turing', '#fff'); }
    else if (phase === 'stage' && (cfg.net ? clock >= greenAt - 1.5 : phaseT > 1.3)) { phase = 'count'; phaseT = 0; if (!cfg.net) greenAt = clock + 1.0 + 0.3 + Math.random() * 0.6; }
    else if (phase === 'count') {
      const n = Math.min(3, 1 + Math.floor(phaseT / 0.5));
      if (n !== lights.amber) { lights.amber = n; DR.Audio.beep(false); }
      if (clock >= greenAt) { phase = 'go'; phaseT = 0; lights.green = true; DR.Audio.beep(true); $('r-shift').classList.add('ready'); msg('START!', '#35e07a', true); }
    }
    if (phase === 'go' && phaseT > 12) { if (cfg.net && !netSent) { netSent = true; cfg.net.fin({ fs: true }); } finish({ quit: true }); }
    if (cfg.net && netWait && !ended && clock - netWait > 35) finish({});

    // start oldidan gaz
    if (!me.launched) {
      const sp = me.sp;
      revU += (gasDown ? 0.62 : -0.75) * dt;
      if (revU >= 1) revU = 0.965;
      revU = Math.max(sp.idle / sp.redline, revU);
      me.rpm = revU * sp.redline * (1 + (Math.random() - 0.5) * 0.01);
      DR.Audio.engineSet(revU, gasDown ? 1 : 0.2);
    } else {
      $('r-shift').classList.remove('ready');
      DR.Audio.engineSet(Math.min(1, me.rpm / me.sp.redline), me.shiftT > 0 || meFin ? 0.25 : 1);
      if (!me.nosOn) DR.Audio.nitro(false);
    }

    // raqib
    if (opp && !cfg.net && !oppLaunched && phase !== 'intro' && phase !== 'stage' && phase !== 'count' && greenAt != null && clock >= greenAt + oppReact) {
      oppLaunched = true;
      Ph().launch(opp, Ph().aiLaunchU(opp.sp, oppAI));
    }

    // fizika
    acc += dt;
    while (acc >= SUB) {
      acc -= SUB;
      if (me.launched) Ph().step(me, SUB);
      if (opp && opp.launched && !cfg.net) {
        if (Ph().aiControl(opp, oppAI)) flameOpp = 0.25;
        Ph().step(opp, SUB);
      }
      if (me.launched && !meFin && me.x >= cfg.dist) {
        const over = (me.x - cfg.dist) / Math.max(1, me.v);
        meFin = { et: me.t - over, total: reactT + me.t - over };
        me.coast = true;
      }
      if (opp && !cfg.net && opp.launched && !oppFin && opp.x >= cfg.dist) {
        const over = (opp.x - cfg.dist) / Math.max(1, opp.v);
        oppFin = { total: oppReact + opp.t - over };
        opp.coast = true;
        if (!meFin) msg('Raqib marraga yetdi!', '#ff6b62');
      }
    }
    if (meFin && !ended) {
      if (!cfg.net) finish();
      else if (!netSent) {
        netSent = true; netWait = clock;
        cfg.net.fin({ total: meFin.total, et: meFin.et, react: reactT, top: me.top });
      }
    }

    // onlayn: o'z holatini yuborish va raqib holatini silliq ko'rsatish
    if (cfg.net) {
      netT += dt;
      if (netT > 0.066) { netT = 0; cfg.net.state({ x: +me.x.toFixed(2), v: +me.v.toFixed(2), g: me.gear, n: me.nosOn, l: me.launched, c: me.coast }); }
      if (netSnap && opp) {
        const age = Math.min(0.35, (performance.now() - netSnap.at) / 1000);
        const target = netSnap.x + netSnap.v * age;
        opp.x += (target - opp.x) * Math.min(1, dt * 12);
        opp.v = netSnap.v; opp.launched = netSnap.l; opp.coast = netSnap.c;
        if (netSnap.g !== opp.gear) { opp.gear = netSnap.g; flameOpp = 0.25; }
        opp.nosOn = netSnap.n;
        opp.wheelA += (opp.v / Ph().R) * dt;
        opp.top = Math.max(opp.top, opp.v);
      }
    }

    // tutun zarrachalari
    const smoke = (s, k, col) => {
      if (!s.launched) return;
      if ((s.spin || (s.lm.t > 0 && s.lm.type === 'spin')) && Math.random() < 0.9)
        for (let i = 0; i < 2; i++) parts.push({ x: s.x - 3.4 + Math.random() * 0.6, k, y: 0, vx: -1 - Math.random() * 2, vy: -1 - Math.random() * 2, r: 0.4, life: 0, max: 1.2 + Math.random(), col });
    };
    smoke(me, 1, meOwned.look.smoke);
    if (opp) smoke(opp, L.kFar, oppOwned.look.smoke);
    parts.forEach(p => { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 1.6; });
    parts = parts.filter(p => p.life < p.max);
    if (parts.length > 260) parts.splice(0, parts.length - 260);
  }

  /* ---------- chizish ---------- */
  function drawParts(k) {
    parts.forEach(p => {
      if (p.k !== k) return;
      const x = DR.Scene.sx(L, me.x, p.x, k), y = (k === 1 ? L.nearY : L.farY) + p.y * L.ppm * k - 4;
      const a = 0.45 * (1 - p.life / p.max);
      ctx.fillStyle = DR.Color.rgba(p.col || '#ffffff', a);
      ctx.beginPath(); ctx.arc(x, y, p.r * L.ppm * k, 0, Math.PI * 2); ctx.fill();
    });
  }

  function drawTach(cx, cy, R) {
    const sp = me.sp, maxR = Math.ceil(sp.redline / 1000 + 0.6) * 1000;
    const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, ang = r => a0 + (r / maxR) * (a1 - a0);
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy - R * 0.3, R * 0.1, cx, cy, R);
    g.addColorStop(0, 'rgba(40,44,54,.92)'); g.addColorStop(1, 'rgba(10,11,14,.92)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.stroke();
    // qizil zona
    ctx.lineWidth = R * 0.09;
    ctx.strokeStyle = 'rgba(255,59,48,.85)'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.84, ang(sp.redline), a1); ctx.stroke();
    if (!me.launched) {
      ctx.strokeStyle = '#35e07a'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.84, ang(sp.lz[0] * sp.redline), ang(sp.lz[1] * sp.redline)); ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(76,201,255,.8)'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.84, ang(0.93 * sp.redline), ang(sp.redline)); ctx.stroke();
    }
    // shkalalar
    ctx.fillStyle = '#cfd3da'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = Math.round(R * 0.13) + 'px "Russo One",sans-serif';
    for (let r = 0; r <= maxR; r += 500) {
      const a = ang(r), big = r % 1000 === 0;
      ctx.strokeStyle = r >= sp.redline ? '#ff6b62' : 'rgba(255,255,255,.7)'; ctx.lineWidth = big ? 2.5 : 1.2;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * (big ? 0.68 : 0.73), cy + Math.sin(a) * R * (big ? 0.68 : 0.73)); ctx.lineTo(cx + Math.cos(a) * R * 0.78, cy + Math.sin(a) * R * 0.78); ctx.stroke();
      if (big) ctx.fillText(r / 1000, cx + Math.cos(a) * R * 0.55, cy + Math.sin(a) * R * 0.55);
    }
    // strelka
    const na = ang(Math.min(maxR, me.rpm));
    ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = Math.max(2.5, R * 0.035); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - Math.cos(na) * R * 0.12, cy - Math.sin(na) * R * 0.12); ctx.lineTo(cx + Math.cos(na) * R * 0.8, cy + Math.sin(na) * R * 0.8); ctx.stroke();
    ctx.fillStyle = '#16181d'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = Math.round(R * 0.24) + 'px "Russo One",sans-serif';
    ctx.fillText(me.launched ? String(me.gear + 1) : 'N', cx, cy + 1);
    ctx.font = Math.round(R * 0.2) + 'px "Russo One",sans-serif';
    ctx.fillText(kmh(me.v), cx, cy + R * 0.48);
    ctx.fillStyle = '#9aa1ad'; ctx.font = '600 ' + Math.round(R * 0.1) + 'px "Exo 2",sans-serif';
    ctx.fillText('km/soat', cx, cy + R * 0.66);
    // shift chiroqlari
    const u = me.rpm / sp.redline, th = [0.8, 0.85, 0.89, 0.93, 0.97], cols = ['#35e07a', '#35e07a', '#ffb31a', '#ffb31a', '#ff3b30'];
    const blink = me.launched && u >= 0.93 && me.shiftT <= 0 && me.gear < sp.ratios.length - 1 && Math.floor(clock * 14) % 2 === 0;
    for (let i = 0; i < 5; i++) {
      const x = cx + (i - 2) * R * 0.28, y = cy - R - R * 0.16;
      const on = me.launched ? u >= th[i] : false;
      ctx.fillStyle = blink ? '#9fe6ff' : on ? cols[i] : 'rgba(255,255,255,.1)';
      if (on || blink) { ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12; }
      ctx.beginPath(); ctx.arc(x, y, R * 0.09, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  let accCol = '#ff3b30';
  function drawHUD() {
    const safeT = 8;
    // progress chizig'i
    const pw = L.portrait ? W - 40 : Math.min(W * 0.46, 480), px = (W - pw) / 2, py = L.portrait ? safeT + 82 : safeT + 18;
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(px - 10, py - 12, pw + 20, 24);
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(px, py - 1.5, pw, 3);
    const dot = (x, col, label, up) => {
      const X = px + Math.min(1, Math.max(0, x / cfg.dist)) * pw;
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X, py, 6, 0, Math.PI * 2); ctx.fill();
      ctx.font = '700 10px "Exo 2",sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(label, X, up ? py - 9 : py + 18);
    };
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(px - 10, py - 22, pw + 20, 10);
    ctx.fillStyle = '#fff'; ctx.fillRect(px + pw - 2, py - 9, 4, 18);
    if (opp) dot(opp.x, '#e8e8e8', 'RAQIB', true);
    dot(me.x, accCol, 'SIZ');
    // vaqt
    const tx = 66;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const tt = greenAt != null && clock > greenAt ? (meFin ? meFin.total : clock - greenAt) : 0;
    ctx.fillStyle = '#fff'; ctx.font = Math.round(Math.max(20, Math.min(32, W * 0.03))) + 'px "Russo One",sans-serif';
    ctx.fillText(tt.toFixed(3), tx, safeT + 30);
    ctx.font = '600 13px "Exo 2",sans-serif'; ctx.fillStyle = '#9aa1ad';
    ctx.fillText((cfg.dist === 402 ? '1/4 mil' : '1/2 mil') + (reactT != null ? '  ·  reaksiya ' + reactT.toFixed(3) : ''), tx, safeT + 48);
    // raqib nomi
    ctx.textAlign = 'right';
    if (opp) {
      ctx.fillStyle = '#fff'; ctx.font = '700 15px "Exo 2",sans-serif'; ctx.fillText(cfg.oppName || 'Raqib', W - 14, safeT + 26);
      ctx.fillStyle = '#9aa1ad'; ctx.font = '600 13px "Exo 2",sans-serif'; ctx.fillText(DR.carById(oppOwned.id).name, W - 14, safeT + 44);
      const gap = opp.x - me.x, oppSX = DR.Scene.sx(L, me.x, opp.x, L.kFar);
      if (oppLaunched && (oppSX > W + 10 || oppSX < 0)) {
        ctx.font = '16px "Russo One",sans-serif'; ctx.fillStyle = gap > 0 ? '#ff6b62' : '#35e07a';
        ctx.textAlign = gap > 0 ? 'right' : 'left';
        ctx.fillText((gap > 0 ? '+' : '') + gap.toFixed(1) + ' m ' + (gap > 0 ? '▶' : ''), gap > 0 ? W - 14 : 70, L.farY - 30);
      }
    } else if (cfg.record) {
      ctx.fillStyle = '#ffb31a'; ctx.font = '700 15px "Exo 2",sans-serif'; ctx.fillText('Rekord: ' + cfg.record.toFixed(3) + ' s', W - 14, safeT + 26);
    }
    // katta start chiroqlari
    if (!me.launched || phaseT < 0.6) {
      const r = Math.max(10, Math.min(18, W * 0.016)), cx = W / 2, cy = py + 46;
      const cl = [lights.stage ? '#fff' : '#333', lights.amber >= 1 ? '#ffb31a' : '#3d2e12', lights.amber >= 2 ? '#ffb31a' : '#3d2e12', lights.amber >= 3 ? '#ffb31a' : '#3d2e12', lights.red ? '#ff2a2a' : lights.green ? '#35e07a' : '#123a22'];
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(cx - r * 6.4, cy - r * 1.5, r * 12.8, r * 3);
      cl.forEach((c, i) => { ctx.fillStyle = c; if (c.length === 7 && c !== '#3d2e12' && c !== '#123a22') { ctx.shadowColor = c; ctx.shadowBlur = 16; } ctx.beginPath(); ctx.arc(cx + (i - 2) * r * 2.5, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; });
    }
    // tachometr
    const R = L.portrait ? Math.max(60, Math.min(110, W * 0.2)) : Math.max(54, Math.min(118, Math.min(W, H) * 0.16));
    const cy = L.portrait ? Math.min(H - R - 150, L.bottom + R + 34) : H - R - 16;
    drawTach(W / 2, cy, R);
    // xabarlar
    msgs.forEach((m, i) => {
      const a = m.t < 0.15 ? m.t / 0.15 : Math.max(0, 1 - (m.t - 0.8) / 0.5);
      const sc = m.t < 0.15 ? 0.7 + m.t * 2 : 1;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, (L.portrait ? H * 0.12 : H * 0.24) + i * 34); ctx.scale(sc, sc);
      ctx.textAlign = 'center'; ctx.fillStyle = m.color;
      ctx.font = (m.big ? Math.round(Math.max(24, Math.min(44, W * 0.04))) : 22) + 'px "Russo One",sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 8;
      ctx.fillText(m.text, 0, 0); ctx.restore();
    });
    // VS banner
    if (phase === 'intro') {
      const a = Math.min(1, phaseT * 3) * Math.min(1, (1.9 - phaseT) * 3);
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(0, H * 0.34, W, 96);
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffb31a'; ctx.font = '40px "Russo One",sans-serif';
      ctx.fillText(opp ? 'VS' : 'VAQTGA QARSHI', W / 2, H * 0.34 + 50);
      ctx.font = '700 17px "Exo 2",sans-serif'; ctx.fillStyle = '#fff';
      ctx.textAlign = 'right'; ctx.fillText(DR.Save.data.name + ' · ' + DR.carById(meOwned.id).name, W / 2 - 50, H * 0.34 + 46);
      if (opp) { ctx.textAlign = 'left'; ctx.fillText((cfg.oppName || 'Raqib') + ' · ' + DR.carById(oppOwned.id).name, W / 2 + 50, H * 0.34 + 46); }
      ctx.textAlign = 'center'; ctx.font = '600 13px "Exo 2",sans-serif'; ctx.fillStyle = '#9aa1ad';
      ctx.fillText(cfg.title || '', W / 2, H * 0.34 + 80);
      ctx.restore();
    }
    if (cfg.net && netWait && !ended) {
      ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(W / 2 - 170, H * 0.36 - 26, 340, 40);
      ctx.fillStyle = '#ffb31a'; ctx.font = '700 17px "Exo 2",sans-serif';
      ctx.fillText('Raqib natijasi kutilmoqda' + '...'.slice(0, 1 + (Math.floor(clock * 3) % 3)), W / 2, H * 0.36);
    }
    if ((phase === 'stage' || phase === 'count') && !L.portrait) {
      ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '600 15px "Exo 2",sans-serif';
      ctx.fillText('GAZ ni bosib turing — strelka yashil zonada bo\'lsin. Yashil chiroqda START bosing!', W / 2, H * 0.32);
    }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    if (shake > 0.2) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    const camX = me.x;
    DR.Scene.drawTrack(ctx, L, { camX, t: clock, speed: me.v, dist: cfg.dist });
    if (opp) {
      drawParts(L.kFar);
      const len = DR.carLenPx(oppOwned, L.ppm * L.kFar);
      const x = DR.Scene.sx(L, camX, opp.x, L.kFar) - len;
      if (x < W + 50 && x + len > -50)
        DR.drawCar(ctx, oppOwned, x, L.farY, len, { wheelA: opp.wheelA, flame: opp.nosOn ? 1 : flameOpp > 0 ? 0.7 : 0, nos: opp.nosOn, lights: true, brake: opp.coast });
    }
    DR.Scene.drawTree(ctx, L, camX, lights);
    drawParts(1);
    const len = DR.carLenPx(meOwned, L.ppm);
    const bob = me.launched && me.a > 3 && me.gear === 0 ? -Math.min(4, me.a * 0.3) : 0;
    DR.drawCar(ctx, meOwned, L.anchorFront - len, L.nearY, len, {
      wheelA: me.wheelA, flame: me.nosOn ? 1 : flameMe > 0 ? 0.8 : 0, nos: me.nosOn, lights: true, brake: me.coast, lift: bob
    });
    DR.Scene.drawForeground(ctx, L, camX, me.v, cfg.dist);
    ctx.restore();
    if (L.bottom < H) {
      const bg = ctx.createLinearGradient(0, L.bottom, 0, H);
      bg.addColorStop(0, '#1b1d23'); bg.addColorStop(1, '#0b0c0f');
      ctx.fillStyle = bg; ctx.fillRect(0, L.bottom, W, H - L.bottom);
      ctx.fillStyle = 'rgba(255,179,26,.6)'; ctx.fillRect(0, L.bottom, W, 3);
    }
    if (me.nosOn) {
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
      g.addColorStop(0, 'rgba(76,201,255,0)'); g.addColorStop(1, 'rgba(76,201,255,.22)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    drawHUD();
    const nb = $('r-nos');
    nb.style.setProperty('--n', (me.nos / me.sp.nosTime).toFixed(3));
    nb.classList.toggle('on', me.nosOn);
    nb.classList.toggle('empty', me.nos <= 0);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(1 / 20, (now - last) / 1000);
    last = now;
    if (paused) return;
    update(dt);
    draw();
  }

  DR.Race = {
    start(c) {
      cfg = c;
      bind();
      DR.UI.show('race');
      cv = $('race-canvas'); ctx = cv.getContext('2d');
      meOwned = DR.Game.activeCar();
      me = Ph().create(Ph().spec(meOwned));
      opp = null; oppFin = null; meFin = null;
      if (c.opponent) {
        oppOwned = c.opponent.owned; oppAI = c.opponent.ai;
        opp = Ph().create(c.opponent.spec);
        oppReact = oppAI ? oppAI.react : 0;
      }
      oppLaunched = false;
      netSnap = null; netT = 0; netSent = false; netWait = 0; netFs = false;
      phase = 'intro'; phaseT = 0; clock = 0; greenAt = c.net ? c.net.green : null; reactT = null; launchType = null;
      lights = { stage: false, amber: 0, green: false, red: false };
      gasDown = false; revU = me.sp.idle / me.sp.redline; msgs = []; parts = []; shake = 0; flameMe = 0; flameOpp = 0;
      paused = false; ended = false; acc = 0;
      $('r-gas').hidden = false;
      $('r-shift').querySelector('b').textContent = 'START';
      $('r-shift').classList.remove('ready');
      resize();
      accCol = getComputedStyle(document.body).getPropertyValue('--acc').trim() || '#ff3b30';
      DR.Audio.init(); DR.Audio.engineStart();
      if (!rotateShown && window.innerHeight > window.innerWidth && window.innerWidth < 700) {
        rotateShown = true;
        $('rotate').hidden = false;
        paused = !c.net; // onlayn poyga to'xtamaydi
        $('rotate-ok').onclick = () => { $('rotate').hidden = true; paused = false; last = performance.now(); };
        const onRot = () => { if (window.innerWidth > window.innerHeight) { $('rotate').hidden = true; paused = false; last = performance.now(); window.removeEventListener('resize', onRot); } };
        window.addEventListener('resize', onRot);
      }
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    },
    active() { return !!raf; },
    debug() { return { me, opp, phase, lights, revU }; },
    netState(m) { if (cfg && cfg.net) netSnap = { x: +m.x || 0, v: +m.v || 0, g: m.g | 0, n: !!m.n, l: !!m.l, c: !!m.c, at: performance.now() }; },
    netOppFin(m) { if (cfg && cfg.net && !ended) msg(m.fs ? 'Raqib falstart qildi!' : 'Raqib marraga yetdi!', m.fs ? '#35e07a' : '#ff6b62'); },
    netResult(m) { if (cfg && cfg.net && !ended) finish({ net: m }); }
  };
})();
