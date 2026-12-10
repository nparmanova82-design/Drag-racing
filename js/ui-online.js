/* Onlayn poyga: lobbi, xona kodi, o'yinchilar bilan 1v1 */
(function () {
  'use strict';
  const DR = window.DR;
  const N = () => DR.Net;
  let view = null, room = null, rooms = [], bound = false, myDist = 402, isPublic = true, raceDist = 402;

  const distTxt = d => (d === 804 ? '1/2 mil' : '1/4 mil');

  function statusHTML() {
    const s = N().status;
    const txt = s === 'on' ? 'Serverga ulandi' : s === 'connecting' ? 'Serverga ulanmoqda… (birinchi ulanish 1 daqiqagacha cho\'zilishi mumkin)' : 'Ulanmagan';
    return '<span class="net-dot ' + s + '"></span><b>' + txt + '</b>' + (s === 'on' ? '<small>Onlayn: ' + N().online + ' o\'yinchi</small>' : '');
  }
  function paintStatus() { const el = document.getElementById('on-status'); if (el) el.innerHTML = statusHTML(); }

  /* ---------- lobbi ---------- */
  function lobby() {
    view = 'lobby'; room = null;
    const body = DR.UI.page('Onlayn poyga', `
      <div class="card net-status" id="on-status">${statusHTML()}</div>
      <div class="grid" style="margin-top:12px">
        <div class="card">
          <h3>${DR.ic('flag')} Xona ochish</h3>
          <p>Yangi xona ochiladi va unga 5 belgili kod beriladi. Kodni do'stingizga yuboring.</p>
          <div class="tabs" id="on-dist"><button data-d="402" class="${myDist === 402 ? 'on' : ''}">1/4 mil</button><button data-d="804" class="${myDist === 804 ? 'on' : ''}">1/2 mil</button></div>
          <div class="tabs" id="on-vis"><button data-v="1" class="${isPublic ? 'on' : ''}">Ochiq xona</button><button data-v="0" class="${!isPublic ? 'on' : ''}">Yopiq (faqat kod)</button></div>
          <button class="btn primary big" id="on-create">Xona ochish</button>
        </div>
        <div class="card">
          <h3>${DR.ic('key')} Kod bilan kirish</h3>
          <p>Do'stingiz bergan xona kodini yozing.</p>
          <input class="code-input" id="on-code" maxlength="5" placeholder="KOD" autocomplete="off" autocapitalize="characters" spellcheck="false">
          <button class="btn go big" id="on-join" style="margin-top:10px">Kirish</button>
        </div>
      </div>
      <div class="sect">Ochiq xonalar</div>
      <div id="on-rooms"></div>`, () => { exit(); DR.Modes.open(); });
    body.querySelectorAll('#on-dist button').forEach(b => (b.onclick = () => { myDist = +b.dataset.d; DR.Audio.click(); body.querySelectorAll('#on-dist button').forEach(x => x.classList.toggle('on', x === b)); }));
    body.querySelectorAll('#on-vis button').forEach(b => (b.onclick = () => { isPublic = b.dataset.v === '1'; DR.Audio.click(); body.querySelectorAll('#on-vis button').forEach(x => x.classList.toggle('on', x === b)); }));
    const code = body.querySelector('#on-code');
    code.oninput = () => { code.value = code.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
    code.onkeydown = e => { if (e.key === 'Enter') joinCode(); };
    body.querySelector('#on-join').onclick = joinCode;
    body.querySelector('#on-create').onclick = () => {
      DR.Audio.click();
      if (!N().send({ t: 'create', dist: myDist, public: isPublic })) DR.UI.toast('Server bilan aloqa yo\'q, biroz kuting', 'bad');
    };
    renderRooms();
    if (N().status === 'on') N().send({ t: 'lobby' });
  }

  function joinCode() {
    const el = document.getElementById('on-code');
    const c = (el && el.value || '').trim().toUpperCase();
    if (c.length !== 5) { DR.Audio.error(); DR.UI.toast('Kod 5 belgidan iborat', 'bad'); return; }
    DR.Audio.click();
    if (!N().send({ t: 'join', code: c })) DR.UI.toast('Server bilan aloqa yo\'q, biroz kuting', 'bad');
  }

  function renderRooms() {
    const box = document.getElementById('on-rooms');
    if (!box || view !== 'lobby') return;
    if (!rooms.length) {
      box.innerHTML = '<div class="card"><p style="margin:0">Hozircha ochiq xonalar yo\'q. O\'zingiz xona oching yoki do\'stingizdan kod so\'rang!</p></div>';
      return;
    }
    box.innerHTML = '<div class="grid">' + rooms.map(r =>
      '<div class="card"><div class="row sp"><span class="room-code">' + DR.esc(r.code) + '</span><span class="tag">' + distTxt(r.dist) + '</span></div>' +
      '<h3 style="margin-top:8px">' + DR.esc(r.name) + '</h3><p>' + DR.esc(DR.carById(r.car).name) + ' · PR ' + (r.pr | 0) + '</p>' +
      '<button class="btn primary" style="width:100%" data-code="' + DR.esc(r.code) + '">' + DR.ic('flag') + 'Kirish</button></div>').join('') + '</div>';
    DR.fillIcons(box);
    box.querySelectorAll('[data-code]').forEach(b => (b.onclick = () => { DR.Audio.click(); N().send({ t: 'join', code: b.dataset.code }); }));
  }

  /* ---------- xona ---------- */
  function slotHTML(p, i) {
    if (!p) return '<div class="card slot empty"><div class="spinner"></div><h3>Raqib kutilmoqda…</h3><p>Xona kodini do\'stingizga yuboring</p></div>';
    const me = p.id === N().id;
    const car = DR.cleanRemoteCar(p.car);
    return '<div class="card slot ' + (me ? 'sel' : '') + '"><div class="row"><canvas class="av" data-av="' + i + '" width="112" height="112"></canvas><div><h3>' + DR.esc(p.name) + (me ? ' <small style="color:var(--mute)">(siz)</small>' : '') + '</h3>' +
      '<p style="margin:0">' + DR.esc(DR.carById(car.id).name) + ' · PR ' + (p.pr | 0) + '</p></div></div>' +
      '<canvas class="thumb" data-slot="' + i + '"></canvas>' +
      (p.ready ? '<span class="tag win">' + DR.ic('check') + ' Tayyor</span>' : '<span class="tag">Tayyor emas</span>') + '</div>';
  }

  function roomView() {
    if (!room) return lobby();
    view = 'room';
    const me = room.players.find(p => p.id === N().id);
    const two = [room.players[0] || null, room.players[1] || null];
    const body = DR.UI.page('Xona ' + room.code, `
      <div class="card code-card"><small>Xona kodi</small><div class="code-big">${DR.esc(room.code)}</div>
        <div class="row" style="justify-content:center"><button class="btn ghost sm" id="on-copy">Kodni nusxalash</button><span class="tag">${distTxt(room.dist)}</span><span class="tag">${room.public ? 'Ochiq xona' : 'Yopiq xona'}</span></div></div>
      <div class="grid slots" style="margin-top:12px">${slotHTML(two[0], 0)}${slotHTML(two[1], 1)}</div>
      <p style="color:var(--mute);text-align:center;margin:12px 0">Ikkala o'yinchi «Tayyorman» bosganda poyga avtomatik boshlanadi. Har kim o'z mashinasida poyga qiladi.</p>
      <div class="row" style="justify-content:center">
        <button class="btn ${me && me.ready ? 'ghost' : 'primary'} big" id="on-ready" style="max-width:320px">${me && me.ready ? 'Tayyor emasman' : 'Tayyorman!'}</button>
        <button class="btn ghost" id="on-leave">Xonadan chiqish</button>
      </div>`, () => { N().send({ t: 'leave' }); });
    body.querySelectorAll('canvas[data-slot]').forEach(cv => DR.thumb(cv, DR.cleanRemoteCar(two[+cv.dataset.slot].car)));
    body.querySelectorAll('canvas[data-av]').forEach(cv => { const p = two[+cv.dataset.av]; DR.paintAvatar(cv, p.avatar, p.gender); });
    body.querySelector('#on-ready').onclick = () => { DR.Audio.click(); N().send({ t: 'ready', on: !(me && me.ready) }); };
    body.querySelector('#on-leave').onclick = () => { DR.Audio.click(); N().send({ t: 'leave' }); };
    body.querySelector('#on-copy').onclick = () => {
      try { navigator.clipboard.writeText(room.code).then(() => DR.UI.toast('Kod nusxalandi: ' + room.code, 'ok'), () => DR.UI.toast('Kod: ' + room.code)); }
      catch (e) { DR.UI.toast('Kod: ' + room.code); }
    };
  }

  /* ---------- poyga ---------- */
  function startRace(m) {
    if (!m.opp) return;
    const oppCar = DR.cleanRemoteCar(m.opp.car);
    raceDist = m.dist;
    view = 'race';
    DR.UI.closeModal();
    DR.Race.start({
      mode: 'online', dist: m.dist, oppName: m.opp.name, title: 'Onlayn poyga · xona ' + (room ? room.code : ''),
      opponent: { owned: oppCar, spec: DR.Phys.spec(oppCar) },
      net: {
        green: m.green, oppId: m.opp.id,
        state: st => N().send(Object.assign({ t: 'st' }, st)),
        fin: f => N().send(Object.assign({ t: 'fin', race: m.race }, f))
      },
      onEnd: res => result(res)
    });
  }

  function result(res) {
    const out = DR.Game.finishRace({ mode: 'online', dist: raceDist }, res);
    view = 'room';
    if (room) roomView(); else lobby();
    let title, cls = res.win ? 'win' : 'lose', sub = '';
    if (res.win && res.forfeit) { title = "G'ALABA!"; sub = 'Raqib poygani tark etdi'; }
    else if (res.win && res.oppFalse) { title = "G'ALABA!"; sub = 'Raqib falstart qildi'; }
    else if (res.win) title = "G'ALABA!";
    else if (res.falseStart) title = 'FALSTART';
    else if (res.quit) { title = "MAG'LUBIYAT"; sub = 'Poyga tark etildi'; }
    else if (res.noResult) { title = 'NATIJA YO\'Q'; sub = 'Server bilan aloqa uzildi'; }
    else title = "MAG'LUBIYAT";
    if (!sub && res.oppTime && res.playerTime) sub = 'Farq: ' + Math.abs(res.oppTime - res.playerTime).toFixed(3) + ' s';
    const stats = res.falseStart || res.quit || res.playerTime == null ? '' : '<div class="rstats">' +
      '<div><span>Siz</span><b>' + DR.timeStr(res.playerTime) + '</b></div><div><span>Raqib</span><b>' + DR.timeStr(res.oppTime) + '</b></div>' +
      '<div><span>Reaksiya</span><b>' + DR.timeStr(res.react) + '</b></div><div><span>Maks. tezlik</span><b>' + Math.round((res.top || 0) * 3.6) + ' km/s</b></div></div>';
    let extra = '';
    if (out.ups.length) {
      const u = out.ups[out.ups.length - 1];
      extra = '<div class="reward" style="flex-direction:column;align-items:center;gap:6px;background:rgba(53,224,122,.08);border-color:rgba(53,224,122,.35)"><b style="font-family:var(--hd);font-size:20px;color:var(--go)">YANGI DARAJA: ' + u.level + '!</b>' +
        DR.priceHTML({ money: out.ups.reduce((a, x) => a + x.money, 0), gems: out.ups.reduce((a, x) => a + x.gems, 0) }) + '</div>';
    }
    const reward = extra + '<div class="reward">' + (out.money || out.gems ? DR.priceHTML({ money: out.money, gems: out.gems }) : '<span class="price">Mukofot yo\'q</span>') + '<span class="price" style="color:var(--mute)">+' + out.xp + ' XP</span></div>';
    DR.UI.topbar();
    const btns = [];
    if (room && room.players.length === 2) btns.push({ label: 'Revansh!', cls: 'primary', onClick: () => N().send({ t: 'ready', on: true }) });
    btns.push({ label: 'Xona', cls: 'ghost' });
    btns.push({ label: 'Chiqish', cls: 'ghost', onClick: () => N().send({ t: 'leave' }) });
    DR.UI.modal({ html: '<div class="result-head ' + cls + '"><h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + stats + reward, buttons: btns, noClose: true });
  }

  /* ---------- server xabarlari ---------- */
  function bind() {
    if (bound) return;
    bound = true;
    const net = N();
    net.on('status', s => {
      paintStatus();
      if (s === 'connecting' && view === 'race') DR.Race.netResult(null);
      if (s === 'on' && view === 'lobby') net.send({ t: 'lobby' });
      if (s === 'connecting' && (view === 'room')) { room = null; DR.UI.toast('Aloqa uzildi, qayta ulanmoqda…', 'bad'); lobby(); }
    });
    net.on('welcome', () => paintStatus());
    net.on('rooms', m => { rooms = m.rooms || []; paintStatus(); renderRooms(); });
    net.on('room', m => { room = m.room; if (view !== 'race') roomView(); });
    net.on('left', () => { room = null; if (view !== 'race') lobby(); });
    net.on('error', m => { DR.Audio.error(); DR.UI.toast(m.text || 'Xato', 'bad'); });
    net.on('info', m => DR.UI.toast(m.text));
    net.on('start', startRace);
    net.on('st', m => DR.Race.netState(m));
    net.on('ofin', m => DR.Race.netOppFin(m));
    net.on('result', m => DR.Race.netResult(m));
  }

  function exit() { view = null; room = null; N().close(); }

  DR.Online = {
    open() { bind(); DR.Audio.init(); N().connect(); if (room) roomView(); else lobby(); },
    exit
  };

  // Onlayn bo'limdan boshqa ekranga o'tilsa — xonadan chiqib, aloqani yopamiz
  document.addEventListener('screen', e => {
    if (!view) return;
    if (e.detail === 'race' || e.detail === 'page') return;
    if (e.detail === 'hub' || e.detail === 'tuning' || e.detail === 'auth') { if (room) N().send({ t: 'leave' }); exit(); }
  });
})();
