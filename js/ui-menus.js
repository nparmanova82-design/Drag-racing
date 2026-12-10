/* Menyular: garaj (hub), mashinalarim, avtosalon, do'kon, profil */
(function () {
  'use strict';
  const DR = window.DR;
  const $ = id => document.getElementById(id);
  const G = () => DR.Game;
  let hubRaf = 0;

  /* ---------- yordamchilar ---------- */
  DR.thumb = function (canvas, owned, opts) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth || 240, h = canvas.clientHeight || 120;
    canvas.width = w * dpr; canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const len = Math.min(w * 0.9, (h - 8) / 0.42);
    DR.drawCar(ctx, owned, (w - len) / 2, h - 6, len, Object.assign({ wheelA: 0.4 }, opts || {}));
  };
  DR.drawThumbs = root => root.querySelectorAll('canvas[data-car]').forEach(cv => {
    const d = DR.Save.data;
    const own = d.cars.find(c => c.uid === cv.dataset.car) || DR.makeOwnedCar(cv.dataset.car);
    DR.thumb(cv, own);
  });

  DR.carStats = function (owned, compact) {
    const sp = DR.Phys.spec(owned), e = DR.Phys.estimate(owned, 402);
    const cat = DR.carById(owned.id);
    const cells = [
      ['Quvvat', Math.round(sp.hp) + ' o.k.'],
      ['Vazn', Math.round(sp.kg) + ' kg'],
      ['1/4 mil', e.time.toFixed(2) + ' s'],
      [compact ? 'Reyting' : 'Reyting (PR)', DR.Phys.rating(e.time)]
    ];
    if (!compact) cells.push(['Privod', cat.drive], ['Uzatma', cat.gears + ' ta'], ['0–100', e.t100 ? e.t100.toFixed(2) + ' s' : '—'], ['Nitro', sp.nosTime.toFixed(1) + ' s']);
    return '<div class="statline">' + cells.map(c => '<div><small>' + c[0] + '</small><b>' + c[1] + '</b></div>').join('') + '</div>';
  };
  const tierTag = c => '<span class="tier" style="background:' + DR.TIER_COLOR[c.tier] + '">' + DR.TIERS[c.tier] + '-klass</span>';

  /* ---------- HUB ---------- */
  function hubInfo() {
    const o = G().activeCar(), c = DR.carById(o.id);
    const sp = DR.Phys.spec(o), e = DR.Phys.estimate(o, 402);
    const stg = Object.values(o.up).reduce((a, b) => a + b, 0);
    $('hub-car').innerHTML = tierTag(c) + '<h3>' + DR.esc(c.name) + '</h3><div class="chips">' +
      '<span class="chip"><em>Quvvat</em>' + Math.round(sp.hp) + ' o.k.</span>' +
      '<span class="chip"><em>1/4 mil</em>' + e.time.toFixed(2) + ' s</span>' +
      '<span class="chip"><em>PR</em>' + DR.Phys.rating(e.time) + '</span>' +
      '<span class="chip"><em>Tuning</em>' + stg + '/30</span></div>';
    $('daily-pill').hidden = !G().dailyReady();
  }

  function hubLoop() {
    cancelAnimationFrame(hubRaf);
    const cv = $('hub-canvas');
    let t0 = performance.now();
    const step = now => {
      if (DR.UI.current() !== 'hub') { hubRaf = 0; return; }
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      DR.Scene.drawShowroom(ctx, w, h, G().activeCar(), (now - t0) / 1000, {});
      hubRaf = requestAnimationFrame(step);
    };
    hubRaf = requestAnimationFrame(step);
  }

  function hub() {
    DR.UI.closeModal();
    DR.UI.show('hub');
    hubInfo();
    hubLoop();
  }

  /* ---------- mashinalarim ---------- */
  function garage() {
    const d = DR.Save.data;
    const html = '<p style="color:var(--mute);margin:0 0 12px">Faol mashinani tanlang. Sotsangiz narxining 50% + tuning xarajatining 30% qaytadi.</p><div class="grid">' +
      d.cars.map(o => {
        const c = DR.carById(o.id), act = o.uid === d.active;
        return '<div class="card ' + (act ? 'sel' : '') + '">' + tierTag(c) + '<h3>' + DR.esc(c.name) + '</h3><canvas class="thumb" data-car="' + o.uid + '"></canvas>' +
          DR.carStats(o, true) + '<div class="row">' +
          (act ? '<span class="tag win">' + DR.ic('check') + ' Faol</span>' : '<button class="btn primary sm" data-sel="' + o.uid + '">Tanlash</button>') +
          '<button class="btn ghost sm" data-tune="' + o.uid + '">' + DR.ic('wrench') + 'Tuning</button>' +
          (d.cars.length > 1 ? '<button class="btn ghost sm" data-sell="' + o.uid + '">Sotish</button>' : '') + '</div></div>';
      }).join('') + '</div><div class="row" style="margin-top:14px"><button class="btn ghost" id="to-dealer">' + DR.ic('car') + 'Avtosalonga o\'tish</button></div>';
    const body = DR.UI.page('Garajim', html);
    DR.drawThumbs(body);
    body.querySelectorAll('[data-sel]').forEach(b => (b.onclick = () => { d.active = b.dataset.sel; G().save(); DR.Audio.click(); DR.UI.toast('Mashina tanlandi', 'ok'); garage(); }));
    body.querySelectorAll('[data-tune]').forEach(b => (b.onclick = () => { d.active = b.dataset.tune; G().save(); DR.Tuning.open(); }));
    body.querySelectorAll('[data-sell]').forEach(b => (b.onclick = () => {
      const o = d.cars.find(c => c.uid === b.dataset.sell);
      DR.UI.confirm('Sotilsinmi?', '<p>' + DR.esc(DR.carById(o.id).name) + ' sotiladi.</p><div class="reward">' + DR.priceHTML({ money: G().sellValue(o) }) + '</div>', 'Sotish', () => {
        const r = G().sellCar(o.uid);
        if (r.ok) { DR.Audio.buy(); DR.UI.toast('+' + DR.fmt(r.money) + ' $', 'gold'); DR.UI.topbar(); garage(); }
        else DR.UI.toast(r.err, 'bad');
      });
    }));
    $('to-dealer').onclick = dealer;
  }

  /* ---------- avtosalon ---------- */
  function dealer() {
    const d = DR.Save.data;
    let html = '<p style="color:var(--mute);margin:0 0 12px">Klass qanchalik yuqori bo\'lsa, mashina shunchalik kuchli. Yangi mashinalar darajangiz oshgani sari ochiladi.</p><div class="grid">' + DR.CARS.map(c => {
        const own = d.cars.some(o => o.id === c.id), lock = d.level < c.lvl;
        const stock = DR.makeOwnedCar(c.id, d.gender);
        const cost = { money: c.price || 0, gems: c.gems || 0 };
        let act;
        if (own) act = '<span class="tag win">' + DR.ic('check') + ' Garajda bor</span>';
        else if (lock) act = '<span class="tag lock">' + DR.ic('lock') + ' ' + c.lvl + '-darajada ochiladi</span>';
        else act = '<button class="btn ' + (cost.gems ? 'gemb' : 'primary') + ' sm" data-buy="' + c.id + '">Sotib olish</button>';
        return '<div class="card ' + (lock ? 'locked' : '') + '">' + tierTag(c) + (c.isNew ? ' <span class="tag" style="background:rgba(180,107,255,.18);color:#d2a8ff">YANGI</span>' : '') + '<h3>' + DR.esc(c.name) + '</h3><p>' + DR.esc(c.desc) + '</p>' +
          '<canvas class="thumb" data-car="' + c.id + '"></canvas>' + DR.carStats(stock, true) +
          '<div class="row sp">' + DR.priceHTML(cost) + act + '</div></div>';
      }).join('') + '</div>';
    const body = DR.UI.page('Avtosalon', html);
    DR.drawThumbs(body);
    body.querySelectorAll('[data-buy]').forEach(b => (b.onclick = () => {
      const c = DR.carById(b.dataset.buy);
      DR.UI.confirm(c.name, '<p>Sotib olasizmi? Yangi mashina darhol faol bo\'ladi.</p><div class="reward">' + DR.priceHTML({ money: c.price || 0, gems: c.gems || 0 }) + '</div>', 'Sotib olish', () => {
        const r = G().buyCar(c.id);
        if (!r.ok) { DR.Audio.error(); DR.UI.toast(r.err, 'bad'); return; }
        DR.Audio.buy(); DR.UI.toast(c.name + ' garajingizda!', 'ok'); DR.UI.topbar(); hub();
      });
    }));
  }

  /* ---------- do'kon ---------- */
  function shop() {
    const d = DR.Save.data, ready = G().dailyReady(), dp = G().dailyPreview(), rate = G().gemRate();
    const packs = [[10, 1], [50, 1.1], [120, 1.25]];
    const html =
      '<div class="sect">Kunlik bonus</div><div class="card"><div class="row sp"><div><h3>' + DR.ic('gift') + ' Har kuni kiring!</h3><p>Ketma-ket kunlar: <b>' + (d.daily.streak || 0) + '</b> / 7. Har kuni bonus oshib boradi.</p></div>' +
      '<div class="row">' + DR.priceHTML({ money: dp.money, gems: dp.gems }) + '<button class="btn go" id="daily" ' + (ready ? '' : 'disabled') + '>' + (ready ? 'Olish' : 'Ertaga') + '</button></div></div></div>' +
      '<div class="sect">Almazni pulga almashtirish</div><div class="grid">' + packs.map(p =>
        '<div class="card"><h3>' + DR.ic('gem') + ' ' + p[0] + ' almaz</h3><p>' + (p[1] > 1 ? '+' + Math.round((p[1] - 1) * 100) + '% bonus' : 'Oddiy kurs') + '</p><div class="row sp">' +
        DR.priceHTML({ money: Math.round(p[0] * rate * p[1] / 50) * 50 }) + '<button class="btn gemb sm" data-ex="' + p[0] + '" data-b="' + p[1] + '">Almashtirish</button></div></div>').join('') + '</div>' +
      '<div class="sect">Almaz qayerdan olinadi?</div><div class="card"><p>• Karyera bosslari: 10–60 almaz<br>• Turnir g\'olibi: 8–24 almaz<br>• Har yangi daraja: 5 almaz<br>• Kunlik bonus va vaqtga qarshi rekordlar</p><p>Kurs darajangizga qarab oshadi: hozir 1 almaz = ' + DR.fmt(rate) + ' $.</p></div>';
    const body = DR.UI.page("Do'kon", html);
    const db = body.querySelector('#daily');
    if (db) db.onclick = claimDaily;
    body.querySelectorAll('[data-ex]').forEach(b => (b.onclick = () => {
      const r = G().exchange(+b.dataset.ex, +b.dataset.b);
      if (!r.ok) { DR.Audio.error(); DR.UI.toast(r.err, 'bad'); return; }
      DR.Audio.buy(); DR.UI.toast('+' + DR.fmt(r.money) + ' $', 'gold'); DR.UI.topbar();
    }));
  }

  function claimDaily() {
    const p = G().claimDaily();
    if (!p) return;
    DR.Audio.win();
    DR.UI.topbar();
    DR.UI.modal({ title: 'Kunlik bonus!', html: '<p>' + p.streak + '-kun ketma-ket. Ertaga ham kiring!</p><div class="reward">' + DR.priceHTML({ money: p.money, gems: p.gems }) + '</div>', buttons: [{ label: 'Rahmat!', cls: 'primary' }] });
    if (DR.UI.current() === 'hub') hubInfo(); else if (DR.UI.current() === 'page') shop();
  }

  /* ---------- profil va sozlamalar ---------- */
  function profile() {
    const d = DR.Save.data, s = d.stats;
    const sw = (id, on, label) => '<div class="set-row"><span>' + label + '</span><button class="switch ' + (on ? 'on' : '') + '" id="' + id + '" aria-label="' + label + '"></button></div>';
    DR.UI.modal({
      title: d.name,
      html: '<div class="row" style="margin-bottom:12px"><canvas id="pf-av" width="140" height="140" style="width:70px;height:70px;border-radius:50%"></canvas><div><b>' + (d.gender === 'f' ? 'Qiz bola' : "O'g'il bola") + '</b> · ' + d.level + '-daraja<br><small style="color:var(--mute)">' + DR.fmt(d.xp) + ' / ' + DR.fmt(DR.xpNeed(d.level)) + ' XP</small></div></div>' +
        '<div class="rstats">' +
        '<div><span>Poygalar</span><b>' + s.races + '</b></div><div><span>G\'alabalar</span><b>' + s.wins + (s.races ? ' (' + Math.round((s.wins / s.races) * 100) + '%)' : '') + '</b></div>' +
        '<div><span>Mukammal uzatma</span><b>' + s.perfect + '</b></div><div><span>Maks. tezlik</span><b>' + Math.round(s.top * 3.6) + ' km/s</b></div>' +
        '<div><span>Eng yaxshi 1/4</span><b>' + DR.timeStr(s.best402) + '</b></div><div><span>Eng yaxshi 1/2</span><b>' + DR.timeStr(s.best804) + '</b></div>' +
        '<div><span>Karyera</span><b>' + d.career.done + ' / ' + DR.CAREER.length + '</b></div><div><span>Turnir g\'alabasi</span><b>' + s.tourWins + '</b></div></div>' +
        sw('st-sound', d.settings.sound, 'Ovoz') + sw('st-vib', d.settings.vib, 'Tebranish (telefon)'),
      buttons: [{ label: DR.ic('logout') + ' Chiqish', cls: 'ghost', onClick: logout }, { label: 'Yopish', cls: 'primary' }],
      onOpen: m => {
        DR.paintAvatar(m.querySelector('#pf-av'), d.avatar, d.gender);
        m.querySelector('#st-sound').onclick = e => { d.settings.sound = !d.settings.sound; e.currentTarget.classList.toggle('on', d.settings.sound); G().save(); if (d.settings.sound) DR.Audio.click(); };
        m.querySelector('#st-vib').onclick = e => { d.settings.vib = !d.settings.vib; e.currentTarget.classList.toggle('on', d.settings.vib); G().save(); DR.Audio.vibrate(30); };
      }
    });
  }
  function logout() {
    DR.Save.persist();
    DR.Auth.logout();
    DR.AuthUI.open();
  }

  DR.Menus = {
    hub, garage, dealer, shop, profile, claimDaily, hubInfo,
    enter(isNew) {
      DR.UI.topbar();
      if (isNew) {
        DR.UI.show('hub'); hubInfo(); hubLoop();
        DR.UI.modal({
          title: 'Xush kelibsiz, ' + DR.Save.data.name + '!',
          html: '<p>Garajingizda birinchi mashina — <b>Kometa 1.4</b>. Poygalarda pul va almaz yutib, uni tuning qiling yoki yangi mashina oling.</p>' +
            '<div class="rstats"><div><span>Gaz</span><b>↑ / W / GAZ</b></div><div><span>Start / uzatma</span><b>Probel / START</b></div><div><span>Nitro</span><b>N / NITRO</b></div><div><span>Pauza</span><b>Esc</b></div></div>' +
            '<p style="margin-top:10px">Strelka ko\'k zonaga kirganda uzatmani almashtiring — «MUKAMMAL» bonus beradi.</p>' +
            '<div class="reward">' + DR.priceHTML({ money: DR.ECON.startMoney, gems: DR.ECON.startGems }) + '</div>',
          buttons: [{ label: 'Poygaga!', cls: 'primary' }]
        });
      } else hub();
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.hub-nav [data-go]').forEach(b => b.addEventListener('click', () => {
      DR.Audio.init(); DR.Audio.click();
      const go = b.dataset.go;
      if (go === 'modes') DR.Modes.open();
      else if (go === 'tuning') DR.Tuning.open();
      else if (go === 'garage') garage();
      else if (go === 'dealer') dealer();
      else if (go === 'shop') shop();
    }));
    $('tb-profile').addEventListener('click', () => { DR.Audio.click(); profile(); });
    $('tb-settings').addEventListener('click', () => { DR.Audio.click(); profile(); });
    $('daily-pill').addEventListener('click', claimDaily);
  });
})();
