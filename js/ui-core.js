/* UI asoslari: ekranlar, ikonkalar, toast, modal, yuqori panel */
(function () {
  'use strict';
  const DR = window.DR;
  const $ = id => document.getElementById(id);

  const S = (p, extra) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + p + '</svg>';
  DR.ICONS = {
    money: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 6v12M15 8.5c-.6-.9-1.7-1.4-3-1.4-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.3-3.1 2.3-1.4 0-2.6-.6-3.2-1.6" stroke="#2b1700" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    gem: '<svg viewBox="0 0 24 24"><path d="M6 3h12l4 6-10 12L2 9z" fill="currentColor"/><path d="M2 9h20M9 3l3 18 3-18M6 3l3 6M18 3l-3 6" stroke="#03202e" stroke-width="1.2" fill="none" opacity=".55"/></svg>',
    gear: S('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    back: S('<path d="M15 18l-6-6 6-6"/>'),
    flag: S('<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>'),
    wrench: S('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'),
    garage: S('<path d="M3 21V9l9-6 9 6v12"/><path d="M7 21v-8h10v8M7 16h10"/>'),
    car: S('<path d="M5 17h14M3 17v-4l2-5h11l4 5h1v4"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>'),
    shop: S('<path d="M4 8h16l-1 13H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    gift: S('<rect x="3" y="8" width="18" height="5"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-3-5 0M12 8c2-4 6-3 5 0"/>'),
    pause: S('<path d="M8 5v14M16 5v14"/>', ' stroke-width="3"'),
    rotate: S('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>'),
    globe: S('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'),
    key: S('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>'),
    trophy: S('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>'),
    road: S('<path d="M5 21L9 3M19 21L15 3M12 6v2M12 11v2M12 16v3"/>'),
    timer: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'),
    career: S('<path d="M12 2l3 6 6 .9-4.5 4.3 1 6.3L12 16.6 6.5 19.5l1-6.3L3 8.9 9 8z"/>'),
    engine: S('<path d="M4 10h3l2-3h6v3h3l2 3v4h-2v2h-4l-2-2H7v-2H4z"/><path d="M1 12v4"/>'),
    turbo: S('<circle cx="12" cy="12" r="8"/><path d="M12 4c2 3 2 5 0 8s-2 5 0 8M4 12c3-2 5-2 8 0s5 2 8 0"/>'),
    gearbox: S('<circle cx="6" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><path d="M6 8v8M12 8v8M18 8v4H6"/>'),
    tire: S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>'),
    feather: S('<path d="M20 4C11 4 5 10 5 19M20 4c0 9-6 13-12 13M9 15h6"/>'),
    nos: S('<rect x="8" y="5" width="8" height="16" rx="3"/><path d="M10 5V3h4v2M12 10v6M10 13h4"/>'),
    paint: S('<path d="M4 4h12v6H4z"/><path d="M16 7h3v6h-8v3"/><rect x="9" y="16" width="4" height="6" rx="1"/>'),
    vinyl: S('<path d="M3 17c4-1 6-8 10-8s5 5 8 4M3 12c3-1 5-6 9-6"/>'),
    rim: S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M4 9l6 2M20 9l-6 2M7 20l4-6M17 20l-4-6"/>'),
    spoiler: S('<path d="M3 8h18l-2 3H5zM8 11v6M16 11v6"/>'),
    neon: S('<path d="M3 18h18"/><path d="M5 14h14" opacity=".5"/><path d="M8 6l-2 4M12 5v5M16 6l2 4"/>'),
    smoke: S('<path d="M4 16a4 4 0 0 1 4-6 5 5 0 0 1 9 1 3.5 3.5 0 0 1 0 7H7a3 3 0 0 1-3-2z"/>'),
    tint: S('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 14l6-8M9 18l9-12" opacity=".6"/>'),
    lock: S('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    check: S('<path d="M5 12l5 5 9-10"/>'),
    logout: S('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>'),
    swap: S('<path d="M7 7h13l-4-4M17 17H4l4 4"/>'),
    refresh: S('<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>')
  };
  DR.ic = (name, cls) => '<span class="ic' + (cls ? ' ' + cls : '') + '">' + (DR.ICONS[name] || '') + '</span>';
  DR.fillIcons = root => (root || document).querySelectorAll('[data-ic]').forEach(el => { el.innerHTML = DR.ICONS[el.dataset.ic] || ''; el.removeAttribute('data-ic'); });

  DR.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  DR.fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  DR.priceHTML = (cost, cls) => {
    let h = '';
    if (cost.money) h += '<span class="price m ' + (cls || '') + '">' + DR.ic('money') + DR.fmt(cost.money) + '</span>';
    if (cost.gems) h += '<span class="price g ' + (cls || '') + '">' + DR.ic('gem') + DR.fmt(cost.gems) + '</span>';
    return h || '<span class="price">Bepul</span>';
  };
  DR.timeStr = t => (t == null ? '—' : t.toFixed(3) + ' s');

  const screens = { auth: 'scr-auth', hub: 'scr-hub', page: 'scr-page', tuning: 'scr-tuning', race: 'scr-race' };
  let current = null, prevMoney = null, prevGems = null;

  DR.UI = {
    current: () => current,
    show(name) {
      Object.keys(screens).forEach(k => $(screens[k]).classList.toggle('on', k === name));
      current = name;
      $('topbar').hidden = name === 'auth' || name === 'race';
      $('bg-canvas').style.visibility = name === 'auth' ? 'visible' : 'hidden';
      if (name !== 'auth' && name !== 'race') this.topbar();
      document.dispatchEvent(new CustomEvent('screen', { detail: name }));
    },

    page(title, html, onBack) {
      $('page-title').textContent = title;
      const body = $('page-body');
      body.innerHTML = html;
      body.scrollTop = 0;
      DR.fillIcons(body);
      $('page-back').onclick = () => { DR.Audio.click(); (onBack || DR.Menus.hub)(); };
      this.show('page');
      return body;
    },

    topbar() {
      const d = DR.Save.data;
      if (!d) return;
      document.body.classList.toggle('girl', d.gender === 'f');
      $('tb-name').textContent = d.name;
      $('tb-lvl').textContent = d.level;
      $('tb-xp').style.width = Math.min(100, (d.xp / DR.xpNeed(d.level)) * 100) + '%';
      const m = $('tb-money'), g = $('tb-gems');
      m.textContent = DR.fmt(d.money);
      g.textContent = DR.fmt(d.gems);
      if (prevMoney != null && prevMoney !== d.money) { m.parentNode.classList.remove('bump'); void m.offsetWidth; m.parentNode.classList.add('bump'); }
      if (prevGems != null && prevGems !== d.gems) { g.parentNode.classList.remove('bump'); void g.offsetWidth; g.parentNode.classList.add('bump'); }
      prevMoney = d.money; prevGems = d.gems;
      DR.paintAvatar($('tb-avatar'), d.avatar, d.gender);
    },

    toast(text, type) {
      const el = document.createElement('div');
      el.className = 'toast ' + (type || '');
      el.textContent = text;
      $('toasts').appendChild(el);
      setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; }, 2300);
      setTimeout(() => el.remove(), 2700);
    },

    modal(o) {
      const m = $('modal');
      m.innerHTML = '<div class="mbox">' + (o.title ? '<h2>' + DR.esc(o.title) + '</h2>' : '') + (o.html || '') +
        '<div class="mbtns">' + (o.buttons || [{ label: 'Yopish', cls: 'ghost' }]).map((b, i) => '<button class="btn ' + (b.cls || '') + '" data-i="' + i + '">' + b.label + '</button>').join('') + '</div></div>';
      DR.fillIcons(m);
      m.hidden = false;
      m.querySelectorAll('.mbtns button').forEach(btn => btn.addEventListener('click', () => {
        const b = (o.buttons || [{}])[+btn.dataset.i];
        DR.Audio.click();
        if (!b.keep) this.closeModal();
        if (b.onClick) b.onClick();
      }));
      m.onclick = e => { if (e.target === m && !o.noClose) this.closeModal(); };
      if (o.onOpen) o.onOpen(m);
      return m;
    },
    closeModal() { $('modal').hidden = true; $('modal').innerHTML = ''; },

    confirm(title, html, okLabel, onOk) {
      this.modal({ title, html, buttons: [{ label: 'Bekor', cls: 'ghost' }, { label: okLabel, cls: 'primary', onClick: onOk }] });
    },

    levelUps(ups) {
      if (!ups || !ups.length) return;
      const u = ups[ups.length - 1];
      setTimeout(() => {
        DR.Audio.win();
        this.modal({
          title: 'Yangi daraja: ' + u.level + '!',
          html: '<p>Tabriklaymiz! Yangi mashinalar va poygalar ochilishi mumkin.</p><div class="reward">' + DR.priceHTML({ money: ups.reduce((a, x) => a + x.money, 0), gems: ups.reduce((a, x) => a + x.gems, 0) }) + '</div>',
          buttons: [{ label: 'Zo\'r!', cls: 'primary' }]
        });
        this.topbar();
      }, 400);
    }
  };
})();
