/* Multiplayer ulanish (WebSocket) */
(function () {
  'use strict';
  const DR = window.DR;

  function serverURL() {
    try {
      const q = new URLSearchParams(location.search).get('mp');
      if (q) return q;
    } catch (e) { /* */ }
    const h = location.hostname;
    if (location.protocol.startsWith('http') && (h === 'localhost' || h === '127.0.0.1' || /^192\.168\./.test(h))) return 'ws://' + h + ':8090/ws';
    return 'wss://nitro-drag-mp.onrender.com/ws';
  }

  const handlers = {};
  let ws = null, wantOpen = false, retryT = 0, tries = 0, pingT = 0;

  const Net = (DR.Net = {
    url: serverURL(),
    id: null,
    online: 0,
    status: 'off', // off | connecting | on
    on(type, fn) { (handlers[type] = handlers[type] || []).push(fn); },
    off(type, fn) { handlers[type] = (handlers[type] || []).filter(f => f !== fn); },
    emit(type, m) { (handlers[type] || []).slice().forEach(f => { try { f(m); } catch (e) { console.error(e); } }); },

    setStatus(s) { this.status = s; this.emit('status', s); },

    connect() {
      wantOpen = true;
      if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
      this.setStatus('connecting');
      // Render bepul serveri uxlab qolgan bo'lsa — uyg'otamiz
      try { fetch(this.url.replace(/^ws/, 'http').replace(/\/ws$/, '/health'), { mode: 'no-cors' }).catch(() => {}); } catch (e) { /* */ }
      try { ws = new WebSocket(this.url); } catch (e) { return this.retry(); }
      ws.onopen = () => { tries = 0; this.hello(); };
      ws.onmessage = ev => {
        let m;
        try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.t === 'welcome') { this.id = m.id; this.online = m.online; this.setStatus('on'); }
        if (m.online != null) this.online = m.online;
        this.emit(m.t, m);
      };
      ws.onclose = () => { ws = null; this.id = null; if (wantOpen) this.retry(); else this.setStatus('off'); };
      ws.onerror = () => { /* onclose keyin keladi */ };
      clearInterval(pingT);
      pingT = setInterval(() => this.send({ t: 'ping', ts: Date.now() }), 25000);
    },
    retry() {
      this.setStatus('connecting');
      clearTimeout(retryT);
      tries++;
      retryT = setTimeout(() => this.connect(), Math.min(8000, 1000 + tries * 1200));
    },
    close() {
      wantOpen = false;
      clearTimeout(retryT); clearInterval(pingT);
      if (ws) { try { ws.close(); } catch (e) { /* */ } }
      ws = null; this.id = null;
      this.setStatus('off');
    },
    send(obj) {
      if (ws && ws.readyState === 1) { ws.send(JSON.stringify(obj)); return true; }
      return false;
    },
    hello() {
      const d = DR.Save.data, car = DR.Game.activeCar();
      this.send({
        t: 'hello', name: d.name, gender: d.gender, avatar: d.avatar,
        car: { id: car.id, up: car.up, look: car.look },
        pr: DR.Phys.rating(DR.Phys.estimate(car, 402).time)
      });
    }
  });

  /* Serverdan kelgan raqib mashinasini xavfsiz holatga keltirish */
  DR.cleanRemoteCar = function (car) {
    car = car || {};
    const id = DR.CARS.some(c => c.id === car.id) ? car.id : 'kometa';
    const o = DR.makeOwnedCar(id);
    Object.keys(o.up).forEach(k => { const v = car.up && car.up[k]; o.up[k] = Math.max(0, Math.min(5, Math.round(+v || 0))); });
    const L = car.look || {};
    Object.keys(o.look).forEach(k => {
      const v = L[k];
      if (k === 'tint') { if (v != null) o.look.tint = Math.max(0, Math.min(3, Math.round(+v || 0))); return; }
      if (typeof v === 'string' && /^(#[0-9a-fA-F]{3,8}|[a-z]{1,12})$/.test(v)) o.look[k] = v;
    });
    return o;
  };
})();
