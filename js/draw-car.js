/* Mashinani yon tomondan chizish: kuzov, bo'yoq, vinil, disklar, spoyler, neon, olov */
(function () {
  'use strict';
  const DR = window.DR;

  /* ---------- rang yordamchilari ---------- */
  function rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, t) {
    const A = rgb(a), B = rgb(b);
    return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')';
  }
  function rgba(h, a) { const c = rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  const light = (c, t) => mix(c, '#ffffff', t);
  const dark = (c, t) => mix(c, '#000000', t);
  function lum(h) { const c = rgb(h); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
  DR.Color = { rgb, mix, rgba, light, dark, lum };

  /* ---------- kuzov shakllari (0..100 x 0..40, yer y=40, oldi o'ngda) ---------- */
  const B = {
    hatch: { len: 4.0, r: 7.5, rw: 17, fw: 80, bot: 36.2, top: 4, belt: 18.2,
      d: 'M3 36.2 Q0.5 36 0.6 32 L0.8 22 Q1 12 3.5 8.5 Q6 4.8 13 4.3 L48 4 Q54 4.3 58 7 L70 18 Q85 19.5 96 22 Q100 23 100 28 L99.5 33 Q99 36.2 96 36.2',
      win: 'M5 18 Q5.5 9.5 13 6.8 L47 6.5 Q52 7 55.5 9.2 L66.5 18.2 Z', bp: [[34, 2.4]],
      head: [93, 23.2, 6, 3], tail: [0.6, 21, 2.4, 4.5], door: [36.5, 66], spoil: [9, 5.2], roofSpoil: true },
    sedan: { len: 4.5, r: 6.9, rw: 18, fw: 79, bot: 36.9, top: 8.7, belt: 19.8,
      d: 'M3 36.9 Q0.5 36.7 0.4 33 L0.6 23.5 Q1 21.2 4 21 L18 20.5 Q22 20.3 26 15 Q30 9.5 36 9 L56 8.7 Q61 9 64 11 L72 19.5 Q86 20.5 96 23 Q100 24 100 28.5 L99.6 33.5 Q99 36.9 96 36.9',
      win: 'M23 19.8 Q27.5 12 37 10.6 L56 10.4 Q60 10.8 63 12.5 L70 19.8 Z', bp: [[46, 2.2]],
      head: [94, 24, 5.5, 2.6], tail: [0.4, 23.4, 3, 3], door: [48, 71], door2: [26, 48], spoil: [5, 21] },
    hotHatch: { len: 4.2, r: 7.6, rw: 16, fw: 81, bot: 36.5, top: 5.6, belt: 18.8,
      d: 'M3 36.5 Q0.4 36.3 0.4 32 L0.8 22.5 Q1.5 14 4 10.5 Q7 6.5 14 6 L49 5.6 Q55 6 59 8.5 L71 18.6 Q86 20 96 22.5 Q100 23.5 100 28 L99.6 33 Q99 36.5 96 36.5',
      win: 'M6 18.5 Q7 10.2 14 8 L48 7.6 Q53 8 57 10 L68 18.8 Z', bp: [[35, 2.4]],
      head: [93, 23.4, 6, 2.8], tail: [0.6, 22.5, 2.6, 4], door: [37.5, 69], spoil: [10, 6.5], roofSpoil: true },
    muscle: { len: 4.9, r: 6.9, rw: 17, fw: 80, bot: 36.9, top: 11.6, belt: 19.4,
      d: 'M3 36.9 Q0.4 36.7 0.3 33 L0.5 22 Q0.7 20 3 19.8 L16 19.5 Q20 19.2 24 16 Q31 12 38 11.8 L52 11.6 Q56 11.8 59 13.5 L66 19.6 L95 20.4 Q99.5 20.6 99.8 23 L99.8 33 Q99.5 36.9 96 36.9',
      win: 'M24 18.8 Q31 13.8 38 13.4 L52 13.2 Q55.5 13.4 58 15 L63.6 19.4 Z', bp: [[45, 1.6]],
      head: [97.4, 22, 2.4, 4.2], tail: [0.3, 21.2, 2.4, 3.6], door: [45, 66], spoil: [5, 19.8], scoop: true },
    coupe: { len: 4.5, r: 7.1, rw: 17, fw: 79, bot: 37, top: 10.6, belt: 20,
      d: 'M3 37 Q0.5 36.8 0.4 33 L0.7 25 Q1.2 22 5 21.6 L12 21 Q18 19 26 13.5 Q31 11 38 10.8 L52 10.6 Q57 10.9 61 13 L71 20 Q86 21.2 96 23.4 Q100 24.3 100 28.5 L99.6 33.5 Q99 37 96 37',
      win: 'M19 19.6 Q27 13.2 38 12.4 L52 12.2 Q56 12.5 59.5 14.3 L68.5 20 Z', bp: [[44, 1.8]],
      head: [93, 24.4, 6, 2.4], tail: [0.5, 24.8, 3, 3], door: [44, 70], spoil: [6, 21.4] },
    jdm: { len: 4.5, r: 7.2, rw: 17, fw: 80, bot: 36.8, top: 11, belt: 19.7,
      d: 'M3 36.8 Q0.5 36.6 0.4 33 L0.6 23.5 Q1 21.5 4 21.2 L16 20.6 Q20 20.2 25 15 Q29 11.5 36 11.2 L54 11 Q58.5 11.2 61.5 13 L70.5 19.7 Q85 20.8 96 22.2 Q99.8 22.6 100 26 L99.7 33.5 Q99.3 36.8 96 36.8',
      win: 'M22.5 19.5 Q28 13.4 36 12.7 L54 12.5 Q57.5 12.7 60.5 14.4 L68 19.7 Z', bp: [[44, 2]],
      head: [93, 22.8, 6.5, 2.6], tail: [0.4, 23.4, 3.2, 3], door: [46, 69], spoil: [5, 21.2] },
    gt: { len: 4.6, r: 7.6, rw: 17, fw: 79, bot: 37.2, top: 12.7, belt: 20.6,
      d: 'M3 37.2 Q0.4 37 0.4 33.5 L0.8 26.5 Q1.5 22.5 6 22 Q14 21 22 16.5 Q30 13 40 12.8 L50 12.7 Q55 13 58 15 L66 20.8 Q84 21.5 95 24 Q100 25.2 100 29.5 L99.5 34 Q99 37.2 96 37.2',
      win: 'M21 18.6 Q29 14.2 40 14 L50 13.9 Q54 14.1 56.8 15.8 L63.5 20.6 Z', bp: [],
      head: [90.5, 24.8, 7, 2.6], tail: [0.6, 26.2, 3, 2.6], door: [40, 65], spoil: [7, 21.8] },
    sport_sedan: { len: 4.95, r: 7.1, rw: 17, fw: 79, bot: 37, top: 11.2, belt: 20.6,
      d: 'M3 37 Q0.4 36.8 0.4 33 L0.7 24.5 Q1 22 4.5 21.7 L15 21.3 Q19 21 23 16.5 Q28 12 36 11.4 L57 11.2 Q62 11.5 65 13.5 L73 20.6 Q87 21.4 96 23.6 Q100 24.5 100 29 L99.6 33.5 Q99 37 96 37',
      win: 'M20.5 20.4 Q26 13.5 36 12.9 L57 12.7 Q61 13 64 14.7 L70.5 20.6 Z', bp: [[46, 2.2]],
      head: [92, 24.6, 7, 2.4], tail: [0.5, 24, 3.2, 2.6], door: [48, 72], door2: [26, 48], spoil: [6, 21.6] },
    super: { len: 4.5, r: 7.8, rw: 18, fw: 81, bot: 37.5, top: 14.2, belt: 22.6,
      d: 'M3 37.5 Q0.4 37.3 0.3 34 L0.5 27 Q1 24.5 4 24 L14 23 Q26 20 34 15.5 Q39 14.2 45 14.2 L50 14.4 Q55 15 60 19 L66 23.5 Q84 25.5 96 28 Q100 29 100 31.5 L99.5 35 Q99 37.5 96 37.5',
      win: 'M31.5 20 Q36 16.4 44 15.9 L50 16.1 Q54.5 16.7 58.5 19.8 L62 22.6 L40 22.6 Z', bp: [],
      head: [89.5, 27.2, 8, 2.2], tail: [0.4, 26.8, 3, 2.6], door: [36, 62], spoil: [6, 23.6], intake: [22, 26.5, 9, 5] },
    hyper: { len: 4.7, r: 7.7, rw: 19, fw: 81, bot: 37.6, top: 15, belt: 23.2,
      d: 'M4 37.6 Q0.5 37.4 0.2 34.5 L0.2 29 Q0.5 26 3 25.4 L12 24.4 Q24 22 33 16.5 Q38 15 45 15 L50 15.2 Q55 16 60 20.5 L67 25 Q85 27 96 29.2 Q100 30 100 32.5 L99.5 35.2 Q99 37.6 96 37.6',
      win: 'M33.5 20.6 Q38 17 45 16.7 L50 16.9 Q54 17.5 58 20.9 L61 23.2 L41 23.2 Z', bp: [],
      head: [88, 28.6, 9.5, 1.9], tail: [0.2, 29.2, 3.2, 2.2], door: [38, 63], spoil: [6, 25], intake: [24, 27.5, 10, 5], fin: true },
    /* --- yangi kuzovlar --- */
    wagon: { len: 4.6, r: 7.0, rw: 18, fw: 79, bot: 36.8, top: 8.6, belt: 19.6,
      d: 'M3 36.8 Q0.5 36.6 0.4 33 L0.5 14 Q0.8 9.4 4.5 9 L56 8.6 Q61 8.9 64 11 L72 19.4 Q86 20.4 96 22.8 Q100 23.8 100 28.4 L99.6 33.5 Q99 36.8 96 36.8',
      win: 'M4.2 19.4 L4.6 13 Q5 10.8 7.5 10.6 L56 10.3 Q60 10.7 63 12.5 L70 19.6 Z', bp: [[47, 2.2], [26, 2.2], [12, 1.6]],
      head: [94, 24, 5.5, 2.6], tail: [0.4, 14, 2.2, 6.5], door: [48, 71], door2: [26, 48], spoil: [7, 9.2], roofSpoil: true, rack: [8, 54, 8.6] },
    pickup: { len: 5.4, r: 8.2, rw: 17, fw: 80, bot: 35.5, top: 6.5, belt: 18,
      d: 'M3 35.5 Q0.5 35.3 0.4 32 L0.4 19.5 Q0.5 18 2 18 L38.5 17.8 L39.5 9 Q40 6.8 43 6.6 L58 6.5 Q62 6.7 64.5 9 L71 17 Q86 17.6 97 18.4 Q100 18.8 100 22 L100 32.5 Q99.6 35.5 96 35.5',
      win: 'M41.5 17.8 L42 10.5 Q42.4 8.6 44.5 8.5 L58 8.4 Q61 8.6 63 10.5 L68.8 17.8 Z', bp: [[52, 2]],
      head: [96.2, 20.2, 3.6, 4.2], tail: [0.4, 20, 2.2, 7], door: [52, 70], door2: [40.5, 52], spoil: [3, 18], bed: [2.4, 38.5, 18] },
    roadster: { len: 4.1, r: 7.2, rw: 19, fw: 80, bot: 36.8, top: 13, belt: 21,
      d: 'M3 36.8 Q0.5 36.6 0.4 33 L0.6 24.5 Q1 21.6 5 21.3 L22 21 Q26 21 28 18.6 Q31 15.8 35 16.2 Q37 16.6 38 19 L39 21 L56 21 Q60 21 64 21.4 Q84 22.2 96 24.4 Q100 25.4 100 29.5 L99.6 33.8 Q99 36.8 96 36.8',
      win: 'M55.5 21 L48.2 13.4 L49.6 13 L57.6 21 Z', bp: [],
      head: [92, 25.2, 6.5, 2.4], tail: [0.4, 23.6, 2.8, 3], door: [41, 62], spoil: [5, 21.2], open: [43, 15.2] },
    classic: { len: 4.8, r: 7.0, rw: 17, fw: 79, bot: 36.5, top: 11.5, belt: 19.8,
      d: 'M3 36.5 Q0.4 36.3 0.3 32.5 L0.5 21.5 Q0.7 19.6 2.5 19.4 L8 19.2 Q20 15.5 30 12.4 Q34 11.6 40 11.5 L52 11.5 Q56 11.7 59 13.6 L66 19.6 L95.5 20.4 Q99.6 20.6 99.8 23 L99.8 32.5 Q99.5 36.5 96 36.5',
      win: 'M23 19.5 Q30 14.4 38 13.3 L52 13.2 Q55.5 13.4 58 15.2 L63.6 19.6 Z', bp: [[44, 1.4]],
      head: [97.2, 21.8, 2.6, 4], tail: [0.3, 20.6, 2.4, 3.4], door: [44, 66], spoil: [3, 19.4], scoop: true, chrome: true },
    rally: { len: 4.2, r: 7.4, rw: 16, fw: 81, bot: 36, top: 5.2, belt: 18.4,
      d: 'M3 36 Q0.4 35.8 0.4 31.5 L0.8 22 Q1.5 13.5 4 10 Q7 6 14 5.6 L49 5.2 Q55 5.6 59 8 L71 18.2 Q86 19.6 96 22 Q100 23 100 27.5 L99.6 32.5 Q99 36 96 36',
      win: 'M6 18.1 Q7 9.8 14 7.6 L48 7.2 Q53 7.6 57 9.6 L68 18.4 Z', bp: [[35, 2.4]],
      head: [93, 23, 6, 2.8], tail: [0.6, 22, 2.6, 4], door: [37.5, 69], spoil: [10, 6.1], roofSpoil: true, rally: true },
    wedge: { len: 4.4, r: 7.4, rw: 18, fw: 81, bot: 37.2, top: 14.6, belt: 22.6,
      d: 'M3 37.2 Q0.4 37 0.4 33.5 L0.5 22.5 Q0.8 20.6 3 20.4 L22 19.6 Q30 17 38 14.8 Q42 14.4 47 14.6 L54 17 L66 22 Q84 26 97 29.2 Q100 30 100 32.2 L99.6 35 Q99 37.2 96 37.2',
      win: 'M29.5 21.6 Q33 17.8 39 16.4 L46.5 16.2 L52.6 18.3 L62.5 22.4 Z', bp: [],
      head: [90, 28.4, 7, 1.8], tail: [0.4, 22.6, 3, 4], door: [34, 62], spoil: [4, 20.2], intake: [22, 27, 8, 4.5], louver: [5, 21, 18] },
    proto: { len: 4.9, r: 7.6, rw: 17, fw: 83, bot: 37.8, top: 15.5, belt: 24,
      d: 'M3 37.8 Q0.3 37.6 0.2 35 L0.2 27 Q0.4 24.6 3 24.4 L16 24 Q26 22.2 34 17.6 Q39 15.6 45 15.5 L50 15.7 Q55 16.6 59 20.4 L64 24.2 Q76 25.6 86 26.4 Q94 27.6 98 30.6 Q100 32 100 34 L99.5 36 Q99 37.8 96 37.8',
      win: 'M35 21.6 Q39.5 17.4 45 17 L50 17.2 Q54 17.9 57.6 21 L60.4 23.4 L42 23.6 Z', bp: [],
      head: [91, 28.6, 6.5, 1.8], tail: [0.2, 25.4, 3.2, 2.2], door: [38, 62], spoil: [3, 24.6], intake: [20, 27.6, 11, 5.4], fin: true }
  };
  DR.BODIES = B;

  function paths(b) {
    if (b._p) return b._p;
    const cy = 40 - b.r, ar = b.r + 1.5, f = n => n.toFixed(2);
    const arch = x => ` L${f(x + ar)} ${b.bot} L${f(x + ar)} ${f(cy)} A${ar} ${ar} 0 0 0 ${f(x - ar)} ${f(cy)} L${f(x - ar)} ${b.bot}`;
    const start = b.d.match(/^M([\d.]+)/)[1];
    const body = b.d + arch(b.fw) + arch(b.rw) + ` L${start} ${b.bot} Z`;
    b._p = { body: new Path2D(body), win: new Path2D(b.win), cy, ar };
    return b._p;
  }

  /* ---------- disklar ---------- */
  function drawRim(ctx, rr, style, color, a) {
    const dk = dark(color, 0.45), lt = light(color, 0.35);
    ctx.save();
    ctx.rotate(a);
    // tormoz diski
    ctx.fillStyle = '#3a3d44';
    ctx.beginPath(); ctx.arc(0, 0, rr * 0.82, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#17181c';
    ctx.beginPath(); ctx.arc(0, 0, rr * 0.92, 0, Math.PI * 2); ctx.arc(0, 0, rr * 0.84, 0, Math.PI * 2, true); ctx.fill();
    ctx.lineCap = 'round';
    const spokes = (n, w, inner, outer, col) => {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(t) * inner, Math.sin(t) * inner);
        ctx.lineTo(Math.cos(t) * outer, Math.sin(t) * outer);
        ctx.stroke();
      }
    };
    const lip = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, rr - w / 2, 0, Math.PI * 2); ctx.stroke(); };
    if (style === 'std') {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dk;
      for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(t) * rr * 0.62, Math.sin(t) * rr * 0.62, rr * 0.14, 0, Math.PI * 2); ctx.fill(); }
      lip(rr * 0.1, lt);
    } else if (style === 'five') {
      spokes(5, rr * 0.3, rr * 0.2, rr * 0.92, color); lip(rr * 0.12, lt);
    } else if (style === 'mesh') {
      ctx.save(); spokes(10, rr * 0.08, rr * 0.25, rr * 0.92, color); ctx.rotate(Math.PI / 10); spokes(10, rr * 0.06, rr * 0.5, rr * 0.92, lt); ctx.restore(); lip(rr * 0.14, lt);
    } else if (style === 'turbine') {
      ctx.fillStyle = color;
      for (let i = 0; i < 12; i++) {
        const t = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(t) * rr * 0.25, Math.sin(t) * rr * 0.25);
        ctx.quadraticCurveTo(Math.cos(t + 0.5) * rr * 0.7, Math.sin(t + 0.5) * rr * 0.7, Math.cos(t + 0.9) * rr * 0.92, Math.sin(t + 0.9) * rr * 0.92);
        ctx.lineTo(Math.cos(t + 0.65) * rr * 0.92, Math.sin(t + 0.65) * rr * 0.92);
        ctx.closePath(); ctx.fill();
      }
      lip(rr * 0.1, lt);
    } else if (style === 'deep') {
      lip(rr * 0.3, lt); spokes(6, rr * 0.1, rr * 0.2, rr * 0.72, color);
    } else if (style === 'y') {
      for (let i = 0; i < 5; i++) {
        ctx.save(); ctx.rotate((i / 5) * Math.PI * 2);
        spokes(1, rr * 0.18, rr * 0.2, rr * 0.55, color);
        ctx.strokeStyle = color; ctx.lineWidth = rr * 0.12;
        ctx.beginPath(); ctx.moveTo(rr * 0.55, 0); ctx.lineTo(rr * 0.9, rr * 0.22); ctx.moveTo(rr * 0.55, 0); ctx.lineTo(rr * 0.9, -rr * 0.22); ctx.stroke();
        ctx.restore();
      }
      lip(rr * 0.1, lt);
    } else if (style === 'carbon') {
      spokes(6, rr * 0.24, rr * 0.2, rr * 0.92, '#1d1f24'); spokes(6, rr * 0.06, rr * 0.25, rr * 0.88, '#3b3f48'); lip(rr * 0.12, color);
    }
    // markaziy qopqoq
    ctx.fillStyle = dk; ctx.beginPath(); ctx.arc(0, 0, rr * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lt; ctx.beginPath(); ctx.arc(0, 0, rr * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // kaliper (aylanmaydi)
    ctx.fillStyle = '#d8262c';
    ctx.beginPath(); ctx.ellipse(-rr * 0.55, -rr * 0.35, rr * 0.16, rr * 0.3, 0.6, 0, Math.PI * 2); ctx.fill();
  }

  function drawWheel(ctx, x, cy, r, look, a) {
    ctx.save();
    ctx.translate(x, cy);
    ctx.fillStyle = '#111215';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(0, -r * 0.3, r * 0.5, 0, 0, r);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(255,255,255,.10)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    drawRim(ctx, r * 0.66, look.rims, look.rimColor, a);
    ctx.restore();
  }
  DR.drawRimIcon = function (ctx, cx, cy, r, style, color) {
    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = '#111215'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    drawRim(ctx, r * 0.68, style, color, 0.3);
    ctx.restore();
  };

  /* ---------- vinillar ---------- */
  function drawVinyl(ctx, b, look) {
    const v = look.vinyl, c = look.vinylColor, bt = b.belt, bo = b.bot;
    const mid = (bt + bo) / 2;
    ctx.fillStyle = c; ctx.strokeStyle = c;
    if (v === 'stripes') {
      ctx.fillRect(0, mid - 3.2, 100, 2.2); ctx.fillRect(0, mid + 0.2, 100, 0.9);
    } else if (v === 'side') {
      ctx.beginPath(); ctx.moveTo(3, bo - 4); ctx.quadraticCurveTo(50, bo - 6.5, 97, bt + 2.6);
      ctx.lineTo(97, bt + 4); ctx.quadraticCurveTo(50, bo - 4.5, 3, bo - 2.6); ctx.fill();
    } else if (v === 'flames') {
      const tips = [[34, -3], [44, 0], [28, 2.5], [52, 4.5], [38, 6.5]];
      tips.forEach((tp, i) => {
        const y0 = bt + 1 + i * ((bo - bt - 3) / 5);
        ctx.fillStyle = i % 2 ? light(c, 0.35) : c;
        ctx.beginPath(); ctx.moveTo(101, y0 - 1.5);
        ctx.bezierCurveTo(80, y0 - 3, 70, mid + tp[1] - 4, tp[0], mid + tp[1]);
        ctx.bezierCurveTo(62, mid + tp[1] + 1, 78, y0 + 3, 101, y0 + 3.5); ctx.fill();
      });
    } else if (v === 'bolt') {
      ctx.beginPath(); ctx.moveTo(8, mid + 1); ctx.lineTo(40, mid - 3); ctx.lineTo(38, mid); ctx.lineTo(70, mid - 4.5);
      ctx.lineTo(95, mid - 2.5); ctx.lineTo(68, mid - 1.5); ctx.lineTo(70, mid + 1.2); ctx.lineTo(36, mid + 2.5); ctx.lineTo(38, mid - 0.3); ctx.closePath(); ctx.fill();
    } else if (v === 'checker') {
      const s = 2.2;
      for (let x = 0; x < 100; x += s) for (let r = 0; r < 2; r++) {
        if ((Math.round(x / s) + r) % 2) continue;
        ctx.globalAlpha = Math.max(0, 1 - x / 70);
        ctx.fillRect(x, bo - 6.5 + r * s, s, s);
      }
      ctx.globalAlpha = 1;
    } else if (v === 'tribal') {
      for (let i = 0; i < 4; i++) {
        const x0 = 20 + i * 18;
        ctx.beginPath(); ctx.moveTo(x0, bo - 3);
        ctx.quadraticCurveTo(x0 + 6, mid - 1, x0 + 16, bt + 1.5);
        ctx.quadraticCurveTo(x0 + 8, mid + 1, x0 + 4, bo - 2.2); ctx.closePath(); ctx.fill();
      }
      ctx.fillRect(10, bo - 3.4, 82, 1);
    } else if (v === 'camo') {
      const rnd = DR.Game.rng(7);
      for (let i = 0; i < 36; i++) {
        ctx.fillStyle = i % 2 ? c : dark(c, 0.35);
        ctx.beginPath(); ctx.ellipse(rnd() * 100, b.top + rnd() * (bo - b.top), 3 + rnd() * 5, 1.5 + rnd() * 2.5, rnd() * 3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (v === 'num') {
      const x = (b.door[0] + b.door[1]) / 2;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, mid, 5, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 0.8; ctx.stroke();
      ctx.fillStyle = c === '#ffffff' ? '#16181d' : c;
      ctx.font = 'bold 6.4px "Russo One",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('77', x, mid + 0.3);
    } else if (v === 'hearts') {
      [[30, mid - 1, 3], [42, mid + 2, 2], [54, mid - 2, 2.5], [22, mid + 2.5, 1.6], [64, mid + 1.5, 1.8]].forEach(h => {
        const [x, y, s] = h;
        ctx.beginPath(); ctx.moveTo(x, y + s * 0.9);
        ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.1, x, y - s * 0.35);
        ctx.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9); ctx.fill();
      });
    } else if (v === 'sakura') {
      [[14, mid, 3], [24, mid - 2.5, 2.2], [32, mid + 2, 2.6], [8, mid - 3, 1.6], [42, mid - 1, 1.8]].forEach(f => {
        const [x, y, s] = f;
        for (let k = 0; k < 5; k++) {
          const t = (k / 5) * Math.PI * 2;
          ctx.beginPath(); ctx.ellipse(x + Math.cos(t) * s * 0.6, y + Math.sin(t) * s * 0.6, s * 0.55, s * 0.35, t, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.arc(x, y, s * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = c;
      });
    } else if (v === 'carbon') {
      const x0 = b.door[1] + 2;
      ctx.fillStyle = '#1b1c20'; ctx.fillRect(x0, 0, 100 - x0, b.belt + 3.5);
      ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 0.35;
      for (let x = x0 - 10; x < 100; x += 1.2) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 10, 30); ctx.stroke(); }
    } else if (v === 'atlas') {
      const cols = [c, '#ffe14d', '#e01e2b', '#2f6fdc', '#35e07a'];
      const y0 = mid - 4;
      for (let x = 0, i = 0; x < 100; x += 6, i++) {
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath(); ctx.moveTo(x, y0 + 4); ctx.lineTo(x + 3, y0); ctx.lineTo(x + 6, y0 + 4); ctx.lineTo(x + 3, y0 + 8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = cols[(i + 2) % cols.length];
        ctx.beginPath(); ctx.moveTo(x + 1.6, y0 + 4); ctx.lineTo(x + 3, y0 + 2); ctx.lineTo(x + 4.4, y0 + 4); ctx.lineTo(x + 3, y0 + 6); ctx.closePath(); ctx.fill();
      }
    }
  }

  /* ---------- spoyler ---------- */
  function drawSpoiler(ctx, b, look, col) {
    const sp = look.spoiler;
    if (sp === 'none') return;
    const [x, y] = b.spoil;
    ctx.fillStyle = col; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 0.3;
    if (b.roofSpoil && (sp === 'lip' || sp === 'duck')) {
      ctx.beginPath(); ctx.moveTo(x + 6, y - 0.3); ctx.lineTo(x - 6, y - (sp === 'duck' ? 2.6 : 1.4)); ctx.lineTo(x - 5, y + 1.2); ctx.lineTo(x + 6, y + 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
      return;
    }
    if (sp === 'lip') {
      ctx.beginPath(); ctx.moveTo(x - 1, y); ctx.lineTo(x - 2, y - 1.4); ctx.lineTo(x + 8, y - 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (sp === 'duck') {
      ctx.beginPath(); ctx.moveTo(x - 3, y + 0.4); ctx.quadraticCurveTo(x - 2, y - 3.2, x + 1, y - 2.6); ctx.quadraticCurveTo(x + 6, y - 0.8, x + 10, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      const h = sp === 'drag' ? 10 : 5.8, w = sp === 'drag' ? 16 : 13;
      ctx.fillStyle = '#1b1c20';
      ctx.fillRect(x + 1, y - h, 1.1, h + 0.5); ctx.fillRect(x + w * 0.6, y - h, 1.1, h + 0.5);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(x - 3, y - h - 0.2); ctx.quadraticCurveTo(x + w / 2, y - h - 2.4, x + w, y - h - 0.6);
      ctx.lineTo(x + w, y - h + 0.8); ctx.quadraticCurveTo(x + w / 2, y - h - 0.6, x - 3, y - h + 1.4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1b1c20'; ctx.fillRect(x - 3.6, y - h - 1.6, 1.2, 4);
    }
  }

  /* ---------- asosiy chizish ---------- */
  DR.drawCar = function (ctx, owned, x, groundY, lengthPx, o) {
    o = o || {};
    const cat = DR.carById(owned.id), b = B[cat.body] || B.hatch, L = owned.look;
    const p = paths(b), s = lengthPx / 100, paint = L.paint;
    ctx.save();
    ctx.translate(x, groundY - 40 * s - (o.lift || 0));
    ctx.scale(s, s);

    // neon va soya
    if (L.neon && L.neon !== 'none') {
      ctx.save(); ctx.translate(50, 39.4 + (o.lift || 0) / s); ctx.scale(1, 0.09);
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 60);
      g.addColorStop(0, rgba(L.neon, 0.95)); g.addColorStop(0.55, rgba(L.neon, 0.35)); g.addColorStop(1, rgba(L.neon, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    if (o.shadow !== false) {
      ctx.save(); ctx.translate(50, 39.6 + (o.lift || 0) / s); ctx.scale(1, 0.06);
      const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 54);
      g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    // g'ildirak bo'shlig'i
    ctx.fillStyle = '#060607';
    [b.rw, b.fw].forEach(wx => { ctx.beginPath(); ctx.arc(wx, p.cy, p.ar - 0.2, Math.PI, 0); ctx.lineTo(wx + p.ar - 0.2, b.bot); ctx.lineTo(wx - p.ar + 0.2, b.bot); ctx.fill(); });

    // kuzov bo'yog'i
    const fin = L.finish;
    const g = ctx.createLinearGradient(0, b.top, 0, b.bot);
    if (fin === 'chrome') {
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.28, light(paint, 0.55)); g.addColorStop(0.45, dark(paint, 0.55));
      g.addColorStop(0.55, light(paint, 0.7)); g.addColorStop(0.8, paint); g.addColorStop(1, dark(paint, 0.7));
    } else if (fin === 'matte') {
      g.addColorStop(0, light(paint, 0.1)); g.addColorStop(0.5, paint); g.addColorStop(1, dark(paint, 0.3));
    } else if (fin === 'pearl') {
      g.addColorStop(0, mix(light(paint, 0.5), '#ffd6f0', 0.4)); g.addColorStop(0.45, paint); g.addColorStop(0.7, mix(paint, '#a8e6ff', 0.25)); g.addColorStop(1, dark(paint, 0.45));
    } else {
      const k = fin === 'metal' ? 0.5 : 0.35;
      g.addColorStop(0, light(paint, k)); g.addColorStop(0.38, paint); g.addColorStop(0.6, dark(paint, 0.08)); g.addColorStop(1, dark(paint, 0.5));
    }
    ctx.fillStyle = g;
    ctx.fill(p.body);

    ctx.save();
    ctx.clip(p.body);
    if (L.vinyl && L.vinyl !== 'none') drawVinyl(ctx, b, L);
    if (fin === 'metal') {
      ctx.fillStyle = 'rgba(255,255,255,.05)';
      const rnd = DR.Game.rng(3);
      for (let i = 0; i < 140; i++) ctx.fillRect(rnd() * 100, b.top + rnd() * (b.bot - b.top), 0.35, 0.35);
    }
    if (fin !== 'matte') {
      const hl = ctx.createLinearGradient(0, b.belt + 0.6, 0, b.belt + 3.4);
      hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.5, 'rgba(255,255,255,' + (fin === 'chrome' ? 0.5 : 0.28) + ')'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hl; ctx.fillRect(0, b.belt + 0.6, 100, 2.8);
    }
    const sh = ctx.createLinearGradient(0, b.bot - 7, 0, b.bot);
    sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = sh; ctx.fillRect(0, b.bot - 7, 100, 7);
    // eshik chiziqlari
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.28;
    [b.door, b.door2].forEach(dr => {
      if (!dr) return;
      ctx.beginPath(); ctx.moveTo(dr[0], b.belt); ctx.lineTo(dr[0] + 0.6, b.bot - 2); ctx.moveTo(dr[1], b.belt); ctx.lineTo(dr[1] - 1, b.bot - 2.5); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(dr[0] + 2.5, b.belt + 2, 3.4, 0.8);
    });
    if (b.intake) {
      const [ix, iy, iw, ih] = b.intake;
      ctx.fillStyle = '#0c0d10';
      ctx.beginPath(); ctx.moveTo(ix, iy + ih); ctx.lineTo(ix + iw * 0.25, iy); ctx.lineTo(ix + iw, iy + 0.6); ctx.lineTo(ix + iw, iy + ih); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    if (b.scoop) {
      ctx.fillStyle = dark(paint, 0.25);
      ctx.beginPath(); ctx.moveTo(72, 20.1); ctx.lineTo(74, 18); ctx.lineTo(84, 18.2); ctx.lineTo(86, 20.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0c0d10'; ctx.fillRect(83.4, 18.4, 1.6, 1.6);
    }
    if (b.fin) {
      ctx.fillStyle = dark(paint, 0.2);
      ctx.beginPath(); ctx.moveTo(36, 16.2); ctx.quadraticCurveTo(22, 17.5, 6, 24.6); ctx.lineTo(14, 23.6); ctx.quadraticCurveTo(26, 19.6, 36, 17.2); ctx.closePath(); ctx.fill();
    }

    if (b.rack) {
      const [r0, r1, ry] = b.rack;
      ctx.fillStyle = '#1b1c20';
      ctx.fillRect(r0, ry - 1.5, r1 - r0, 0.7);
      ctx.fillRect(r0 + 1, ry - 1, 1, 1.2); ctx.fillRect(r1 - 2, ry - 1, 1, 1.2);
    }
    if (b.bed) {
      const [b0, b1, by] = b.bed;
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(b0, by + 0.5, b1 - b0 - 0.6, 0.7);
      ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.28;
      ctx.beginPath(); ctx.moveTo(b0 + 0.6, by + 1.2); ctx.lineTo(b0 + 0.6, b.bot - 4); ctx.stroke();
    }
    if (b.louver) {
      const [l0, ly, lw] = b.louver;
      ctx.fillStyle = 'rgba(0,0,0,.55)';
      for (let i = 0; i < 6; i++) ctx.fillRect(l0 + i * (lw / 6), ly - 0.6 - i * 0.12, lw / 6 - 0.9, 0.6);
    }
    if (b.open) {
      // ochiq salon: o'rindiq va haydovchi dubulg'asi
      const [hx0, hy0] = b.open;
      ctx.fillStyle = '#111216';
      ctx.beginPath(); ctx.moveTo(38.6, b.belt); ctx.lineTo(39.6, hy0 + 1.6); ctx.quadraticCurveTo(40.6, hy0 - 0.6, 42, hy0 + 1); ctx.lineTo(43, b.belt); ctx.fill();
      const hg2 = ctx.createRadialGradient(hx0 - 0.6, hy0 - 1.2, 0.3, hx0, hy0, 2.8);
      hg2.addColorStop(0, '#5a5f6b'); hg2.addColorStop(1, '#15161a');
      ctx.fillStyle = hg2; ctx.beginPath(); ctx.arc(hx0, hy0, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff3b30'; ctx.fillRect(hx0 - 2.5, hy0 - 0.9, 3, 0.6);
      ctx.fillStyle = 'rgba(120,180,255,.75)'; ctx.beginPath(); ctx.ellipse(hx0 + 1.3, hy0 + 0.1, 1.2, 0.8, 0, -1.6, 1.6); ctx.fill();
      ctx.strokeStyle = '#1b1c20'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(47.5, b.belt - 0.4); ctx.lineTo(46.4, b.belt - 3.2); ctx.stroke();
    }
    if (b.rally) {
      ctx.fillStyle = dark(paint, 0.3);
      ctx.beginPath(); ctx.moveTo(30, b.top + 0.2); ctx.lineTo(31.5, b.top - 1.6); ctx.lineTo(38, b.top - 1.6); ctx.lineTo(38.5, b.top + 0.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0c0d10'; ctx.fillRect(37, b.top - 1.3, 1, 1.1);
      // kapotdagi qo'shimcha faralar (yonidan ko'rinishi)
      [[84, 20.2], [88.6, 20.9]].forEach(([lx, ly]) => {
        ctx.fillStyle = '#1b1c20'; ctx.fillRect(lx - 0.5, ly - 0.2, 1, 1.4);
        ctx.beginPath(); ctx.ellipse(lx, ly - 1, 0.9, 1.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.ellipse(lx + 0.5, ly - 1, 0.35, 1.2, 0, 0, Math.PI * 2); ctx.fill();
      });
    }

    // oynalar
    const tint = [0.45, 0.62, 0.78, 0.92][L.tint == null ? 1 : L.tint];
    const wg = ctx.createLinearGradient(0, b.top, 0, b.belt);
    wg.addColorStop(0, 'rgba(120,150,190,' + (1 - tint * 0.6) + ')');
    wg.addColorStop(1, 'rgba(10,14,22,' + tint + ')');
    ctx.fillStyle = '#05070b'; ctx.fill(p.win);
    ctx.fillStyle = wg; ctx.fill(p.win);
    ctx.save(); ctx.clip(p.win);
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(40, 0); ctx.lineTo(28, 30); ctx.lineTo(18, 30); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.08)';
    ctx.beginPath(); ctx.moveTo(44, 0); ctx.lineTo(47, 0); ctx.lineTo(35, 30); ctx.lineTo(32, 30); ctx.fill();
    ctx.fillStyle = dark(paint, 0.55);
    b.bp.forEach(q => ctx.fillRect(q[0], 0, q[1], 40));
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 0.4; ctx.stroke(p.win);
    // oyna (ko'zgu)
    ctx.fillStyle = dark(paint, 0.2);
    const mx = b.door[1] - 1.5;
    ctx.beginPath(); ctx.ellipse(mx, b.belt - 0.8, 1.8, 1.1, -0.2, 0, Math.PI * 2); ctx.fill();

    drawSpoiler(ctx, b, L, L.finish === 'chrome' ? '#d9dde3' : dark(paint, 0.15));

    // chiroqlar
    const [hx, hy, hw, hh] = b.head;
    if (o.lights) {
      const lg = ctx.createRadialGradient(hx + hw, hy + hh / 2, 0, hx + hw, hy + hh / 2, 26);
      lg.addColorStop(0, 'rgba(255,248,220,.55)'); lg.addColorStop(1, 'rgba(255,248,220,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(hx + hw, hy + hh / 2); ctx.lineTo(126, hy - 6); ctx.lineTo(126, hy + 16); ctx.closePath(); ctx.fill();
    }
    const hg = ctx.createLinearGradient(hx, hy, hx + hw, hy + hh);
    hg.addColorStop(0, '#9fb3c8'); hg.addColorStop(1, '#ffffff');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(hx + hw / 2, hy + hh / 2, hw / 2, hh / 2, 0, 0, Math.PI * 2); ctx.fill();
    const [tx, ty, tw, th] = b.tail;
    ctx.fillStyle = o.brake ? '#ff2a2a' : '#b3141b';
    ctx.fillRect(tx, ty, tw, th);
    if (o.brake || o.lights) {
      const tg = ctx.createRadialGradient(tx, ty + th / 2, 0, tx, ty + th / 2, o.brake ? 9 : 5);
      tg.addColorStop(0, 'rgba(255,40,40,.7)'); tg.addColorStop(1, 'rgba(255,40,40,0)');
      ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(tx, ty + th / 2, o.brake ? 9 : 5, 0, Math.PI * 2); ctx.fill();
    }
    if (b.chrome) {
      const cg = ctx.createLinearGradient(0, b.bot - 6, 0, b.bot - 3.6);
      cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.5, '#9aa1ad'); cg.addColorStop(1, '#e4e7ec');
      ctx.fillStyle = cg; ctx.fillRect(-0.5, b.bot - 6, 5, 2.4); ctx.fillRect(95.6, b.bot - 6, 4.6, 2.4);
    }
    if (b.rally) {
      ctx.fillStyle = '#16171b';
      [b.rw, b.fw].forEach(wx => ctx.fillRect(wx - p.ar - 1.3, b.bot - 1, 1.3, 40 - b.bot - 0.4));
    }
    // chiqindi quvur
    ctx.fillStyle = '#2b2d33'; ctx.fillRect(-0.6, b.bot - 2.6, 3, 1.4);
    ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 0.35; ctx.stroke(p.body);

    // g'ildiraklar
    drawWheel(ctx, b.rw, p.cy, b.r, L, o.wheelA || 0);
    drawWheel(ctx, b.fw, p.cy, b.r, L, o.wheelA || 0);

    // olov
    if (o.flame > 0) {
      const len = (8 + Math.random() * 8) * o.flame * (o.nos ? 1.5 : 1);
      const fy = b.bot - 1.9;
      const fg = ctx.createLinearGradient(0, fy, -len, fy);
      if (o.nos) { fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.25, '#8fe9ff'); fg.addColorStop(0.7, 'rgba(60,120,255,.7)'); fg.addColorStop(1, 'rgba(60,80,255,0)'); }
      else { fg.addColorStop(0, '#fff6c0'); fg.addColorStop(0.3, '#ffb31a'); fg.addColorStop(0.7, 'rgba(255,70,20,.7)'); fg.addColorStop(1, 'rgba(255,40,0,0)'); }
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(0, fy - 1); ctx.quadraticCurveTo(-len * 0.5, fy - 2.6 - Math.random(), -len, fy); ctx.quadraticCurveTo(-len * 0.5, fy + 2.6 + Math.random(), 0, fy + 1); ctx.fill();
    }
    ctx.restore();
    return { rearX: x, len: lengthPx, exhaustY: groundY - (40 - b.bot + 1.9) * s, wheelR: b.r * s, rwX: x + b.rw * s, fwX: x + b.fw * s };
  };

  DR.carLenPx = (owned, ppm) => B[DR.carById(owned.id).body].len * ppm;
})();
