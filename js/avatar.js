/* Haydovchi qiyofasi (o'g'il bola / qiz bola) — kanvasda chiziladi */
(function () {
  'use strict';
  const DR = window.DR;
  const SKIN = ['#f5d6b8', '#e3b48c', '#c68a5e', '#8d5a3b'];
  const HAIR = ['#1d1612', '#4a2c1a', '#8a5a2b', '#d9b26a', '#b3261e'];
  DR.SUITS = ['#ff3b30', '#ff4fa0', '#2f6fdc', '#35e07a', '#ffb31a', '#16181d', '#7a2cff', '#f2f2f2'];

  /* Har bir jins uchun 4 tayyor qiyofa */
  DR.AVATAR_PRESETS = {
    m: [{ skin: 1, hair: 0, style: 0 }, { skin: 0, hair: 2, style: 1 }, { skin: 2, hair: 0, style: 2 }, { skin: 3, hair: 1, style: 3 }],
    f: [{ skin: 0, hair: 1, style: 0 }, { skin: 1, hair: 0, style: 1 }, { skin: 2, hair: 4, style: 2 }, { skin: 0, hair: 3, style: 3 }]
  };

  DR.drawAvatar = function (ctx, size, av, gender, bg) {
    const u = size / 100, D = DR.Color;
    const skin = SKIN[av.skin || 0], hair = HAIR[av.hair || 0], suit = av.suit || (gender === 'f' ? '#ff4fa0' : '#ff3b30');
    ctx.save();
    ctx.clearRect(0, 0, size, size);
    ctx.scale(u, u);
    ctx.beginPath(); ctx.arc(50, 50, 50, 0, Math.PI * 2); ctx.clip();
    const g = ctx.createRadialGradient(50, 30, 5, 50, 50, 70);
    g.addColorStop(0, bg || (gender === 'f' ? '#5a2346' : '#4a1d1a'));
    g.addColorStop(1, '#0d0e11');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 100, 100);
    // start chiroqlari foni
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(12 + i * 19, 12, 5, 0, Math.PI * 2); ctx.fill(); }

    const f = gender === 'f', st = av.style || 0;
    // orqa soch (qizlar)
    ctx.fillStyle = hair;
    if (f && st === 0) { ctx.beginPath(); ctx.moveTo(30, 40); ctx.quadraticCurveTo(26, 78, 34, 86); ctx.lineTo(66, 86); ctx.quadraticCurveTo(74, 78, 70, 40); ctx.closePath(); ctx.fill(); }
    if (f && st === 1) { ctx.beginPath(); ctx.moveTo(64, 30); ctx.quadraticCurveTo(86, 36, 80, 62); ctx.quadraticCurveTo(76, 78, 70, 82); ctx.quadraticCurveTo(76, 60, 66, 40); ctx.closePath(); ctx.fill(); }
    if (f && st === 2) { ctx.beginPath(); ctx.moveTo(31, 38); ctx.quadraticCurveTo(28, 62, 34, 66); ctx.lineTo(66, 66); ctx.quadraticCurveTo(72, 62, 69, 38); ctx.closePath(); ctx.fill(); }
    if (f && st === 3) { ctx.beginPath(); ctx.arc(50, 20, 10, 0, Math.PI * 2); ctx.fill(); }

    // kombinezon
    const sg = ctx.createLinearGradient(0, 70, 0, 100);
    sg.addColorStop(0, D.light(suit, 0.15)); sg.addColorStop(1, D.dark(suit, 0.35));
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(10, 100); ctx.quadraticCurveTo(14, 74, 50, 71); ctx.quadraticCurveTo(86, 74, 90, 100); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.moveTo(20, 84); ctx.lineTo(34, 76); ctx.lineTo(36, 80); ctx.lineTo(23, 88); ctx.fill();
    ctx.beginPath(); ctx.moveTo(80, 84); ctx.lineTo(66, 76); ctx.lineTo(64, 80); ctx.lineTo(77, 88); ctx.fill();
    ctx.fillStyle = D.dark(suit, 0.5); ctx.fillRect(49, 74, 2, 26);
    ctx.fillStyle = '#16181d'; ctx.beginPath(); ctx.moveTo(40, 70); ctx.lineTo(60, 70); ctx.lineTo(57, 76); ctx.lineTo(43, 76); ctx.fill();

    // bo'yin va bosh
    ctx.fillStyle = D.dark(skin, 0.12); ctx.fillRect(43, 56, 14, 16);
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(33, 46, 3.5, 5, 0, 0, Math.PI * 2); ctx.ellipse(67, 46, 3.5, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(50, 43, 17, 20, 0, 0, Math.PI * 2); ctx.fill();
    // ko'zlar
    ctx.fillStyle = '#1b1410';
    ctx.beginPath(); ctx.ellipse(43, 46, 2.2, f ? 2.8 : 2.4, 0, 0, Math.PI * 2); ctx.ellipse(57, 46, 2.2, f ? 2.8 : 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(43.8, 45, 0.8, 0, Math.PI * 2); ctx.arc(57.8, 45, 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = D.dark(hair, 0.1); ctx.lineCap = 'round';
    ctx.lineWidth = f ? 1.2 : 2;
    ctx.beginPath(); ctx.moveTo(39, 40.5); ctx.quadraticCurveTo(43, 38.6, 46.5, 40); ctx.moveTo(53.5, 40); ctx.quadraticCurveTo(57, 38.6, 61, 40.5); ctx.stroke();
    if (f) {
      ctx.strokeStyle = '#1b1410'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(40.5, 44.2); ctx.lineTo(39, 43); ctx.moveTo(59.5, 44.2); ctx.lineTo(61, 43); ctx.stroke();
      ctx.fillStyle = 'rgba(255,110,130,.25)';
      ctx.beginPath(); ctx.arc(39, 52, 3.5, 0, Math.PI * 2); ctx.arc(61, 52, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = D.dark(skin, 0.3); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(50, 48); ctx.lineTo(49, 52.5); ctx.lineTo(51, 52.8); ctx.stroke();
    ctx.strokeStyle = f ? '#c2405a' : D.dark(skin, 0.45); ctx.lineWidth = f ? 1.8 : 1.4;
    ctx.beginPath(); ctx.moveTo(45, 56.5); ctx.quadraticCurveTo(50, 60, 55, 56.5); ctx.stroke();

    // old soch
    ctx.fillStyle = hair;
    if (!f) {
      if (st === 0) { ctx.beginPath(); ctx.moveTo(32, 42); ctx.lineTo(31, 30); ctx.lineTo(36, 32); ctx.lineTo(37, 21); ctx.lineTo(43, 27); ctx.lineTo(47, 18); ctx.lineTo(52, 26); ctx.lineTo(58, 19); ctx.lineTo(60, 28); ctx.lineTo(67, 24); ctx.lineTo(66, 33); ctx.lineTo(69, 42); ctx.quadraticCurveTo(64, 32, 50, 31); ctx.quadraticCurveTo(37, 32, 32, 42); ctx.fill(); }
      if (st === 1) { ctx.beginPath(); ctx.moveTo(32, 44); ctx.quadraticCurveTo(28, 22, 50, 22); ctx.quadraticCurveTo(72, 22, 68, 44); ctx.quadraticCurveTo(66, 33, 58, 31); ctx.quadraticCurveTo(44, 36, 36, 33); ctx.quadraticCurveTo(33, 37, 32, 44); ctx.fill(); }
      if (st === 2) { ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(33, 40); ctx.quadraticCurveTo(33, 23, 50, 23); ctx.quadraticCurveTo(67, 23, 67, 40); ctx.quadraticCurveTo(60, 30, 50, 30); ctx.quadraticCurveTo(40, 30, 33, 40); ctx.fill(); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(36, 54); ctx.quadraticCurveTo(50, 70, 64, 54); ctx.quadraticCurveTo(64, 63, 50, 64.5); ctx.quadraticCurveTo(36, 63, 36, 54); ctx.fill(); ctx.globalAlpha = 1; }
      if (st === 3) { ctx.fillStyle = suit; ctx.beginPath(); ctx.moveTo(31, 37); ctx.quadraticCurveTo(31, 20, 50, 20); ctx.quadraticCurveTo(69, 20, 69, 37); ctx.closePath(); ctx.fill(); ctx.fillStyle = D.dark(suit, 0.35); ctx.beginPath(); ctx.moveTo(30, 37); ctx.lineTo(70, 37); ctx.lineTo(72, 34); ctx.quadraticCurveTo(50, 33, 28, 34); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(50, 28, 3, 0, Math.PI * 2); ctx.fill(); }
    } else {
      if (st === 0 || st === 2) { ctx.beginPath(); ctx.moveTo(31, 46); ctx.quadraticCurveTo(29, 22, 50, 22); ctx.quadraticCurveTo(71, 22, 69, 46); ctx.quadraticCurveTo(64, 32, 54, 30); ctx.quadraticCurveTo(46, 36, 34, 37); ctx.quadraticCurveTo(32, 41, 31, 46); ctx.fill(); }
      if (st === 2) { ctx.fillRect(34, 30, 32, 6); }
      if (st === 1 || st === 3) { ctx.beginPath(); ctx.moveTo(32, 42); ctx.quadraticCurveTo(30, 23, 50, 23); ctx.quadraticCurveTo(70, 23, 68, 42); ctx.quadraticCurveTo(63, 30, 50, 30); ctx.quadraticCurveTo(37, 30, 32, 42); ctx.fill(); }
      ctx.fillStyle = suit; ctx.beginPath(); ctx.arc(st === 1 ? 66 : 58, st === 3 ? 22 : 29, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  };

  /* Avatarni boshqa kanvasga tez chizish */
  DR.paintAvatar = function (canvas, av, gender) {
    if (!canvas) return;
    const s = canvas.width;
    DR.drawAvatar(canvas.getContext('2d'), s, av || {}, gender);
  };
})();
