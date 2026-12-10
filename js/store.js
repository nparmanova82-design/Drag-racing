/* Saqlash, ro'yxatdan o'tish va akkauntlar (qurilmada, localStorage) */
(function () {
  'use strict';
  const DR = (window.DR = window.DR || {});

  const mem = {};
  let ls = null;
  try {
    ls = window.localStorage;
    ls.setItem('__dr_t', '1');
    ls.removeItem('__dr_t');
  } catch (e) { ls = null; }

  DR.Store = {
    persistent: !!ls,
    get(k, def) {
      try {
        const raw = ls ? ls.getItem(k) : mem[k];
        if (raw == null) return def;
        return JSON.parse(raw);
      } catch (e) { return def; }
    },
    set(k, v) {
      const raw = JSON.stringify(v);
      try { if (ls) ls.setItem(k, raw); else mem[k] = raw; } catch (e) { mem[k] = raw; }
    },
    del(k) {
      try { if (ls) ls.removeItem(k); } catch (e) { /* */ }
      delete mem[k];
    }
  };

  /* cyrb53 asosidagi ko'p marta takrorlangan xesh (parol ochiq saqlanmaydi) */
  function cyrb53(str, seed) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }
  DR.hashPass = function (pass, salt) {
    let h = salt + '|' + pass;
    for (let i = 0; i < 600; i++) h = cyrb53(h + i, i);
    return h;
  };
  DR.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const ACC = 'nd.accounts', SES = 'nd.session', SAVE = 'nd.save.';

  DR.Auth = {
    accounts() { return DR.Store.get(ACC, {}); },
    key(name) { return String(name || '').trim().toLowerCase(); },
    validName(name) { return /^[A-Za-z0-9_Ѐ-ӿ'`ʻʼ-]{3,16}$/.test(name); },

    register(name, pass, profile) {
      name = String(name || '').trim();
      if (!this.validName(name)) return { ok: false, err: "Nik 3–16 belgi bo'lsin (harf, raqam, _)" };
      if (!pass || pass.length < 4) return { ok: false, err: "Parol kamida 4 belgi bo'lsin" };
      const accs = this.accounts();
      const k = this.key(name);
      if (accs[k]) return { ok: false, err: 'Bu nik band. Boshqasini tanlang yoki kiring.' };
      const salt = DR.uid();
      accs[k] = { name, salt, hash: DR.hashPass(pass, salt), created: Date.now(), gender: profile.gender, avatar: profile.avatar };
      DR.Store.set(ACC, accs);
      DR.Save.create(k, Object.assign({ name }, profile));
      DR.Store.set(SES, k);
      return { ok: true, key: k };
    },

    login(name, pass) {
      const accs = this.accounts();
      const k = this.key(name);
      const a = accs[k];
      if (!a) return { ok: false, err: 'Bunday nik topilmadi' };
      if (DR.hashPass(pass, a.salt) !== a.hash) return { ok: false, err: "Parol noto'g'ri" };
      if (!DR.Save.load(k)) DR.Save.create(k, { name: a.name, gender: a.gender, avatar: a.avatar });
      DR.Store.set(SES, k);
      return { ok: true, key: k };
    },

    logout() { DR.Store.del(SES); DR.Save.data = null; DR.Save.key = null; },

    restore() {
      const k = DR.Store.get(SES, null);
      if (k && this.accounts()[k] && DR.Save.load(k)) return k;
      return null;
    },

    syncProfile(k, profile) {
      const accs = this.accounts();
      if (!accs[k]) return;
      Object.assign(accs[k], profile);
      DR.Store.set(ACC, accs);
    }
  };

  DR.Save = {
    data: null,
    key: null,
    load(k) {
      const d = DR.Store.get(SAVE + k, null);
      this.key = k;
      this.data = d ? this.migrate(d) : null;
      return this.data;
    },
    persist() { if (this.key && this.data) DR.Store.set(SAVE + this.key, this.data); },
    create(k, p) {
      const car = DR.makeOwnedCar('kometa', p.gender);
      this.key = k;
      this.data = {
        v: 1, name: p.name, gender: p.gender, avatar: p.avatar, created: Date.now(),
        money: DR.ECON.startMoney, gems: DR.ECON.startGems, xp: 0, level: 1,
        cars: [car], active: car.uid,
        career: { done: 0 },
        records: {},
        stats: { races: 0, wins: 0, perfect: 0, top: 0, tourWins: 0 },
        daily: { last: 0, streak: 0 },
        settings: { sound: true, vib: true, dist: 402, hq: true }
      };
      this.persist();
      return this.data;
    },
    migrate(d) {
      d.settings = Object.assign({ sound: true, vib: true, dist: 402, hq: true }, d.settings || {});
      d.stats = Object.assign({ races: 0, wins: 0, perfect: 0, top: 0, tourWins: 0 }, d.stats || {});
      d.daily = d.daily || { last: 0, streak: 0 };
      d.career = d.career || { done: 0 };
      d.records = d.records || {};
      (d.cars || []).forEach(c => DR.fixOwnedCar && DR.fixOwnedCar(c));
      return d;
    }
  };
})();
