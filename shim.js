// GG CUT · pont entre l'interface et le serveur Cloudflare.
// Expose window.claude.use(...) avec les mêmes fonctions que la version bêta (db, user, assets, mcp, downloads).
(() => {
  const H = { 'content-type': 'application/json', 'x-gg': '1' };
  const toLogin = () => { location.href = '/login?next=' + encodeURIComponent('/' + location.hash); };
  async function call(url, body, method = 'POST') {
    const r = await fetch(url, { method, headers: H, body: body === undefined ? undefined : JSON.stringify(body), credentials: 'same-origin' });
    if (r.status === 401) { toLogin(); throw Object.assign(new Error('Session expirée'), { code: 'unauthenticated' }); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d.error) throw Object.assign(new Error(d.error?.message || 'Erreur ' + r.status), { code: d.error?.code || 'upstream_error' });
    return d;
  }
  const clone = x => x == null ? x : JSON.parse(JSON.stringify(x));
  const snap = (id, data) => ({ id, exists: data != null, data: () => clone(data), metadata: { fromCache: false, hasPendingWrites: false } });
  const qsnap = docs => { const d = docs.map(x => snap(x.id, x.data)); return { docs: d, size: d.length, empty: !d.length, docChanges: () => [], forEach: f => d.forEach(f), metadata: {} }; };

  /* ---------- mise à jour en direct : un seul appel groupé pour toutes les écoutes ---------- */
  const subs = new Map(); let seq = 0, timer = null, busy = false, again = false, lastInput = Date.now();
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, () => { const idle = Date.now() - lastInput > 60e3; lastInput = Date.now(); if (idle) soon(50); }, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) soon(50); });
  function soon(ms) { clearTimeout(timer); timer = setTimeout(poll, ms); }
  function nextDelay() { if (document.hidden) return 60e3; return Date.now() - lastInput > 120e3 ? 30e3 : 8e3; }
  async function poll() {
    clearTimeout(timer);
    if (busy) { again = true; return; }
    if (!subs.size) { soon(nextDelay()); return; }
    busy = true;
    try {
      const list = [...subs.values()]; list.forEach(x => x.tried = true);
      const d = await call('/api/db', { op: 'poll', subs: list.map(s => ({ key: s.key, col: s.col, where: s.where, rev: s.rev })) });
      for (const s of list) { const r = d.res?.[s.key]; if (!r) continue; s.rev = r.rev; s.docs = r.docs; s.subs.forEach(f => { try { f.next(qsnap(r.docs)); } catch (e) { console.error(e); } }); }
    } catch (e) { for (const s of subs.values()) s.subs.forEach(f => f.error && f.error(e)); }
    busy = false; const fresh = again || [...subs.values()].some(x => x.rev === null && !x.tried); again = false; soon(fresh ? 30 : nextDelay());
  }
  const dirty = () => { for (const s of subs.values()) { s.rev = null; s.tried = false; } soon(120); };

  function Q(col, where = []) {
    return {
      where: (f, o, v) => Q(col, [...where, [f, o, v]]),
      orderBy() { return this; }, limit() { return this; },
      doc: id => D(col + '/' + (id || Math.random().toString(36).slice(2, 14))),
      get: async () => { const k = 'g' + (++seq); const d = await call('/api/db', { op: 'poll', subs: [{ key: k, col, where }] }); return qsnap(d.res?.[k]?.docs || []); },
      onSnapshot(next, error) {
        const key = col + '|' + JSON.stringify(where);
        let s = subs.get(key); if (!s) { s = { key, col, where, rev: null, docs: null, subs: new Set() }; subs.set(key, s); }
        const l = { next, error }; s.subs.add(l);
        if (s.docs) setTimeout(() => next(qsnap(s.docs)), 0); else soon(20);
        return () => { s.subs.delete(l); if (!s.subs.size) subs.delete(key); };
      }
    };
  }
  function D(path) {
    return {
      id: path.split('/').pop(), path,
      get: async () => { const d = await call('/api/db', { op: 'get', path }); return snap(path.split('/').pop(), d.exists ? d.data : null); },
      set: async data => { await call('/api/db', { op: 'set', path, data: clone(data) }); dirty(); },
      update: async data => { await call('/api/db', { op: 'update', path, data: clone(data) }); dirty(); },
      delete: async () => { await call('/api/db', { op: 'delete', path }); dirty(); },
      collection: c => Q(path + '/' + c)
    };
  }
  const db = { doc: D, collection: c => Q(c) };

  /* ---------- comptes ---------- */
  let meP = null;
  const avatar = (name, email) => { const s = (name || email || '?').trim(); const ini = s.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('');
    let h = 0; for (const c of email || s) h = (h * 31 + c.charCodeAt(0)) >>> 0; const bg = ['#9883E5', '#ffff00', '#005FFF', '#ff5a47', '#d5c7bc', '#7dd3a8'][h % 6]; const fg = bg === '#005FFF' ? '#fff' : '#000';
    return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="32" fill="${bg}"/><text x="32" y="41" font-family="Arial" font-weight="700" font-size="24" text-anchor="middle" fill="${fg}">${ini}</text></svg>`); };
  const user = {
    me: () => meP || (meP = call('/api/me', undefined, 'GET').then(async m => { if (m.needName) { const n = await askName(); if (n) { await call('/api/me/name', { name: n }); m.name = n; } } return { ...m, avatarUrl: avatar(m.name, m.email) }; })),
    can: async () => true,
    profiles: async ids => { const d = await call('/api/user/profiles', { ids: [].concat(ids) }); for (const k in d) d[k] = { ...d[k], avatarUrl: avatar(d[k].name, d[k].email || k), guest: false, roles: null, color: '#999' }; return d; },
    search: async q => (await call('/api/user/search?q=' + encodeURIComponent(q), undefined, 'GET')).map(u => ({ ...u, avatarUrl: avatar(u.name, u.email) }))
  };
  function askName() {
    return new Promise(res => {
      const pr = localStorage.getItem('vr-prefs') || ''; const en = pr.includes('"lang":"en"') || (!pr.includes('"lang":"fr"') && !/^fr/i.test(navigator.language || ''));
      const m = document.createElement('div'); m.className = 'modal dlg'; m.style.zIndex = 90;
      m.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="nmT"><form style="display:grid;gap:14px"><h2 id="nmT">${en ? 'Welcome to GG CUT' : 'Bienvenue sur GG CUT'}</h2><p class="hint" style="margin:0">${en ? 'How should we show your name to the team?' : 'Quel nom afficher pour vous auprès de l’équipe ?'}</p><input name="n" required maxlength="80" autocomplete="name" placeholder="${en ? 'First and last name' : 'Prénom Nom'}"><button class="btn primary" type="submit">${en ? 'Continue' : 'Continuer'}</button></form></div>`;
      document.body.append(m); const f = m.querySelector('form'); setTimeout(() => f.n.focus(), 50);
      f.onsubmit = e => { e.preventDefault(); const v = f.n.value.trim(); m.remove(); res(v); };
    });
  }

  /* ---------- fichiers ---------- */
  const assets = {
    upload: async (blob, opt = {}) => {
      for (let i = 0; ; i++) {
        const r = await fetch('/api/assets', { method: 'POST', headers: { 'content-type': opt.type || blob.type || 'application/octet-stream', 'x-gg': '1' }, body: blob, credentials: 'same-origin' });
        if (r.status === 401) { toLogin(); throw Object.assign(new Error('Session expirée'), { code: 'unauthenticated' }); }
        const d = await r.json().catch(() => ({}));
        if (r.ok) return d;
        if (i < 2 && r.status >= 500 && r.status !== 507) continue;
        throw Object.assign(new Error(d.error?.message || 'Envoi impossible'), { code: d.error?.code === 'quota' ? 'quota' : (r.status >= 500 ? 'upstream_error' : d.error?.code) });
      }
    },
    list: () => call('/api/assets/usage', undefined, 'GET'),
    delete: id => call('/api/assets/' + encodeURIComponent(id), undefined, 'DELETE')
  };

  /* ---------- e-mail et Notion ---------- */
  // Les e-mails partent du serveur dès qu'une notification est enregistrée : ici, on confirme simplement.
  const mcp = {
    callTool: async (server, tool, input) => {
      if (server === 'Gmail') return { payload: { ok: true } };
      if (server === 'Notion') return call('/api/notion', { op: 'call', tool, input });
      throw Object.assign(new Error('Outil indisponible'), { code: 'unsupported' });
    }
  };
  window.ggNotion = { card: id => call('/api/notion', { op: 'card', id }), assets: ds => call('/api/notion', { op: 'assets', ds }) };

  /* ---------- téléchargements ---------- */
  const downloads = { save: async ({ filename, data }) => { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); const a = document.createElement('a'); a.href = u; a.download = filename || 'fichier'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60e3); return { status: 'saved' }; } };

  window.claude = { use: async n => ({ db, user, assets, mcp, downloads })[n] || null };
})();
