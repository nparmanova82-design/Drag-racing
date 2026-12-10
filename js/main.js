/* Ishga tushirish: sessiyani tiklash, kirish ekrani foni, PWA */
(function () {
  'use strict';
  const DR = window.DR;
  const $ = id => document.getElementById(id);
  let bgRaf = 0;

  /* Kirish ekrani foni: tungi trassada ikki mashina uchib o'tadi */
  function bgLoop() {
    cancelAnimationFrame(bgRaf);
    const cv = $('bg-canvas');
    const a = DR.Game.randomLook(DR.makeOwnedCar('afsona'));
    const b = DR.Game.randomLook(DR.makeOwnedCar('lochin'));
    a.look.paint = '#ff3b30'; a.look.neon = '#ff3b30';
    b.look.paint = '#f2f2f2'; b.look.neon = '#4cc9ff';
    let cam = 0, last = performance.now(), t = 0;
    const step = now => {
      if (DR.UI.current() !== 'auth') { bgRaf = 0; return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const L = DR.Scene.layout(W, H);
      L.anchorFront = L.anchor + DR.carLenPx(a, L.ppm);
      cam += dt * 42;
      const loopLen = 1400;
      const cx = cam % loopLen;
      DR.Scene.drawTrack(ctx, L, { camX: cx, t, speed: 42, dist: 402 });
      const lb = DR.carLenPx(b, L.ppm * L.kFar);
      const bx = cx + 6 + Math.sin(t * 0.7) * 4;
      DR.drawCar(ctx, b, DR.Scene.sx(L, cx, bx, L.kFar) - lb, L.farY, lb, { lights: true, wheelA: t * 130, flame: Math.random() < 0.04 ? 1 : 0 });
      const la = DR.carLenPx(a, L.ppm);
      DR.drawCar(ctx, a, L.anchorFront - la, L.nearY, la, { lights: true, wheelA: t * 130 });
      DR.Scene.drawForeground(ctx, L, cx, 42, 402);
      ctx.fillStyle = 'rgba(8,9,12,.45)'; ctx.fillRect(0, 0, W, H);
      bgRaf = requestAnimationFrame(step);
    };
    bgRaf = requestAnimationFrame(step);
  }

  document.addEventListener('screen', e => { if (e.detail === 'auth' && !bgRaf) bgLoop(); });

  function boot() {
    DR.fillIcons(document);
    $('page-back').onclick = () => DR.Menus.hub();
    // Garajga kirish videosini o'tkazib yuborish tugmasi
    $('cut-skip').onclick = () => DR.Cutscene.skip();
    const k = DR.Auth.restore();
    if (k) DR.Menus.enter(false); else DR.AuthUI.open();
    // Shriftlar yuklangach kanvaslarni qayta chizish
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (DR.UI.current() === 'hub') DR.Menus.hubInfo(); });
    // Sahifa yopilishidan oldin saqlash
    window.addEventListener('pagehide', () => DR.Save.persist());
    // PWA (faqat https/localhost da va sandbox bo'lmasa)
    try {
      if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.self === window.top) {
        navigator.serviceWorker.register('sw.js').catch(() => {});
      }
    } catch (e) { /* */ }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
