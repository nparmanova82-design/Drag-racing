/* Iqtisod va progress: xaridlar, mukofotlar, raqiblar, darajalar */
(function () {
  'use strict';
  const DR = window.DR;
  const P = () => DR.Phys;
  const r50 = n => Math.max(0, Math.round(n / 50) * 50);

  function mulberry(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (arr, rnd) => arr[Math.floor((rnd || Math.random)() * arr.length)];
  const dayKey = d => { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  const G = (DR.Game = {
    rng: mulberry,
    get d() { return DR.Save.data; },
    save() { DR.Save.persist(); },

    activeCar() { const d = this.d; return d.cars.find(c => c.uid === d.active) || d.cars[0]; },
    cat(owned) { return DR.carById(owned.id); },

    can(cost) { return this.d.money >= (cost.money || 0) && this.d.gems >= (cost.gems || 0); },
    spend(cost) {
      if (!this.can(cost)) return false;
      this.d.money -= cost.money || 0;
      this.d.gems -= cost.gems || 0;
      this.save();
      return true;
    },
    add(money, gems) {
      this.d.money += Math.round(money || 0);
      this.d.gems += Math.round(gems || 0);
      this.save();
    },
    lackMsg(cost) {
      if (this.d.money < (cost.money || 0)) return "Pul yetarli emas — poygalarda yutib oling!";
      return 'Almaz yetarli emas — karyera bosslari va turnirlarda yutib oling!';
    },

    addXP(n) {
      const d = this.d, ups = [];
      d.xp += Math.round(n);
      while (d.xp >= DR.xpNeed(d.level)) {
        d.xp -= DR.xpNeed(d.level);
        d.level++;
        const money = 400 * d.level, gems = 5;
        d.money += money; d.gems += gems;
        ups.push({ level: d.level, money, gems });
      }
      this.save();
      return ups;
    },

    /* ---------- ichki tuning ---------- */
    buyPart(owned, partId) {
      const st = owned.up[partId];
      if (st >= 5) return { ok: false, err: 'Bu detal allaqachon Stage 5' };
      const cost = DR.partCost(this.cat(owned), partId, st + 1);
      if (!this.spend(cost)) return { ok: false, err: this.lackMsg(cost) };
      owned.up[partId] = st + 1;
      owned.spent += cost.money;
      this.save();
      return { ok: true, stage: st + 1 };
    },

    /* ---------- tashqi tuning ---------- */
    ownsLook(owned, key, val) {
      const list = owned.owned[key];
      return !list || list.indexOf(val) >= 0;
    },
    buyLook(owned, key, val, cost) {
      if (key === 'paint') {
        if (owned.look.paint === val) return { ok: true };
        if (!this.spend(cost)) return { ok: false, err: this.lackMsg(cost) };
        owned.look.paint = val; owned.spent += cost.money || 0; this.save();
        return { ok: true, paid: true };
      }
      if (!this.ownsLook(owned, key, val)) {
        if (!this.spend(cost)) return { ok: false, err: this.lackMsg(cost) };
        owned.owned[key].push(val);
        owned.spent += cost.money || 0;
      }
      owned.look[key] = val;
      this.save();
      return { ok: true };
    },

    /* ---------- avtosalon / garaj ---------- */
    buyCar(id) {
      const c = DR.carById(id), d = this.d;
      if (d.cars.some(o => o.id === id)) return { ok: false, err: 'Bu mashina garajingizda bor' };
      if (d.level < c.lvl) return { ok: false, err: c.lvl + '-darajadan keyin ochiladi' };
      const cost = { money: c.price || 0, gems: c.gems || 0 };
      if (!this.spend(cost)) return { ok: false, err: this.lackMsg(cost) };
      const o = DR.makeOwnedCar(id, d.gender);
      d.cars.push(o);
      d.active = o.uid;
      this.save();
      return { ok: true, car: o };
    },
    sellValue(owned) {
      return r50(DR.carValue(this.cat(owned)) * DR.ECON.sellCar + owned.spent * DR.ECON.sellParts);
    },
    sellCar(uid) {
      const d = this.d;
      if (d.cars.length < 2) return { ok: false, err: 'Oxirgi mashinani sotib bo\'lmaydi' };
      const o = d.cars.find(c => c.uid === uid);
      if (!o) return { ok: false };
      const val = this.sellValue(o);
      d.cars = d.cars.filter(c => c.uid !== uid);
      if (d.active === uid) d.active = d.cars[0].uid;
      d.money += val;
      this.save();
      return { ok: true, money: val };
    },

    /* ---------- kunlik bonus va almaz almashish ---------- */
    dailyReady() { return this.d.daily.lastDay !== dayKey(); },
    dailyPreview() {
      const d = this.d;
      const y = new Date(); y.setDate(y.getDate() - 1);
      const streak = d.daily.lastDay === dayKey(y) ? Math.min(7, d.daily.streak + 1) : 1;
      return { streak, money: r50((600 + d.level * 150) * (1 + 0.25 * (streak - 1))), gems: 2 + streak };
    },
    claimDaily() {
      if (!this.dailyReady()) return null;
      const p = this.dailyPreview();
      this.d.daily = { lastDay: dayKey(), streak: p.streak };
      this.add(p.money, p.gems);
      return p;
    },
    gemRate() { return 300 + this.d.level * 60; },
    exchange(gems, bonus) {
      if (this.d.gems < gems) return { ok: false, err: 'Almaz yetarli emas' };
      const money = r50(gems * this.gemRate() * (bonus || 1));
      this.d.gems -= gems;
      this.d.money += money;
      this.save();
      return { ok: true, money };
    },

    /* ---------- raqiblar ---------- */
    randomLook(owned, rnd) {
      rnd = rnd || Math.random;
      const L = owned.look;
      L.paint = pick(DR.PAINTS, rnd);
      L.finish = pick(['gloss', 'gloss', 'matte', 'metal', 'pearl'], rnd);
      L.vinyl = rnd() < 0.6 ? pick(DR.VINYLS, rnd).id : 'none';
      L.vinylColor = pick(DR.VINYL_COLORS.filter(c => c !== L.paint), rnd);
      L.rims = pick(DR.RIMS, rnd).id;
      L.rimColor = pick(DR.RIM_COLORS, rnd);
      L.spoiler = pick(DR.SPOILERS, rnd).id;
      L.tint = 1 + Math.floor(rnd() * 3);
      L.neon = rnd() < 0.35 ? pick(DR.NEONS.slice(1), rnd).id : 'none';
      L.smoke = rnd() < 0.3 ? pick(DR.SMOKES, rnd).id : '#ffffff';
      return owned;
    },

    streetList(dist, refresh) {
      if (this._street && this._street.dist === dist && !refresh) return this._street.list;
      const me = this.activeCar(), cat = this.cat(me);
      const myET = P().estimate(me, dist).time;
      const diffs = [
        { id: 'easy', name: 'Oson', f: 1.075, skill: 0.3, mult: 0.7, stake: 0 },
        { id: 'mid', name: "O'rta", f: 1.015, skill: 0.55, mult: 1, stake: 0.3 },
        { id: 'hard', name: 'Qiyin', f: 0.96, skill: 0.82, mult: 1.7, stake: 0.6 }
      ];
      const used = {};
      const list = diffs.map(df => {
        const tier = Math.min(4, cat.tier + (df.id === 'hard' && Math.random() < 0.4 ? 1 : 0));
        const pool = DR.CARS.filter(c => c.tier === tier && !used[c.id]);
        const c = pick(pool.length ? pool : DR.CARS.filter(x => x.tier === tier));
        used[c.id] = 1;
        const owned = DR.makeOwnedCar(c.id);
        DR.PARTS.forEach(p => (owned.up[p.id] = Math.floor(Math.random() * 4)));
        this.randomLook(owned);
        const pm = P().fitPower(owned, dist, myET * df.f);
        const base = DR.ECON.streetBase[cat.tier] * df.mult * (dist === 804 ? 1.35 : 1);
        return {
          diff: df, name: pick(DR.DRIVERS), owned, spec: P().spec(owned, pm), et: myET * df.f,
          ai: P().makeAI(df.skill), reward: r50(base), stake: r50(base * df.stake)
        };
      });
      this._street = { dist, list };
      return list;
    },

    careerOpp(lvl) {
      const rnd = mulberry(lvl.idx * 977 + 13);
      const owned = DR.makeOwnedCar(lvl.carId);
      DR.PARTS.forEach(p => (owned.up[p.id] = lvl.stage));
      this.randomLook(owned, rnd);
      if (lvl.boss) Object.assign(owned.look, { paint: '#16181d', finish: 'chrome', vinyl: 'flames', vinylColor: '#ff6a00', neon: '#ff3b30', spoiler: 'gt', rims: 'deep', rimColor: '#ffb31a', tint: 3 });
      return { name: lvl.name, owned, spec: P().spec(owned), ai: P().makeAI(lvl.skill, rnd), boss: lvl.boss };
    },

    tourneyOpp(round, dist) {
      const me = this.activeCar(), cat = this.cat(me);
      const myET = P().estimate(me, dist).time;
      const f = [1.05, 1.0, 0.965][round], skill = [0.45, 0.65, 0.88][round];
      const c = pick(DR.CARS.filter(x => x.tier === cat.tier));
      const owned = DR.makeOwnedCar(c.id);
      DR.PARTS.forEach(p => (owned.up[p.id] = 1 + Math.floor(Math.random() * 4)));
      this.randomLook(owned);
      const pm = P().fitPower(owned, dist, myET * f);
      return { name: pick(DR.DRIVERS), owned, spec: P().spec(owned, pm), ai: P().makeAI(skill) };
    },
    tourneyFee() { return DR.ECON.tourFee[this.cat(this.activeCar()).tier]; },
    tourneyPrize() { const t = this.cat(this.activeCar()).tier; return { money: this.tourneyFee() * 5, gems: 8 + t * 4 }; },

    /* ---------- poyga natijasi ---------- */
    finishRace(cfg, res) {
      const d = this.d, me = this.activeCar(), cat = this.cat(me);
      const out = { money: 0, gems: 0, xp: 0, record: false, first: false, ups: [] };
      d.stats.races++;
      if (res.win) d.stats.wins++;
      d.stats.perfect += res.perfect || 0;
      d.stats.top = Math.max(d.stats.top, res.top || 0);
      if (!res.falseStart && res.et) {
        const k = me.id + '_' + cfg.dist;
        if (!d.records[k] || res.et < d.records[k]) {
          out.record = !!d.records[k] || cfg.mode === 'time';
          d.records[k] = res.et;
        }
        const bk = 'best' + cfg.dist;
        if (!d.stats[bk] || res.et < d.stats[bk]) d.stats[bk] = res.et;
      }
      if (cfg.mode === 'career') {
        const lvl = cfg.level;
        if (res.win) {
          out.first = lvl.idx === d.career.done;
          out.money = out.first ? lvl.money : r50(lvl.money * 0.4);
          out.gems = out.first ? lvl.gems : 0;
          if (out.first) d.career.done++;
        }
      } else if (cfg.mode === 'street') {
        if (res.win) out.money = cfg.reward + cfg.stake;
      } else if (cfg.mode === 'tourney') {
        if (res.win && cfg.round === 2) {
          const pr = this.tourneyPrize();
          out.money = pr.money; out.gems = pr.gems;
          d.stats.tourWins++;
        }
      } else if (cfg.mode === 'online') {
        if (res.win) {
          // haqiqiy poyga uchun to'liq mukofot; raqib falstart qilsa yoki chiqib ketsa — kamroq
          const real = !res.oppFalse && !res.forfeit;
          out.money = r50(DR.ECON.streetBase[cat.tier] * (real ? 1.2 : 0.3));
          out.gems = real ? 1 : 0;
          d.stats.onlineWins = (d.stats.onlineWins || 0) + 1;
        }
        d.stats.onlineRaces = (d.stats.onlineRaces || 0) + 1;
      } else if (cfg.mode === 'time') {
        if (!res.falseStart) {
          out.money = r50(DR.ECON.streetBase[cat.tier] * 0.25);
          if (out.record) out.gems = 2;
        }
      }
      out.xp = cfg.mode === 'time' ? 20 : res.win ? DR.ECON.xpWin + cat.tier * 15 : DR.ECON.xpLose;
      d.money += out.money;
      d.gems += out.gems;
      this.save();
      out.ups = this.addXP(out.xp);
      this._street = null;
      return out;
    }
  });
})();
