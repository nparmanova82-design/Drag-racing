/* Ro'yxatdan o'tish va kirish ekrani */
(function () {
  'use strict';
  const DR = window.DR;
  const $ = id => document.getElementById(id);
  let gender = 'm', preset = 0, suit = null, bound = false;

  function profile() {
    const p = DR.AVATAR_PRESETS[gender][preset];
    return { gender, avatar: { skin: p.skin, hair: p.hair, style: p.style, suit: suit || (gender === 'f' ? '#ff4fa0' : '#ff3b30') } };
  }

  function renderPickers() {
    document.body.classList.toggle('girl', gender === 'f');
    $('reg-gender').querySelectorAll('button').forEach(b => {
      b.classList.toggle('on', b.dataset.g === gender);
      const g = b.dataset.g, p = DR.AVATAR_PRESETS[g][0];
      DR.paintAvatar(b.querySelector('canvas'), { skin: p.skin, hair: p.hair, style: p.style, suit: g === 'f' ? '#ff4fa0' : '#ff3b30' }, g);
    });
    const av = $('reg-avatars');
    av.innerHTML = DR.AVATAR_PRESETS[gender].map((p, i) => '<button type="button" data-i="' + i + '" class="' + (i === preset ? 'on' : '') + '" aria-label="Qiyofa ' + (i + 1) + '"><canvas width="120" height="120"></canvas></button>').join('');
    av.querySelectorAll('button').forEach(b => {
      const p = DR.AVATAR_PRESETS[gender][+b.dataset.i];
      DR.paintAvatar(b.querySelector('canvas'), Object.assign({}, p, { suit: profile().avatar.suit }), gender);
      b.onclick = () => { preset = +b.dataset.i; DR.Audio.click(); renderPickers(); };
    });
    const sw = $('reg-suit');
    const cur = profile().avatar.suit;
    sw.innerHTML = DR.SUITS.map(c => '<button type="button" class="sw' + (c === cur ? ' on' : '') + '" data-c="' + c + '" style="background:' + c + '" aria-label="Kombinezon rangi"></button>').join('');
    sw.querySelectorAll('button').forEach(b => (b.onclick = () => { suit = b.dataset.c; DR.Audio.click(); renderPickers(); }));
  }

  function renderKnown() {
    const accs = DR.Auth.accounts(), keys = Object.keys(accs);
    const box = $('known-accs');
    if (!keys.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<div class="lbl" style="flex-basis:100%">Shu qurilmadagi akkauntlar</div>' + keys.slice(0, 8).map(k => '<button type="button" data-k="' + DR.esc(k) + '"><canvas width="60" height="60"></canvas>' + DR.esc(accs[k].name) + '</button>').join('');
    box.querySelectorAll('button[data-k]').forEach(b => {
      const a = accs[b.dataset.k];
      DR.paintAvatar(b.querySelector('canvas'), a.avatar, a.gender);
      b.onclick = () => { $('log-name').value = a.name; $('log-pass').focus(); };
    });
  }

  function tab(t) {
    $('auth-tabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    $('form-reg').hidden = t !== 'reg';
    $('form-login').hidden = t !== 'login';
    if (t === 'login') renderKnown();
  }

  function bind() {
    if (bound) return;
    bound = true;
    $('auth-tabs').querySelectorAll('button').forEach(b => (b.onclick = () => { DR.Audio.init(); DR.Audio.click(); tab(b.dataset.tab); }));
    $('reg-gender').querySelectorAll('button').forEach(b => (b.onclick = () => {
      DR.Audio.init(); DR.Audio.click();
      gender = b.dataset.g; preset = 0; suit = null; renderPickers();
    }));
    $('form-reg').addEventListener('submit', e => {
      e.preventDefault();
      DR.Audio.init();
      const name = $('reg-name').value.trim(), p1 = $('reg-pass').value, p2 = $('reg-pass2').value;
      const err = $('reg-err');
      if (p1 !== p2) { err.textContent = 'Parollar bir xil emas'; DR.Audio.error(); return; }
      const r = DR.Auth.register(name, p1, profile());
      if (!r.ok) { err.textContent = r.err; DR.Audio.error(); return; }
      err.textContent = '';
      DR.Audio.buy();
      DR.Menus.enter(true);
    });
    $('form-login').addEventListener('submit', e => {
      e.preventDefault();
      DR.Audio.init();
      const r = DR.Auth.login($('log-name').value, $('log-pass').value);
      if (!r.ok) { $('log-err').textContent = r.err; DR.Audio.error(); return; }
      $('log-err').textContent = '';
      DR.Audio.click();
      DR.Menus.enter(false);
    });
  }

  DR.AuthUI = {
    open() {
      bind();
      $('reg-pass').value = $('reg-pass2').value = $('log-pass').value = '';
      $('auth-note').textContent = DR.Store.persistent
        ? 'Akkaunt va progress shu qurilmada (brauzerda) saqlanadi.'
        : "Diqqat: bu brauzer ma'lumot saqlashni cheklagan — progress sahifa yopilganda yo'qolishi mumkin.";
      tab(Object.keys(DR.Auth.accounts()).length ? 'login' : 'reg');
      renderPickers();
      DR.UI.show('auth');
    }
  };
})();
