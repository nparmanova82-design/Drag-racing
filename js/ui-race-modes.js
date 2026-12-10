/* Poyga rejimlari: Karyera, Ko'cha, Turnir, Vaqtga qarshi + natija oynasi */
(function () {
  'use strict';
  const DR = window.DR;
  const G = () => DR.Game;
  const distName = d => (d === 402 ? '1/4 mil (402 m)' : '1/2 mil (804 m)');
  let tour = null;

  function distToggle() {
    const d = DR.Save.data.settings.dist;
    return '<div class="tabs" id="dist-tabs" style="max-width:420px"><button data-d="402" class="' + (d === 402 ? 'on' : '') + '">1/4 mil</button><button data-d="804" class="' + (d === 804 ? 'on' : '') + '">1/2 mil</button></div>';
  }
  function bindDist(body, cb) {
    body.querySelectorAll('#dist-tabs button').forEach(b => (b.onclick = () => { DR.Save.data.settings.dist = +b.dataset.d; G().save(); DR.Audio.click(); cb(); }));
  }

  /* ---------- rejim tanlash ---------- */
  function open() {
    const d = DR.Save.data, next = DR.CAREER[d.career.done];
    const modes = [
      { id: 'career', ic: 'career', col: '#ff3b30', name: 'Karyera', desc: '5 bob, 40 bosqich, har bob oxirida boss. Almaz shu yerda!', foot: next ? '<span class="tag">' + DR.CHAPTERS[next.ch].name + ' · ' + next.n + '/8</span>' : '<span class="tag win">Tugatilgan!</span>' },
      { id: 'street', ic: 'road', col: '#ffb31a', name: "Ko'cha poygasi", desc: 'Tasodifiy raqiblar, pul tikish. Qiyin raqib — katta pul.', foot: '<span class="tag">3 ta raqib</span>' },
      { id: 'tourney', ic: 'trophy', col: '#4cc9ff', name: 'Turnir', desc: "3 bosqichli pley-off. Kirish to'lovi bor, g'olibga pul va almaz.", foot: DR.priceHTML(G().tourneyPrize()) },
      { id: 'online', ic: 'globe', col: '#b46bff', name: 'Onlayn poyga', desc: "Boshqa o'yinchilar bilan 1v1. Xona oching yoki do'stingiz kodini yozing.", foot: '<span class="tag" style="background:rgba(180,107,255,.18);color:#d2a8ff">YANGI · Multiplayer</span>' },
      { id: 'time', ic: 'timer', col: '#35e07a', name: 'Vaqtga qarshi', desc: "Yolg'iz poyga: o'z rekordingizni yangilang.", foot: '<span class="tag">Rekord = +2 almaz</span>' }
    ];
    const body = DR.UI.page('Poyga rejimlari', '<div class="grid">' + modes.map(m =>
      '<div class="card mode" data-m="' + m.id + '" tabindex="0"><div class="big-ic" style="background:' + DR.Color.rgba(m.col, 0.15) + ';color:' + m.col + '">' + DR.ic(m.ic) + '</div><h3>' + m.name + '</h3><p>' + m.desc + '</p><div class="foot">' + m.foot + '</div></div>').join('') + '</div>');
    body.querySelectorAll('[data-m]').forEach(c => (c.onclick = () => { DR.Audio.click(); ({ career, street, tourney, time: timeAttack, online: () => DR.Online.open() })[c.dataset.m](); }));
  }

  /* ---------- pre-race oynasi ---------- */
  function preRace(opp, info, onGo) {
    const me = G().activeCar();
    const myPR = DR.Phys.rating(DR.Phys.estimate(me, 402).time);
    const oppPR = DR.Phys.rating(DR.Phys.simulate(opp.spec, 402).time);
    const diff = myPR - oppPR;
    DR.UI.modal({
      title: (opp.boss ? 'BOSS: ' : '') + opp.name,
      html: '<canvas class="thumb" id="pre-car" style="width:100%;height:110px"></canvas>' +
        '<div class="rstats"><div><span>Raqib mashinasi</span><b>' + DR.esc(DR.carById(opp.owned.id).name) + '</b></div><div><span>Masofa</span><b>' + (info.dist === 402 ? '1/4 mil' : '1/2 mil') + '</b></div>' +
        '<div><span>Sizning PR</span><b>' + myPR + '</b></div><div><span>Raqib PR</span><b style="color:' + (diff >= 0 ? 'var(--go)' : '#ff6b62') + '">' + oppPR + '</b></div></div>' +
        (diff < -40 ? '<p style="margin-top:10px;color:#ff9b94">Raqib ancha kuchli. Tuning qilish tavsiya etiladi.</p>' : '') +
        (info.html || ''),
      buttons: [{ label: 'Orqaga', cls: 'ghost' }, { label: DR.ic('flag') + ' Poyga!', cls: 'primary', onClick: onGo }],
      onOpen: m => DR.thumb(m.querySelector('#pre-car'), opp.owned)
    });
  }

  /* ---------- karyera ---------- */
  function career() {
    const d = DR.Save.data;
    let html = '';
    DR.CHAPTERS.forEach((ch, ci) => {
      const lv = DR.CAREER.filter(l => l.ch === ci);
      const doneN = lv.filter(l => l.idx < d.career.done).length;
      html += '<div class="chapter"><div class="chapter-head"><h3>' + (ci + 1) + '. ' + ch.name + '</h3><span class="tag ' + (doneN === 8 ? 'win' : '') + '">' + doneN + '/8 · ' + DR.TIERS[ci] + '-klass</span></div><div class="levels">' +
        lv.map(l => {
          const st = l.idx < d.career.done ? 'done' : l.idx === d.career.done ? 'next' : 'lockd';
          return '<button class="lvl ' + st + (l.boss ? ' boss' : '') + '" data-l="' + l.idx + '"><small>' + (l.boss ? 'BOSS' : 'Bosqich ' + l.n) + ' · ' + (l.dist === 402 ? '1/4' : '1/2') + ' mil</small><b>' + DR.esc(l.name) + '</b><small>' + DR.esc(DR.carById(l.carId).name) + ' · St.' + l.stage + '</small>' +
            '<div class="row" style="gap:6px;margin-top:auto">' + (st === 'done' ? '<span class="tag win">' + DR.ic('check') + '</span>' + DR.priceHTML({ money: Math.round(l.money * 0.4 / 50) * 50 }) : DR.priceHTML({ money: l.money, gems: l.gems })) + '</div></button>';
        }).join('') + '</div></div>';
    });
    const body = DR.UI.page('Karyera', html, open);
    body.querySelectorAll('[data-l]').forEach(b => (b.onclick = () => { DR.Audio.click(); careerLevel(DR.CAREER[+b.dataset.l]); }));
    const nx = body.querySelector('.lvl.next');
    if (nx) setTimeout(() => nx.scrollIntoView({ block: 'center', behavior: 'smooth' }), 120);
  }
  function careerLevel(lvl) {
    const opp = G().careerOpp(lvl);
    const first = lvl.idx === DR.Save.data.career.done;
    preRace(opp, { dist: lvl.dist, html: '<div class="reward">' + DR.priceHTML(first ? { money: lvl.money, gems: lvl.gems } : { money: Math.round(lvl.money * 0.4 / 50) * 50 }) + '</div>' }, () => {
      DR.Race.start({
        mode: 'career', level: lvl, dist: lvl.dist, opponent: opp, oppName: opp.name,
        title: 'Karyera · ' + DR.CHAPTERS[lvl.ch].name + ' · ' + (lvl.boss ? 'BOSS' : 'Bosqich ' + lvl.n),
        onEnd: res => result({ mode: 'career', level: lvl, dist: lvl.dist }, res)
      });
    });
  }

  /* ---------- ko'cha ---------- */
  function street(refresh) {
    const dist = DR.Save.data.settings.dist;
    const list = G().streetList(dist, refresh === true);
    const html = '<div class="row sp" style="margin-bottom:12px">' + distToggle() + '<button class="btn ghost sm" id="st-ref">' + DR.ic('refresh') + 'Boshqa raqiblar</button></div><div class="grid">' +
      list.map((o, i) => '<div class="card"><div class="row sp"><span class="tag diff-' + o.diff.id + '">' + o.diff.name + '</span><span class="tag">PR ' + DR.Phys.rating(DR.Phys.simulate(o.spec, 402).time) + '</span></div>' +
        '<h3 style="margin-top:6px">' + DR.esc(o.name) + '</h3><p>' + DR.esc(DR.carById(o.owned.id).name) + '</p><canvas class="thumb" data-i="' + i + '"></canvas>' +
        '<div class="rstats" style="margin-bottom:10px"><div><span>Yutuq</span><b style="color:var(--amber)">$' + DR.fmt(o.reward) + '</b></div><div><span>Tikish</span><b>' + (o.stake ? '$' + DR.fmt(o.stake) : 'Yo\'q') + '</b></div></div>' +
        '<button class="btn primary" style="width:100%" data-go="' + i + '">' + DR.ic('flag') + 'Poyga</button></div>').join('') + '</div>' +
      '<p style="color:var(--mute);font-size:14px;margin-top:12px">Tikish yutqazilsa qaytmaydi. G\'alabada tikish + yutuq olasiz.</p>';
    const body = DR.UI.page("Ko'cha poygasi", html, open);
    body.querySelectorAll('canvas[data-i]').forEach(cv => DR.thumb(cv, list[+cv.dataset.i].owned));
    bindDist(body, () => street());
    body.querySelector('#st-ref').onclick = () => { DR.Audio.click(); street(true); };
    body.querySelectorAll('[data-go]').forEach(b => (b.onclick = () => {
      const o = list[+b.dataset.go];
      if (o.stake && !G().can({ money: o.stake })) { DR.Audio.error(); DR.UI.toast('Tikish uchun pul yetarli emas', 'bad'); return; }
      preRace(o, { dist, html: '<div class="reward">' + DR.priceHTML({ money: o.reward }) + '</div>' }, () => {
        if (o.stake) { G().spend({ money: o.stake }); DR.UI.topbar(); }
        DR.Race.start({
          mode: 'street', dist, opponent: o, oppName: o.name, title: "Ko'cha poygasi · " + o.diff.name,
          onEnd: res => result({ mode: 'street', dist, reward: o.reward, stake: o.stake }, res)
        });
      });
    }));
  }

  /* ---------- turnir ---------- */
  function tourney() {
    const dist = DR.Save.data.settings.dist, fee = G().tourneyFee(), prize = G().tourneyPrize();
    const html = distToggle() + '<div class="card" style="margin-top:12px"><h3>' + DR.ic('trophy') + ' Tungi kubok</h3><p>Ketma-ket 3 raqibni yenging: chorak final, yarim final va final. Har bosqichda raqib kuchliroq. Bitta mag\'lubiyat — turnirdan chiqasiz.</p>' +
      '<div class="rstats"><div><span>Kirish to\'lovi</span><b>$' + DR.fmt(fee) + '</b></div><div><span>Masofa</span><b>' + distName(dist) + '</b></div></div>' +
      '<div class="reward">' + DR.priceHTML(prize) + '</div><button class="btn primary big" id="t-go">Turnirga yozilish</button></div>';
    const body = DR.UI.page('Turnir', html, open);
    bindDist(body, tourney);
    body.querySelector('#t-go').onclick = () => {
      if (!G().spend({ money: fee })) { DR.Audio.error(); DR.UI.toast('Kirish to\'lovi uchun pul yetarli emas', 'bad'); return; }
      DR.UI.topbar();
      tour = { dist, round: 0 };
      tourRound();
    };
  }
  function tourRound() {
    const names = ['Chorak final', 'Yarim final', 'FINAL'];
    const opp = G().tourneyOpp(tour.round, tour.dist);
    preRace(opp, { dist: tour.dist, html: '<p style="margin-top:10px;text-align:center"><b>' + names[tour.round] + '</b> · ' + (tour.round + 1) + '/3</p>' }, () => {
      DR.Race.start({
        mode: 'tourney', dist: tour.dist, opponent: opp, oppName: opp.name, title: 'Turnir · ' + names[tour.round],
        onEnd: res => result({ mode: 'tourney', dist: tour.dist, round: tour.round }, res)
      });
    });
    // "Orqaga" bosilsa turnir bekor bo'ladi (to'lov qaytmaydi) — ogohlantiramiz
    const back = document.querySelector('#modal .mbtns .btn.ghost');
    if (back) back.textContent = 'Turnirni tark etish';
  }

  /* ---------- vaqtga qarshi ---------- */
  function timeAttack() {
    const dist = DR.Save.data.settings.dist, me = G().activeCar();
    const rec = DR.Save.data.records[me.id + '_' + dist];
    const est = DR.Phys.estimate(me, dist).time;
    const html = distToggle() + '<div class="card" style="margin-top:12px"><h3>' + DR.ic('timer') + ' Vaqtga qarshi</h3><p>Raqibsiz poyga. Reaksiya, start va uzatmalarni mashq qiling. Har yugurish kichik pul beradi, rekord — 2 almaz.</p>' +
      '<div class="rstats"><div><span>Mashina</span><b>' + DR.esc(DR.carById(me.id).name) + '</b></div><div><span>Masofa</span><b>' + distName(dist) + '</b></div>' +
      '<div><span>Rekordingiz</span><b>' + DR.timeStr(rec) + '</b></div><div><span>Nazariy eng yaxshi</span><b>' + est.toFixed(3) + ' s</b></div></div>' +
      '<button class="btn primary big" id="ta-go" style="margin-top:12px">Start</button></div>';
    const body = DR.UI.page('Vaqtga qarshi', html, open);
    bindDist(body, timeAttack);
    body.querySelector('#ta-go').onclick = () => DR.Race.start({
      mode: 'time', dist, record: rec, title: 'Vaqtga qarshi · ' + distName(dist),
      onEnd: res => result({ mode: 'time', dist }, res)
    });
  }

  /* ---------- natija ---------- */
  function result(cfg, res) {
    const out = G().finishRace(cfg, res);
    DR.Menus.hub();
    const isTime = cfg.mode === 'time';
    let head;
    if (res.falseStart) head = '<div class="result-head lose"><h2>FALSTART</h2><p>Yashil chiroqdan oldin start bosildi</p></div>';
    else if (res.quit) head = '<div class="result-head lose"><h2>MAG\'LUBIYAT</h2><p>Poyga tark etildi</p></div>';
    else if (isTime) head = '<div class="result-head win"><h2>' + (out.record ? 'YANGI REKORD!' : 'NATIJA') + '</h2></div>';
    else head = '<div class="result-head ' + (res.win ? 'win' : 'lose') + '"><h2>' + (res.win ? "G'ALABA!" : "MAG'LUBIYAT") + '</h2>' + (res.oppTime && res.playerTime ? '<p>Farq: ' + Math.abs(res.oppTime - res.playerTime).toFixed(3) + ' s</p>' : '') + '</div>';
    const lt = { perfect: 'Mukammal', spin: 'Sirpanish', bog: "Bo'g'ilish" }[res.launch] || '—';
    const stats = res.falseStart || res.quit ? '' : '<div class="rstats">' +
      '<div><span>Reaksiya</span><b>' + DR.timeStr(res.react) + '</b></div><div><span>Vaqt (ET)</span><b>' + DR.timeStr(res.et) + '</b></div>' +
      (isTime ? '' : '<div><span>Siz (umumiy)</span><b>' + DR.timeStr(res.playerTime) + '</b></div><div><span>Raqib</span><b>' + DR.timeStr(res.oppTime) + '</b></div>') +
      '<div><span>0–100 km/s</span><b>' + DR.timeStr(res.t100) + '</b></div><div><span>Maks. tezlik</span><b>' + Math.round(res.top * 3.6) + ' km/s</b></div>' +
      '<div><span>Start</span><b>' + lt + '</b></div><div><span>Mukammal uzatma</span><b>' + res.perfect + ' / ' + res.shifts + '</b></div></div>';
    const reward = '<div class="reward">' + (out.money || out.gems ? DR.priceHTML({ money: out.money, gems: out.gems }) : '<span class="price">Mukofot yo\'q</span>') + '<span class="price" style="color:var(--mute)">+' + out.xp + ' XP</span></div>';
    const btns = [];
    if (cfg.mode === 'career') {
      const next = DR.CAREER[DR.Save.data.career.done];
      if (res.win && next && next.idx === cfg.level.idx + 1) btns.push({ label: 'Keyingi bosqich', cls: 'primary', onClick: () => careerLevel(next) });
      else btns.push({ label: 'Qayta urinish', cls: 'primary', onClick: () => careerLevel(cfg.level) });
      btns.push({ label: 'Karyera xaritasi', cls: 'ghost', onClick: career });
    } else if (cfg.mode === 'street') {
      btns.push({ label: 'Yana poyga', cls: 'primary', onClick: () => street(true) });
    } else if (cfg.mode === 'tourney') {
      if (res.win && cfg.round < 2) { tour.round++; btns.push({ label: 'Keyingi raund', cls: 'primary', onClick: tourRound }); }
      else { tour = null; btns.push({ label: 'Turnirlar', cls: 'primary', onClick: tourney }); }
    } else btns.push({ label: 'Qayta', cls: 'primary', onClick: timeAttack });
    if (!res.win && !isTime) btns.push({ label: DR.ic('wrench') + 'Tuning', cls: 'ghost', onClick: () => DR.Tuning.open() });
    btns.push({ label: 'Garaj', cls: 'ghost' });
    let extra = '';
    if (cfg.mode === 'tourney') {
      if (res.win && cfg.round === 2) extra = '<p style="text-align:center;color:var(--amber);font-weight:800">Siz turnir chempionisiz!</p>';
      else if (res.win) extra = '<p style="text-align:center">' + (cfg.round + 1) + '/3 raund yutildi. Davom eting!</p>';
      else extra = '<p style="text-align:center">Turnirdan chiqdingiz.</p>';
    }
    if (cfg.mode === 'career' && out.first && cfg.level.boss) extra = '<p style="text-align:center;color:var(--amber);font-weight:800">Boss mag\'lub etildi! Yangi bob ochildi.</p>';
    if (out.ups.length) {
      const u = out.ups[out.ups.length - 1];
      extra += '<div class="reward" style="flex-direction:column;align-items:center;gap:6px;background:rgba(53,224,122,.08);border-color:rgba(53,224,122,.35)"><b style="font-family:var(--hd);font-size:20px;color:var(--go)">YANGI DARAJA: ' + u.level + '!</b>' +
        DR.priceHTML({ money: out.ups.reduce((a, x) => a + x.money, 0), gems: out.ups.reduce((a, x) => a + x.gems, 0) }) + '</div>';
    }
    DR.UI.topbar();
    DR.UI.modal({ html: head + stats + extra + reward, buttons: btns, noClose: true });
  }

  DR.Modes = { open, career, street, tourney, timeAttack };
})();
