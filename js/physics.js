/* Fizika: dvigatel, uzatmalar, tutilish, havo qarshiligi, nitro, AI haydovchi */
(function () {
  'use strict';
  const DR = window.DR;
  const G = 9.81, RHO = 1.2, R = 0.32, TAU = Math.PI * 2;
  const DRIVE = { FWD: 0.58, RWD: 0.72, AWD: 0.92 };
  const TIER_GRIP = [1.0, 1.08, 1.18, 1.3, 1.45];
  const CDA = { hatch: 0.68, sedan: 0.66, hotHatch: 0.65, muscle: 0.74, coupe: 0.6, jdm: 0.6, gt: 0.57, sport_sedan: 0.62, super: 0.52, hyper: 0.5 };

  /* Quvvat egri chizig'i: maksimal quvvat ~88% aylanishda */
  function pfrac(u) {
    if (u <= 0.05) return 0.04;
    const t = 1 - 1.6 * (u - 0.6) * (u - 0.6);
    return Math.max(0.04, (u * t) / 0.771);
  }

  function spec(owned, pm) {
    const c = DR.carById(owned.id), up = owned.up;
    const hp = c.hp * (1 + 0.07 * up.engine) * (1 + 0.06 * up.turbo) * (pm || 1);
    const watts = hp * 745.7;
    const kg = c.kg * (1 - 0.03 * up.weight);
    const grip = TIER_GRIP[c.tier] * (1 + 0.08 * up.tires);
    const cda = CDA[c.body] || 0.62;
    const N = c.gears;
    const vtop = Math.min(112, Math.cbrt((2 * watts) / (RHO * cda)) * 1.08);
    const redW = (c.redline * TAU) / 60;
    const topRatio = (redW * R) / vtop;
    const spread = 3.2 + 0.28 * N;
    const ratios = [];
    for (let i = 0; i < N; i++) ratios.push(topRatio * Math.pow(spread, (N - 1 - i) / (N - 1)));
    const nos = DR.NOS_TABLE[up.nitro] || DR.NOS_TABLE[0];
    const half = 0.06 + 0.012 * up.tires;
    return {
      id: c.id, hp, watts, kg, grip, drive: c.drive, trac: grip * DRIVE[c.drive] * kg * G, cda, ratios,
      redline: c.redline, idle: 900, shiftTime: 0.42 - 0.05 * up.trans,
      nosTime: nos[0], nosPow: nos[1], lz: [0.62 - half, 0.62 + half]
    };
  }

  function create(sp) {
    return {
      sp, x: 0, v: 0, a: 0, t: 0, gear: 0, rpm: sp.idle, shiftT: 0, nos: sp.nosTime, nosOn: false,
      launched: false, clutch: false, coast: false, lm: { type: null, t: 0, dur: 1 }, bonusT: 0,
      spin: false, limiter: false, limT: 0, top: 0, t100: null, shifts: 0, perfect: 0, wheelA: 0
    };
  }

  function launch(s, u) {
    const sp = s.sp;
    s.launched = true;
    s.clutch = true;
    const type = u < sp.lz[0] ? 'bog' : u > sp.lz[1] ? 'spin' : 'perfect';
    s.rpm = Math.max(0.3, Math.min(1, u)) * sp.redline;
    const dur = type === 'perfect' ? 1.3 : type === 'spin' ? 1.15 : 0.9;
    s.lm = { type, t: dur, dur };
    return type;
  }

  function step(s, dt) {
    const sp = s.sp;
    if (!s.launched) return;
    s.t += dt;
    const ratio = sp.ratios[s.gear];
    const wheelRpm = (s.v * ratio * 60) / (TAU * R);
    let F = 0;
    s.spin = false;
    if (s.coast) {
      F = -sp.kg * 4.5;
      s.rpm += (Math.max(sp.idle, wheelRpm) - s.rpm) * Math.min(1, dt * 5);
      s.nosOn = false;
      s.limiter = false;
    } else if (s.shiftT > 0) {
      s.shiftT -= dt;
      s.rpm += (Math.max(sp.idle, wheelRpm) - s.rpm) * Math.min(1, dt * 16);
      s.limiter = false;
    } else {
      if (s.clutch) {
        if (wheelRpm >= s.rpm) s.clutch = false;
        else s.rpm = Math.min(sp.redline * 0.97, s.rpm + dt * sp.redline * 0.12);
      }
      if (!s.clutch) s.rpm = Math.max(sp.idle, wheelRpm);
      const u = s.rpm / sp.redline;
      s.limiter = u >= 1;
      if (s.limiter) s.limT += dt;
      let P = s.limiter ? 0 : sp.watts * pfrac(u);
      if (s.nosOn) {
        if (s.nos > 0) { P *= 1 + sp.nosPow; s.nos -= dt; }
        if (s.nos <= 0) { s.nos = 0; s.nosOn = false; }
      }
      if (s.bonusT > 0) { P *= 1.1; s.bonusT -= dt; }
      const T = P / ((Math.max(s.rpm, sp.idle) * TAU) / 60);
      let Fd = (T * ratio * 0.9) / R;
      let gm = 1;
      if (s.lm.t > 0) {
        s.lm.t -= dt;
        const f = Math.max(0, s.lm.t / s.lm.dur);
        if (s.lm.type === 'spin') gm = 0.6 + 0.4 * (1 - f);
        else if (s.lm.type === 'bog') Fd *= 0.45 + 0.55 * (1 - f);
        else gm = 1.12;
      }
      const Ft = sp.trac * gm;
      if (Fd > Ft) { s.spin = true; F = Ft; } else F = Fd;
    }
    const res = 0.5 * RHO * sp.cda * s.v * s.v + (s.v > 0.1 ? 0.013 * sp.kg * G : 0);
    s.a = (F - res) / (sp.kg * 1.04);
    s.v = Math.max(0, s.v + s.a * dt);
    s.x += s.v * dt;
    s.wheelA += (s.v / R) * dt * (s.spin ? 1.5 : 1);
    if (s.v > s.top) s.top = s.v;
    if (s.t100 == null && s.v >= 27.78) s.t100 = s.t;
  }

  function shift(s) {
    if (!s.launched || s.shiftT > 0 || s.coast || s.gear >= s.sp.ratios.length - 1) return null;
    const u = s.rpm / s.sp.redline;
    let q;
    if (s.limT > 0.3) q = 'late';
    else if (u >= 0.93) q = 'perfect';
    else if (u >= 0.84) q = 'good';
    else q = 'early';
    s.gear++;
    s.shiftT = s.sp.shiftTime;
    s.limT = 0;
    s.shifts++;
    s.clutch = false;
    if (q === 'perfect') { s.bonusT = 0.45; s.perfect++; }
    return q;
  }

  /* ---------- AI ---------- */
  function makeAI(skill, rnd) {
    rnd = rnd || Math.random;
    return {
      react: 0.5 - 0.3 * skill + rnd() * 0.1,
      launchP: 0.35 + 0.6 * skill,
      shiftU: 0.86 + 0.1 * skill,
      jit: 0.07 * (1 - skill) + 0.012,
      nosGear: 1 + (rnd() < 0.5 ? 1 : 0),
      nosUsed: false, nextU: null
    };
  }
  function aiLaunchU(sp, ai, rnd) {
    rnd = rnd || Math.random;
    const c = (sp.lz[0] + sp.lz[1]) / 2;
    if (rnd() < ai.launchP) return c + (rnd() - 0.5) * (sp.lz[1] - sp.lz[0]) * 0.8;
    return rnd() < 0.5 ? sp.lz[0] - 0.06 - rnd() * 0.1 : sp.lz[1] + 0.05 + rnd() * 0.12;
  }
  function aiControl(s, ai, rnd) {
    rnd = rnd || Math.random;
    if (!s.launched || s.coast) return null;
    let q = null;
    if (ai.nextU == null) ai.nextU = Math.min(1.02, ai.shiftU + (rnd() - 0.5) * 2 * ai.jit);
    if (s.shiftT <= 0 && (s.rpm / s.sp.redline >= ai.nextU || s.limT > 0.22)) {
      q = shift(s);
      if (q) ai.nextU = null;
    }
    if (!ai.nosUsed && s.gear >= ai.nosGear && s.shiftT <= 0) { s.nosOn = true; ai.nosUsed = true; }
    return q;
  }

  /* Mukammal haydovchi bilan vaqtni hisoblash (reaksiyasiz) */
  function simulate(sp, dist) {
    const s = create(sp);
    const ai = { shiftU: 0.975, jit: 0, nosGear: 1, nosUsed: false, nextU: 0.975, react: 0 };
    launch(s, (sp.lz[0] + sp.lz[1]) / 2);
    const dt = 1 / 120, half = () => 0.5;
    let px = 0, pt = 0;
    while (s.x < dist && s.t < 60) {
      aiControl(s, ai, half);
      px = s.x; pt = s.t;
      step(s, dt);
    }
    const f = (dist - px) / Math.max(1e-6, s.x - px);
    return { time: pt + f * dt, top: s.top, t100: s.t100 };
  }

  const cache = {};
  function estimate(owned, dist) {
    const key = owned.id + JSON.stringify(owned.up) + dist;
    if (!cache[key]) cache[key] = simulate(spec(owned), dist);
    return cache[key];
  }

  /* Berilgan vaqtga mos kuchni topish (raqib yaratish uchun) */
  function fitPower(owned, dist, targetET) {
    let lo = 0.25, hi = 4;
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) / 2;
      const et = simulate(spec(owned, mid), dist).time;
      if (et > targetET) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  const rating = et402 => Math.round(12000 / et402);

  DR.Phys = { spec, create, launch, step, shift, makeAI, aiLaunchU, aiControl, simulate, estimate, fitPower, rating, R };
})();
