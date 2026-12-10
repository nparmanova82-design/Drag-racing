/* WebAudio orqali sintez qilingan ovozlar: dvigatel, nitro, uzatma, signal */
(function () {
  'use strict';
  const DR = window.DR;
  let ctx = null, master = null, noiseBuf = null;
  let eng = null, nos = null;

  function ok() { return ctx && DR.Save.data && DR.Save.data.settings.sound; }

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
  }

  function noise(dur, freq, q, vol, type, t0) {
    if (!ok()) return;
    const t = t0 || ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type || 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q || 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  }

  function tone(freq, dur, type, vol, t0, slide) {
    if (!ok()) return;
    const t = t0 || ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function distCurve(k) {
    const n = 1024, c = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i * 2) / n - 1; c[i] = ((1 + k) * x) / (1 + k * Math.abs(x)); }
    return c;
  }

  DR.Audio = {
    init,
    click() { tone(900, 0.05, 'square', 0.06); },
    buy() { tone(880, 0.08, 'square', 0.1); tone(1320, 0.14, 'square', 0.1, ctx && ctx.currentTime + 0.08); },
    error() { tone(200, 0.18, 'sawtooth', 0.1, 0, 140); },
    beep(go) { tone(go ? 1046 : 587, go ? 0.45 : 0.16, 'square', 0.16); },
    win() { if (!ok()) return; const t = ctx.currentTime;[523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'square', 0.11, t + i * 0.11)); },
    lose() { if (!ok()) return; const t = ctx.currentTime;[392, 330, 262].forEach((f, i) => tone(f, 0.28, 'triangle', 0.14, t + i * 0.16)); },
    shift() { noise(0.22, 2600, 0.8, 0.35, 'highpass'); },
    backfire() { noise(0.09, 180, 0.7, 0.6, 'lowpass'); },
    shutter(dur) {
      if (!ok()) return;
      const t = ctx.currentTime;
      for (let i = 0; i < dur * 18; i++) noise(0.05, 1400 + Math.random() * 600, 3, 0.08, 'bandpass', t + i / 18);
      noise(0.25, 120, 1, 0.4, 'lowpass', t + dur);
    },

    engineStart() {
      if (!ok() || eng) return;
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = 'sawtooth'; o2.type = 'square';
      const ws = ctx.createWaveShaper(); ws.curve = distCurve(6);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 2;
      const g = ctx.createGain(); g.gain.value = 0.0001;
      const g2 = ctx.createGain(); g2.gain.value = 0.5;
      o1.connect(ws); o2.connect(g2); g2.connect(ws); ws.connect(lp); lp.connect(g); g.connect(master);
      o1.start(); o2.start();
      eng = { o1, o2, lp, g };
      g.gain.setTargetAtTime(0.12, ctx.currentTime, 0.1);
    },
    engineSet(u, load) {
      if (!eng || !ctx) return;
      const t = ctx.currentTime;
      const f = 28 + u * 190;
      eng.o1.frequency.setTargetAtTime(f, t, 0.03);
      eng.o2.frequency.setTargetAtTime(f * 0.5, t, 0.03);
      eng.lp.frequency.setTargetAtTime(500 + u * 2600 * (0.5 + load * 0.5), t, 0.05);
      eng.g.gain.setTargetAtTime(ok() ? 0.06 + 0.1 * load + 0.04 * u : 0.0001, t, 0.05);
    },
    engineStop() {
      if (!eng) return;
      const e = eng; eng = null;
      try {
        e.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
        setTimeout(() => { try { e.o1.stop(); e.o2.stop(); } catch (x) { /* */ } }, 600);
      } catch (x) { /* */ }
      this.nitro(false);
    },
    nitro(on) {
      if (on && ok() && !nos) {
        const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.6;
        const g = ctx.createGain(); g.gain.value = 0.0001;
        src.connect(f); f.connect(g); g.connect(master); src.start();
        g.gain.setTargetAtTime(0.32, ctx.currentTime, 0.04);
        nos = { src, g };
      } else if (!on && nos) {
        const n = nos; nos = null;
        n.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
        setTimeout(() => { try { n.src.stop(); } catch (x) { /* */ } }, 400);
      }
    },
    vibrate(ms) {
      try { if (DR.Save.data && DR.Save.data.settings.vib && navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* */ }
    }
  };
})();
