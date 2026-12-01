// GG CUT · plateforme de validation des montages — Worker Cloudflare
// Sert l'application, son API (documents, fichiers, comptes), la connexion par lien e-mail,
// les notifications (e-mail Brevo, Slack), la synchro Notion et les rappels d'échéance.

import { loginPage, adminPage, msgPage, dlPage } from './pages.js';

const DAY = 864e5;
const SESSION_DAYS = 30;
const LOGIN_LINK_MIN = 20;          // lien demandé depuis la page de connexion
const PERSONAL_LINK_DAYS = 14;      // lien personnel ajouté aux e-mails de notification
const GUEST_VIDEO_KEYS = ['decisions', 'claims', 'status', 'statusBy', 'statusAt', 'updatedAt', 'updatedBy', 'log', 'final'];

/* ------------------------------------------------------------------ outils */
const enc = new TextEncoder();
const json = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const err = (code, msg, s = 400) => json({ error: { code, message: msg || code } }, s);
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', enc.encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function rid(n = 20) { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join(''); }
const lc = s => String(s || '').trim().toLowerCase();
const isEmail = s => /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(s || '');
const list = s => String(s || '').split(/[,;\s]+/).map(lc).filter(Boolean);
const uidOf = async email => 'u' + (await sha('gg:' + lc(email))).slice(0, 15);
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
function merge(a, b) { const o = isObj(a) ? { ...a } : {}; for (const [k, v] of Object.entries(b || {})) o[k] = isObj(v) && isObj(o[k]) ? merge(o[k], v) : v; return o; }
function cookies(req) { const o = {}; (req.headers.get('cookie') || '').split(/;\s*/).forEach(p => { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1)); }); return o; }
const parisDay = (t = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date(t));
let ORIGIN = '';
const origin = (env, req) => (env.PUBLIC_URL || (req ? new URL(req.url).origin : '') || ORIGIN).replace(/\/$/, '');
async function baseUrl(env) { if (env.PUBLIC_URL) return env.PUBLIC_URL.replace(/\/$/, ''); if (ORIGIN) return ORIGIN; const r = await env.DB.prepare("SELECT v FROM meta WHERE k='origin'").first(); return (ORIGIN = r ? r.v : ''); }
const colOf = path => path.split('/').slice(0, -1).join('/');
const validPath = p => typeof p === 'string' && /^[A-Za-z0-9_\-:.]+(\/[A-Za-z0-9_\-:.@]+)+$/.test(p) && p.split('/').length % 2 === 0 && p.length < 300;

/* -------------------------------------------------------------- réglages */
// Une valeur « - », « aucun », « none » ou vide = réglage non utilisé (pratique dans le formulaire Cloudflare).
const OFF = new Set(['', '-', 'aucun', 'aucune', 'none', 'non', 'no', 'skip', 'vide']);
function normEnv(env) { for (const k of ['MEMBER_DOMAINS', 'ADMIN_EMAILS', 'MAIL_FROM', 'REPLY_TO', 'BREVO_API_KEY', 'NOTION_TOKEN', 'SLACK_BOT_TOKEN', 'PUBLIC_URL']) { const v = String(env[k] ?? '').trim(); if (OFF.has(v.toLowerCase())) env[k] = ''; else env[k] = v; } return env; }

// Création des tables au premier passage (aucune commande à lancer à l'installation)
let SCHEMA_OK = false;
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS docs (path TEXT PRIMARY KEY, col TEXT NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL, by TEXT)',
  'CREATE INDEX IF NOT EXISTS docs_col ON docs(col)',
  'CREATE TABLE IF NOT EXISTS revs (col TEXT PRIMARY KEY, rev INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT, created INTEGER NOT NULL, last INTEGER)',
  'CREATE TABLE IF NOT EXISTS members (email TEXT PRIMARY KEY, added INTEGER NOT NULL, by TEXT)',
  'CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, uid TEXT NOT NULL, exp INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS tokens (id TEXT PRIMARY KEY, email TEXT NOT NULL, exp INTEGER NOT NULL, multi INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS assets (id TEXT PRIMARY KEY, size INTEGER NOT NULL, mime TEXT, uid TEXT, created INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS maillog (id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, rcpt TEXT NOT NULL, subject TEXT, body TEXT, ok INTEGER NOT NULL DEFAULT 1, at INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS maillog_day ON maillog(day)',
  'CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)',
  'CREATE TABLE IF NOT EXISTS hublinks (id TEXT PRIMARY KEY, item TEXT NOT NULL, n INTEGER NOT NULL, def TEXT, exp INTEGER NOT NULL, by TEXT, rcpt TEXT, created INTEGER NOT NULL, first INTEGER, uses INTEGER NOT NULL DEFAULT 0)'
];
async function ensureSchema(env) { if (SCHEMA_OK) return; await env.DB.batch(SCHEMA.map(q => env.DB.prepare(q))); SCHEMA_OK = true; }

/* --------------------------------------------------------------- comptes */
function isAdmin(env, email) { return list(env.ADMIN_EMAILS).includes(lc(email)); }
async function isMember(env, email) {
  email = lc(email);
  if (isAdmin(env, email)) return true;
  const dom = email.split('@')[1];
  if (list(env.MEMBER_DOMAINS).includes(dom)) return true;
  return !!(await env.DB.prepare('SELECT 1 FROM members WHERE email=?').bind(email).first());
}
async function isInvited(env, email) {
  const needle = '"email":"' + lc(email) + '"';
  const r = await env.DB.prepare("SELECT 1 FROM docs WHERE col IN ('videos','projects') AND instr(lower(data), ?) > 0 LIMIT 1").bind(needle).first();
  return !!r;
}
async function canLogin(env, email) { return isEmail(email) && (await isMember(env, email) || await isInvited(env, email) || ((await hubConfig(env)).guests || []).map(lc).includes(lc(email))); }

async function currentUser(env, req) {
  const tok = cookies(req).ggs;
  if (!tok) return null;
  const row = await env.DB.prepare('SELECT u.id,u.email,u.name,s.exp FROM sessions s JOIN users u ON u.id=s.uid WHERE s.id=?').bind(await sha(tok)).first();
  if (!row || row.exp < Date.now()) return null;
  return { id: row.id, email: row.email, name: row.name || '', member: await isMember(env, row.email), admin: isAdmin(env, row.email) };
}
async function ensureUser(env, email) {
  email = lc(email); const id = await uidOf(email); const now = Date.now();
  await env.DB.prepare('INSERT INTO users(id,email,name,created,last) VALUES(?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET last=excluded.last').bind(id, email, '', now, now).run();
  return id;
}
async function makeToken(env, email, ms, multi = 0) {
  const t = rid(32);
  await env.DB.prepare('INSERT INTO tokens(id,email,exp,multi) VALUES(?,?,?,?)').bind(await sha(t), lc(email), Date.now() + ms, multi).run();
  return t;
}
function sessionCookie(t, maxAge) { return `ggs=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`; }

/* ------------------------------------------------- droits des invités externes */
// Membre : voit tout. Invité : ne voit que les vidéos (et leurs projets) où son adresse figure.
async function access(env, user) {
  if (user.member) return { all: true };
  const rows = (await env.DB.prepare("SELECT path,col,data FROM docs WHERE col IN ('videos','projects')").all()).results;
  const me = lc(user.email); const has = arr => (arr || []).some(r => lc(r.email) === me);
  const P = new Set(), V = new Set(), vids = [];
  for (const r of rows) { const d = JSON.parse(r.data), id = r.path.split('/')[1]; if (r.col === 'projects' && (has(d.reviewers) || has(d.publishers))) P.add(id); if (r.col === 'videos') vids.push([id, d]); }
  for (const [id, d] of vids) if (has(d.reviewers) || P.has(d.projectId)) V.add(id);
  const cards = new Set(), nAssets = new Set();
  for (const [id, d] of vids) if (V.has(id)) { P.add(d.projectId); if (d.notion?.card) cards.add(d.notion.card); if (d.notion?.asset) nAssets.add(d.notion.asset); }
  for (const r of rows) if (r.col === 'projects') { const d = JSON.parse(r.data), id = r.path.split('/')[1]; if (P.has(id) && d.notion?.id) cards.add(d.notion.id); }
  return { all: false, P, V, cards, nAssets };
}
function canRead(acc, user, col, id, d) {
  if (col.startsWith('data/users/')) return col.split('/')[2] === user.id;
  if (acc.all) return true;
  if (col === 'hub') return hubVis(d) === 'public' && d?.status !== 'tri';
  if (col === 'projects') return acc.P.has(id);
  if (col === 'videos') return acc.V.has(id);
  if (['versions', 'comments', 'refs'].includes(col)) return acc.V.has(d?.videoId);
  if (col === 'people') return true;
  if (col === 'notionSync') return acc.cards.has(id);
  return false;
}
function shape(acc, col, d) { if (acc.all) return d; if (col === 'people') return { name: d.name || '', email: d.email || '' }; if (col === 'hub') { const { demandeur, alerted, log, ...rest } = d; return rest; } return d; }

/* ------------------------------------------------------------- documents */
async function bump(env, col) { await env.DB.prepare('INSERT INTO revs(col,rev) VALUES(?,1) ON CONFLICT(col) DO UPDATE SET rev=rev+1').bind(col).run(); }
async function revOf(env, col) { const r = await env.DB.prepare('SELECT rev FROM revs WHERE col=?').bind(col).first(); return r ? r.rev : 0; }
async function getDoc(env, path) { const r = await env.DB.prepare('SELECT data FROM docs WHERE path=?').bind(path).first(); return r ? JSON.parse(r.data) : null; }
async function putDoc(env, path, data, by) {
  await env.DB.prepare('INSERT INTO docs(path,col,data,updated,by) VALUES(?,?,?,?,?) ON CONFLICT(path) DO UPDATE SET data=excluded.data,updated=excluded.updated,by=excluded.by')
    .bind(path, colOf(path), JSON.stringify(data), Date.now(), by || '').run();
  await bump(env, colOf(path));
}
async function query(env, col, where) {
  let sql = 'SELECT path,data FROM docs WHERE col=?'; const args = [col];
  for (const w of where || []) { if (!/^\w+$/.test(w[0]) || w[1] !== '==') throw new Error('bad_query'); sql += ` AND json_extract(data,'$.${w[0]}') = ?`; args.push(typeof w[2] === 'boolean' ? (w[2] ? 1 : 0) : w[2]); }
  return (await env.DB.prepare(sql).bind(...args).all()).results.map(r => ({ id: r.path.split('/').pop(), data: JSON.parse(r.data) }));
}

async function dbApi(env, req, user, ctx) {
  const b = await req.json(); const op = b.op;
  let acc;
  const A = async () => acc || (acc = await access(env, user));

  if (op === 'poll') {
    const out = {}; const subs = (b.subs || []).slice(0, 20);
    for (const s of subs) {
      const col = s.col; if (!/^[\w\/:.\-]+$/.test(col)) continue;
      const rev = await revOf(env, col);
      if (s.rev === rev && s.rev !== undefined && s.rev !== null) continue;
      const a = await A();
      const docs = (await query(env, col, s.where)).filter(d => canRead(a, user, col, d.id, d.data)).map(d => ({ id: d.id, data: shape(a, col, d.data) }));
      out[s.key] = { rev, docs };
    }
    return json({ res: out });
  }
  const path = b.path;
  if (!validPath(path)) return err('bad_path');
  const col = colOf(path), id = path.split('/').pop();
  if (col.startsWith('data/users/') && col.split('/')[2] !== user.id) return err('forbidden', null, 403);

  if (op === 'get') {
    const d = await getDoc(env, path); const a = await A();
    if (!d || !canRead(a, user, col, id, d)) return json({ exists: false });
    return json({ exists: true, data: shape(a, col, d) });
  }

  // écritures
  const old = await getDoc(env, path);
  if (col === 'outbox' && old) return json({ ok: true });                 // l'envoi est géré par le serveur
  if (!user.member) {
    const a = await A(); const ok = await guestMayWrite(a, user, op, col, id, old, b.data);
    if (!ok) return err('forbidden', 'Action réservée aux membres de l’équipe.', 403);
    if (op === 'update' && col === 'videos') b.data = Object.fromEntries(Object.entries(b.data || {}).filter(([k]) => GUEST_VIDEO_KEYS.includes(k)));
  }
  if (user.member && (col === 'hub' || col === 'hubConfig' || col === 'hubLog')) {
    if (col === 'hubConfig' && !user.admin) return err('forbidden', 'Réservé aux administrateurs.', 403);
    if (col === 'hub' && !hubAdminOf(await hubConfig(env), env, user.email)) return err('forbidden', 'Réservé aux admins du GG HUB.', 403);
    if (col === 'hubLog' && op !== 'set') return err('forbidden', null, 403);
  }
  if (op === 'set') {
    if (!isObj(b.data)) return err('bad_data');
    await putDoc(env, path, b.data, user.id);
    if (col === 'outbox') ctx.waitUntil(processOutbox(env, id, req).catch(e => console.log('outbox', e)));
    return json({ ok: true });
  }
  if (op === 'update') {
    if (!old) return err('not_found', null, 404);
    await putDoc(env, path, merge(old, b.data), user.id);
    return json({ ok: true });
  }
  if (op === 'delete') {
    await env.DB.prepare('DELETE FROM docs WHERE path=?').bind(path).run(); await bump(env, col);
    return json({ ok: true });
  }
  return err('bad_op');
}
async function guestMayWrite(a, user, op, col, id, old, data) {
  const vidOf = (old && old.videoId) || (data && data.videoId);
  if (col === 'outbox') return op === 'set';
  if (col === 'people') return id === user.id;
  if (col.startsWith('data/users/')) return true;
  if (col === 'notionSync') return a.cards.has(id);
  if (col === 'comments') { if (!a.V.has(vidOf)) return false; if (op === 'delete') return old?.author === user.id; return true; }
  if (col === 'refs') { if (!a.V.has(vidOf)) return false; if (op === 'delete') return old?.by === user.id; return op === 'set'; }
  if (col === 'videos') return op === 'update' && a.V.has(id);
  return false;
}

/* ------------------------------------------------------------------ GG HUB */
// Médiathèque des fichiers prêts à diffuser : visibilité, droits, flux multi-morceaux, liens uniques.
async function hubConfig(env) { return (await getDoc(env, 'hubConfig/main')) || {}; }
function hubAdminOf(cfg, env, email) { email = lc(email); if (!email) return false; if (isAdmin(env, email)) return true; return (cfg.departments || []).some(d => (d.people || []).some(p => lc(p.email) === email)); }
function hubVis(d) {
  const v = d?.visibility || 'internal';
  if (v === 'embargo') { if (d.embargoUntil && d.embargoUntil <= parisDay()) return d.afterEmbargo === 'public' ? 'public' : 'internal'; return 'embargo'; }
  return v === 'public' ? 'public' : 'internal';
}
function hubRights(d) {
  const r = d?.rights || {}; const today = parisDay();
  if (r.end && r.end < today) return 'red';
  if (r.start && r.start > today) return 'red';
  if (r.end && (Date.parse(r.end) - Date.parse(today)) / DAY <= 15) return 'orange';
  return (r.end || r.start || (r.territories || []).length || (r.supports || []).length) ? 'green' : 'none';
}
function hubPartsOf(f, def) { if (def === 'web' && f.web) return [f.web]; return f.chunks || []; }
function hubName(d, f, def) {
  const ext = def === 'web' && f.web ? 'jpg' : ((f.name || '').match(/\.([a-z0-9]{2,5})$/i)?.[1] || (f.mime || '').split('/')[1] || 'bin').toLowerCase();
  const base = (f.fname || d.fname || d.title || 'fichier').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 120);
  return base + (def === 'web' ? '_web' : '') + '.' + ext;
}
async function hubStream(env, req, ctx, f, def, attach) {
  const parts = hubPartsOf(f, def).map(p => ({ ...p }));
  for (const p of parts) if (!p.size) { const h = await env.BUCKET.head('a/' + p.id); p.size = h ? h.size : 0; }
  const total = parts.reduce((a, p) => a + (p.size || 0), 0);
  if (!parts.length || !total) return err('not_found', 'Fichier introuvable.', 404);
  const mime = def === 'web' && f.web ? (f.web.mime || 'image/jpeg') : (f.mime || 'application/octet-stream');
  let start = 0, end = total - 1, status = 200;
  const m = (req.headers.get('range') || '').match(/bytes=(\d*)-(\d*)/);
  if (m) {
    if (m[1] === '') start = Math.max(0, total - +m[2]); else { start = +m[1]; if (m[2] !== '') end = Math.min(+m[2], total - 1); }
    if (start >= total || start > end) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${total}` } });
    status = 206;
  }
  const segs = []; let off = 0;
  for (const p of parts) { const ps = off, pe = off + p.size - 1; if (pe >= start && ps <= end) { const a = Math.max(start, ps) - ps, b = Math.min(end, pe) - ps; segs.push({ id: p.id, offset: a, length: b - a + 1 }); } off += p.size; }
  const { readable, writable } = new FixedLengthStream(end - start + 1);
  const pump = (async () => {
    try { for (const s of segs) { const o = await env.BUCKET.get('a/' + s.id, { range: { offset: s.offset, length: s.length } }); if (!o) throw new Error('part manquante'); await o.body.pipeTo(writable, { preventClose: true }); } await writable.close(); }
    catch (e) { console.log('hubStream', e); try { await writable.abort(e); } catch {} }
  })();
  if (ctx) ctx.waitUntil(pump);
  const h = { 'content-type': mime, 'content-length': String(end - start + 1), 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=3600' };
  if (status === 206) h['content-range'] = `bytes ${start}-${end}/${total}`;
  if (attach) h['content-disposition'] = `attachment; filename*=UTF-8''${encodeURIComponent(attach)}`;
  return new Response(readable, { status, headers: h });
}
async function hubLogDl(env, itemId, n, def, by, via) { await putDoc(env, 'hubLog/' + rid(14), { itemId, n, def, by, via, at: Date.now() }, 'server'); }
async function hubFile(env, req, ctx, user, url, itemId, n) {
  if (!/^[a-z0-9-]{3,60}$/.test(itemId)) return err('bad_id');
  const d = await getDoc(env, 'hub/' + itemId); if (!d) return err('not_found', null, 404);
  if (!user.member && !(hubVis(d) === 'public' && d.status !== 'tri')) return err('forbidden', null, 403);
  const f = (d.files || [])[n]; if (!f) return err('not_found', null, 404);
  const def = url.searchParams.get('def') === 'web' ? 'web' : 'orig'; const dl = url.searchParams.get('dl') === '1';
  if (dl) {
    if (!user.member) return err('forbidden', 'Téléchargement possible uniquement avec un lien fourni par un admin.', 403);
    if (hubRights(d) === 'red' && !hubAdminOf(await hubConfig(env), env, user.email)) return err('rights', 'Droits expirés : téléchargement bloqué.', 403);
    await hubLogDl(env, itemId, n, def, user.email, 'interne');
  }
  return hubStream(env, req, ctx, f, def, dl ? hubName(d, f, def) : null);
}
const LINK_GRACE = 6 * 3600e3;   // un lien sert une fois ; reprise possible pendant 6 h après le premier clic
async function hubLinkCreate(env, req, user) {
  if (!user.member || !hubAdminOf(await hubConfig(env), env, user.email)) return err('forbidden', 'Réservé aux admins du GG HUB.', 403);
  const b = await req.json(); const d = await getDoc(env, 'hub/' + b.itemId); if (!d) return err('not_found', null, 404);
  const n = +b.n || 0; const f = (d.files || [])[n]; if (!f) return err('not_found', null, 404);
  const def = b.def === 'web' && f.web ? 'web' : 'orig'; const days = Math.min(14, Math.max(1, +b.days || 7));
  const to = isEmail(b.to) ? lc(b.to) : '';
  const t = rid(28); const exp = Date.now() + days * DAY;
  await env.DB.prepare('INSERT INTO hublinks(id,item,n,def,exp,by,rcpt,created) VALUES(?,?,?,?,?,?,?,?)').bind(await sha(t), b.itemId, n, def, exp, user.email, to, Date.now()).run();
  const url = `${origin(env, req)}/dl/${t}`;
  if (to && b.send) {
    const en = b.lang === 'en'; const brand = d.brand === 'rb' ? 'RushBee' : 'Team Vitality';
    await sendMail(env, to, en ? `[GG HUB · ${brand}] Download link: ${d.title || ''}` : `[GG HUB · ${brand}] Lien de téléchargement : ${d.title || ''}`,
      en ? `Hello,\n\n${user.email} has sent you a link to download “${d.title || 'a file'}”.\n\n${url}\n\nThe link works once and expires in ${days} day(s). Please respect the usage restrictions shown on the download page.\n\n— GG HUB · ${brand}`
         : `Bonjour,\n\n${user.email} vous envoie un lien pour télécharger « ${d.title || 'un fichier'} ».\n\n${url}\n\nLe lien fonctionne une seule fois et expire dans ${days} jour(s). Merci de respecter les restrictions d’usage indiquées sur la page de téléchargement.\n\n— GG HUB · ${brand}`);
  }
  await putDoc(env, 'hubLog/' + rid(14), { itemId: b.itemId, n, def, by: user.email, via: 'lien créé', to, exp, at: Date.now() }, 'server');
  return json({ url, exp });
}
async function hubLinkState(env, t) {
  if (!/^[a-z0-9]{28}$/.test(t)) return { state: 'bad' };
  const row = await env.DB.prepare('SELECT * FROM hublinks WHERE id=?').bind(await sha(t)).first();
  if (!row) return { state: 'bad' };
  if (row.exp < Date.now()) return { state: 'expired', row };
  if (row.first && Date.now() - row.first > LINK_GRACE) return { state: 'used', row };
  const d = await getDoc(env, 'hub/' + row.item); const f = d && (d.files || [])[row.n];
  if (!d || !f) return { state: 'bad' };
  if (hubRights(d) === 'red') return { state: 'rights', row, d, f };
  return { state: 'ok', row, d, f };
}
async function hubLinkPage(env, req, t, lang) {
  const s = await hubLinkState(env, t);
  return new Response(dlPage({ lang, state: s.state, d: s.d, f: s.f, def: s.row?.def, exp: s.row?.exp, href: `/dl/${t}/file` }), { status: s.state === 'ok' ? 200 : 410, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}
async function hubLinkFile(env, req, ctx, t) {
  const s = await hubLinkState(env, t);
  if (s.state !== 'ok') return new Response('Lien indisponible / Link unavailable', { status: 410 });
  const id = await sha(t);
  if (!s.row.first) { await env.DB.prepare('UPDATE hublinks SET first=?, uses=uses+1 WHERE id=?').bind(Date.now(), id).run(); await hubLogDl(env, s.row.item, s.row.n, s.row.def, s.row.rcpt || 'lien externe', 'lien unique'); }
  else await env.DB.prepare('UPDATE hublinks SET uses=uses+1 WHERE id=?').bind(id).run();
  return hubStream(env, req, ctx, s.f, s.row.def, hubName(s.d, s.f, s.row.def));
}
async function hubAlerts(env) {
  // Un seul e-mail récapitulatif par destinataire ; les fichiers de démonstration sont ignorés.
  const base = await baseUrl(env); const today = parisDay(); const byTo = {};
  for (const { id, data: d } of await query(env, 'hub', [])) {
    const end = d.rights?.end; if (d.demo || !end || end < today || (Date.parse(end) - Date.parse(today)) / DAY > 15 || d.alerted?.[end]) continue;
    let to = isEmail(d.demandeur) ? lc(d.demandeur) : '';
    if (!to && d.createdBy) { const u = await env.DB.prepare('SELECT email FROM users WHERE id=?').bind(d.createdBy).first(); to = u?.email || ''; }
    if (to) (byTo[to] = byTo[to] || []).push(`- ${d.title || id} : fin des droits le ${end.split('-').reverse().join('/')} · ${base}/#hub-i-${id}`);
    await putDoc(env, 'hub/' + id, merge(d, { alerted: { [end]: Date.now() } }), 'server');
  }
  for (const [to, lines] of Object.entries(byTo))
    await sendMail(env, to, `[GG HUB] ${lines.length} fichier${lines.length > 1 ? 's' : ''} : droits bientôt expirés`, `Bonjour,\n\nLes droits de ces fichiers expirent dans moins de 15 jours. Après la date de fin, leur téléchargement sera bloqué.\n\n${lines.join('\n')}\n\n— GG HUB`);
}

/* --------------------------------------------------------------- fichiers */
async function usage(env) { const r = await env.DB.prepare('SELECT COUNT(*) n, COALESCE(SUM(size),0) b FROM assets').first(); return { files: r.n, bytes: r.b, maxFiles: 100000, maxBytes: Math.round(parseFloat(env.QUOTA_GB || '9') * 1073741824) }; }
async function assetAllowed(env, user, id) {
  if (user.member) return true;
  const rows = (await env.DB.prepare("SELECT path,col,data FROM docs WHERE col IN ('versions','refs','videos','hub') AND instr(data, ?) > 0").bind('"' + id + '"').all()).results;
  if (!rows.length) { const a = await env.DB.prepare('SELECT uid FROM assets WHERE id=?').bind(id).first(); return a?.uid === user.id; }
  const acc = await access(env, user);
  return rows.some(r => { const d = JSON.parse(r.data); if (r.col === 'hub') return hubVis(d) === 'public' && d.status !== 'tri'; return r.col === 'videos' ? acc.V.has(r.path.split('/')[1]) : acc.V.has(d.videoId); });
}
async function serveBlob(env, req, user, id) {
  if (!/^[a-z0-9]{10,40}$/.test(id)) return err('bad_id');
  if (!await assetAllowed(env, user, id)) return err('forbidden', null, 403);
  const range = req.headers.get('range');
  let obj;
  if (range) {
    const m = range.match(/bytes=(\d*)-(\d*)/);
    const head = await env.BUCKET.head('a/' + id); if (!head) return err('not_found', null, 404);
    const size = head.size; let start = m[1] === '' ? size - +m[2] : +m[1]; let end = m[1] === '' ? size - 1 : (m[2] === '' ? size - 1 : Math.min(+m[2], size - 1));
    if (start >= size || start < 0) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
    obj = await env.BUCKET.get('a/' + id, { range: { offset: start, length: end - start + 1 } });
    return new Response(obj.body, { status: 206, headers: { 'content-type': head.httpMetadata?.contentType || 'application/octet-stream', 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': String(end - start + 1), 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=86400' } });
  }
  obj = await env.BUCKET.get('a/' + id); if (!obj) return err('not_found', null, 404);
  return new Response(obj.body, { headers: { 'content-type': obj.httpMetadata?.contentType || 'application/octet-stream', 'content-length': String(obj.size), 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=86400' } });
}
async function uploadAsset(env, req, user) {
  const size = +req.headers.get('content-length') || 0;
  if (!size) return err('empty', 'Fichier vide.');
  if (size > 95 * 1048576) return err('too_large', 'Morceau trop gros.');
  const u = await usage(env); if (u.bytes + size > u.maxBytes) return err('quota', 'Espace de stockage plein.', 507);
  const id = rid(24); const mime = (req.headers.get('content-type') || 'application/octet-stream').slice(0, 100);
  await env.BUCKET.put('a/' + id, req.body, { httpMetadata: { contentType: mime } });
  await env.DB.prepare('INSERT INTO assets(id,size,mime,uid,created) VALUES(?,?,?,?,?)').bind(id, size, mime, user.id, Date.now()).run();
  return json({ id, url: '/_blob/' + id });
}
async function deleteAsset(env, user, id) {
  const a = await env.DB.prepare('SELECT uid FROM assets WHERE id=?').bind(id).first();
  if (!a) return json({ deleted: false });
  if (!user.member && a.uid !== user.id) return err('not_uploader', null, 403);
  await env.BUCKET.delete('a/' + id); await env.DB.prepare('DELETE FROM assets WHERE id=?').bind(id).run();
  return json({ deleted: true });
}

/* ----------------------------------------------------------------- e-mail */
async function sendMail(env, to, subject, text) {
  const day = parisDay(); const cap = +(env.MAIL_DAILY_CAP || 290);
  const n = (await env.DB.prepare('SELECT COUNT(*) n FROM maillog WHERE day=? AND ok=1').bind(day).first()).n;
  if (n >= cap) { console.log('mail cap reached'); return false; }
  const html = '<div style="font:15px/1.55 -apple-system,Segoe UI,Arial,sans-serif;color:#111;max-width:560px">' +
    text.split('\n').map(l => l.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#111;font-weight:700">$1</a>')).join('<br>') + '</div>';
  let ok = true;
  if (env.BREVO_API_KEY) {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: { email: env.MAIL_FROM, name: env.MAIL_FROM_NAME || 'GG CUT' }, ...(env.REPLY_TO ? { replyTo: { email: env.REPLY_TO, name: env.MAIL_FROM_NAME || 'GG CUT' } } : {}), to: [{ email: to }], subject, textContent: text, htmlContent: html }) });
    ok = r.ok; if (!ok) console.log('brevo', r.status, await r.text());
  } else console.log('[mail de test]', to, subject);
  await env.DB.prepare('INSERT INTO maillog(day,rcpt,subject,body,ok,at) VALUES(?,?,?,?,?,?)').bind(day, to, subject, env.BREVO_API_KEY ? '' : text, ok ? 1 : 0, Date.now()).run();
  return ok;
}
async function personalLink(env, base, email, next) {
  if (!await canLogin(env, email)) return '';
  const t = await makeToken(env, email, PERSONAL_LINK_DAYS * DAY, 1);
  return `${base}/auth/verify?t=${t}&next=${encodeURIComponent(next || '/')}`;
}

/* ------------------------------------------------------------------ Slack */
async function slackDM(env, email, text) {
  if (!env.SLACK_BOT_TOKEN) return false;
  const H = { authorization: 'Bearer ' + env.SLACK_BOT_TOKEN, 'content-type': 'application/json; charset=utf-8' };
  const u = await (await fetch('https://slack.com/api/users.lookupByEmail?email=' + encodeURIComponent(email), { headers: H })).json();
  if (!u.ok) return false;
  const r = await (await fetch('https://slack.com/api/chat.postMessage', { method: 'POST', headers: H, body: JSON.stringify({ channel: u.user.id, text, unfurl_links: false }) })).json();
  return !!r.ok;
}

/* --------------------------------------------------------- notifications */
async function processOutbox(env, id, req) {
  const path = 'outbox/' + id; const it = await getDoc(env, path); if (!it || it.status === 'done') return;
  if (it.kind === 'notion') return;                                     // synchro Notion : faite directement par la page
  const base = req ? origin(env, req) : await baseUrl(env); const en = it.lang === 'en';
  const to = it.to || []; let mailOk = true, slackOk = true;
  if (it.email === 'pending') {
    for (const r of to) {
      if (!r.email || !r.emailOn || r.emailDone) continue;
      const pl = await personalLink(env, base, r.email, it.vid ? '/#v-' + it.vid : '/');
      const body = String(it.body || '').replaceAll('https://claude.ai/artifact/', base + '/#') +
        (pl ? (en ? `\n\nYour personal sign-in link (valid ${PERSONAL_LINK_DAYS} days, do not forward): ${pl}` : `\n\nVotre lien de connexion personnel (valable ${PERSONAL_LINK_DAYS} jours, ne pas transférer) : ${pl}`) : '');
      const ok = await sendMail(env, r.email, it.subject || 'GG CUT', body);
      if (ok) r.emailDone = true; else mailOk = false;
    }
  }
  if (it.slack === 'pending') {
    for (const r of to) {
      if (!r.slackOn || !r.email || r.ext || r.slackDone) continue;
      const ok = await slackDM(env, r.email, `*${it.subject}*\n${it.link || ''}`.replaceAll('https://claude.ai/artifact/', base + '/#'));
      if (ok) r.slackDone = true; else slackOk = false;
    }
  }
  const tries = (it.tries || 0) + 1;
  const upd = { to, tries, email: it.email === 'pending' ? (mailOk ? 'sent' : (tries >= 6 ? 'failed' : 'pending')) : it.email,
    slack: it.slack === 'pending' ? (slackOk ? 'sent' : (!env.SLACK_BOT_TOKEN || tries >= 6 ? 'failed' : 'pending')) : it.slack, relayedAt: Date.now(), via: 'server' };
  upd.status = upd.email === 'pending' || upd.slack === 'pending' ? 'pending' : 'done';
  await putDoc(env, path, { ...it, ...upd }, 'server');
}

async function reminders(env) {
  const today = parisDay(), tomorrow = parisDay(Date.now() + DAY);
  const vids = await query(env, 'videos', []); const projs = Object.fromEntries((await query(env, 'projects', [])).map(p => [p.id, p.data]));
  const base = await baseUrl(env);
  if (!base) { console.log('adresse du site inconnue : rappels ignorés'); return; }
  for (const { id, data: v } of vids) {
    if (!v.deadline || (v.deadline !== today && v.deadline !== tomorrow)) continue;
    const key = 'r-' + v.deadline + '-' + (v.deadline === today ? 'j' : 'j1');
    if (v.reminded?.[key]) continue;
    const vn = v.versions || 1; const rs = v.reviewers || [];
    const st = rs.map(r => { const d = v.decisions?.[r.k]; return d && d.vn === vn ? d.s : null; });
    if (!rs.length || st.includes('changes') || st.every(x => x === 'approved')) continue;
    const p = projs[v.projectId] || {}; const brand = p.brand === 'rb' ? 'RushBee' : 'Team Vitality';
    const title = p.conf ? `${p.name} (confidentiel)` : v.title;
    for (let i = 0; i < rs.length; i++) {
      const r = rs[i]; if (st[i] || !r.email) continue;
      const pl = await personalLink(env, base, r.email, '/#v-' + id);
      const when = v.deadline === today ? "aujourd'hui" : 'demain';
      const whenEn = v.deadline === today ? 'today' : 'tomorrow';
      const body = `Bonjour,\n\nPetit rappel : votre validation de « ${title} » (V${vn}) est attendue ${when}.\n\nOuvrir la vidéo : ${base}/#v-${id}` + (pl ? `\n\nVotre lien de connexion personnel : ${pl}` : '') +
        `\n\n—\n\nHello,\n\nFriendly reminder: your approval of “${title}” (V${vn}) is due ${whenEn}. Open the video with the links above.\n\n— GG CUT · ${brand}`;
      await sendMail(env, r.email, `[GG CUT · ${brand}] Rappel / Reminder : ${title}`, body);
    }
    await putDoc(env, 'videos/' + id, merge(v, { reminded: { [key]: Date.now() } }), 'server');
  }
}

/* ----------------------------------------------------------------- Notion */
const NV = '2025-09-03';
async function nfetch(env, path, method = 'GET', body) {
  const r = await fetch('https://api.notion.com/v1' + path, { method, headers: { authorization: 'Bearer ' + env.NOTION_TOKEN, 'notion-version': NV, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(d.message || 'notion ' + r.status); e.code = d.code || 'notion_error'; throw e; }
  return d;
}
const nid = u => { const s = String(u || '').split('?')[0].split('#')[0].replace(/-/g, ''); const m = s.match(/[0-9a-f]{32}/gi); return m ? m[m.length - 1].toLowerCase() : ''; };
const plain = rt => (rt || []).map(x => x.plain_text || '').join('');
function propText(p) {
  if (!p) return null;
  switch (p.type) {
    case 'title': return plain(p.title); case 'rich_text': return plain(p.rich_text);
    case 'status': return p.status?.name || null; case 'select': return p.select?.name || null;
    case 'multi_select': return JSON.stringify((p.multi_select || []).map(x => x.name)); default: return null;
  }
}
async function children(env, id) { let out = [], cur; do { const d = await nfetch(env, `/blocks/${id}/children?page_size=100${cur ? '&start_cursor=' + cur : ''}`); out = out.concat(d.results); cur = d.has_more ? d.next_cursor : null; } while (cur); return out; }
async function notionCard(env, id) {
  const page = await nfetch(env, '/pages/' + id);
  const titleProp = Object.values(page.properties || {}).find(p => p.type === 'title');
  const blocks = await children(env, id);
  const dbs = blocks.filter(b => b.type === 'child_database');
  const pick = dbs.find(b => /asset/i.test(b.child_database?.title || '')) || dbs[0];
  let ds = '';
  if (pick) { const d = await nfetch(env, '/databases/' + pick.id); ds = d.data_sources?.[0]?.id ? 'collection://' + d.data_sources[0].id : ''; }
  return { id, title: plain(titleProp?.title), url: page.url, etat: propText(page.properties?.['État']), ds, content: '' };
}
async function notionAssets(env, ds) {
  const id = ds.replace('collection://', ''); if (!/^[0-9a-f-]{32,36}$/i.test(id)) return [];
  const d = await nfetch(env, `/data_sources/${id}/query`, 'POST', { page_size: 100 });
  return d.results.map(p => ({ id: nid(p.id), url: p.url, name: propText(Object.values(p.properties).find(x => x.type === 'title')) || '', formats: (() => { try { return JSON.parse(propText(p.properties.Format) || '[]'); } catch { return []; } })(), status: propText(p.properties.Status) || '' }));
}
async function setProps(env, pageId, props) {
  const page = await nfetch(env, '/pages/' + pageId); const out = {};
  for (const [k, v] of Object.entries(props)) {
    const p = page.properties?.[k]; if (!p) continue;
    if (p.type === 'status') out[k] = { status: { name: v } }; else if (p.type === 'select') out[k] = { select: { name: v } };
    else if (p.type === 'rich_text') out[k] = { rich_text: [{ text: { content: String(v) } }] };
  }
  if (Object.keys(out).length) await nfetch(env, '/pages/' + pageId, 'PATCH', { properties: out });
}
// Bloc récapitulatif : markdown simple -> blocs Notion
function inline(s) {
  const out = []; const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:[^)]+)\)|\*(.+?)\*/g; let i = 0, m;
  const un = x => x.replace(/\\(.)/g, '$1');
  while ((m = re.exec(s))) { if (m.index > i) out.push({ type: 'text', text: { content: un(s.slice(i, m.index)) } });
    if (m[1]) out.push({ type: 'text', text: { content: un(m[1]) }, annotations: { bold: true } });
    else if (m[2]) out.push({ type: 'text', text: { content: un(m[2]), link: { url: m[3] } } });
    else out.push({ type: 'text', text: { content: un(m[4]) }, annotations: { italic: true } });
    i = re.lastIndex; }
  if (i < s.length) out.push({ type: 'text', text: { content: un(s.slice(i)) } });
  return out;
}
function mdBlocks(md) {
  return md.split('\n').filter(Boolean).map(l => {
    if (l.startsWith('### ')) return { type: 'heading_3', heading_3: { rich_text: inline(l.slice(4)) } };
    if (l.startsWith('- ')) return { type: 'bulleted_list_item', bulleted_list_item: { rich_text: inline(l.slice(2)) } };
    return { type: 'paragraph', paragraph: { rich_text: inline(l) } };
  });
}
async function writeSummary(env, card, md) {
  const blocks = await children(env, card);
  const txt = b => plain(b[b.type]?.rich_text);
  const start = blocks.findIndex(b => b.type.startsWith('heading') && /🎬 Video approval/.test(txt(b)));
  let after = null;
  if (start >= 0) {
    let end = start; while (end < blocks.length - 1 && !/Updated automatically by (GG CUT|Vitality Review)/.test(txt(blocks[end]))) end++;
    if (!/Updated automatically/.test(txt(blocks[end]))) end = start;
    after = start > 0 ? blocks[start - 1].id : null;
    for (let i = start; i <= end; i++) await nfetch(env, '/blocks/' + blocks[i].id, 'DELETE');
  } else {
    const d = blocks.findIndex(b => b.type.startsWith('heading') && /Deliverables/i.test(txt(b)));
    if (d > 0) after = blocks[d - 1].id; else if (d === 0) after = 'TOP';
  }
  const body = { children: mdBlocks(md) };
  if (after && after !== 'TOP') body.after = after;
  if (after === 'TOP') { // pas de bloc avant « Deliverables » : on ajoute à la fin puis on laisse tel quel
  }
  await nfetch(env, `/blocks/${card}/children`, 'PATCH', body);
}
async function notionApi(env, req, user) {
  if (!env.NOTION_TOKEN) return err('notion_off', 'Notion n’est pas configuré sur ce serveur.', 501);
  const b = await req.json(); const acc = user.member ? null : await access(env, user);
  const okCard = id => !acc || acc.cards.has(nid(id));
  const okPage = id => !acc || acc.cards.has(nid(id)) || acc.nAssets.has(nid(id));
  try {
    if (b.op === 'card') { if (!okCard(b.id)) return err('forbidden', null, 403); return json(await notionCard(env, nid(b.id))); }
    if (b.op === 'assets') { if (acc && !acc.cards.size) return err('forbidden', null, 403); return json({ results: await notionAssets(env, b.ds) }); }
    if (b.op === 'call') {
      const { tool, input } = b;
      if (tool === 'notion-create-pages') {
        if (acc) return err('forbidden', null, 403);
        const ds = input.parent.data_source_id; const schema = await nfetch(env, '/data_sources/' + ds);
        for (const pg of input.pages || []) {
          const props = {}; for (const [k, v] of Object.entries(pg.properties || {})) { const s = schema.properties?.[k]; if (!s) continue;
            if (s.type === 'title') props[k] = { title: [{ text: { content: String(v) } }] };
            else if (s.type === 'multi_select') props[k] = { multi_select: (JSON.parse(v || '[]')).map(name => ({ name })) };
            else if (s.type === 'select') props[k] = { select: { name: String(v) } }; else if (s.type === 'rich_text') props[k] = { rich_text: [{ text: { content: String(v) } }] }; }
          await nfetch(env, '/pages', 'POST', { parent: { type: 'data_source_id', data_source_id: ds }, properties: props });
        }
        return json({ payload: { ok: true } });
      }
      if (tool === 'notion-update-page') {
        const pid = nid(input.page_id); if (!okPage(pid)) return err('forbidden', null, 403);
        if (input.command === 'update_properties') { await setProps(env, pid, input.properties || {}); return json({ payload: { ok: true } }); }
        if (input.command === 'insert_content' || input.command === 'update_content') {
          const md = input.command === 'insert_content' ? input.content : input.content_updates?.[0]?.new_str;
          if (!/^### 🎬 Video approval/.test(md || '')) return err('unsupported');
          await writeSummary(env, pid, md); return json({ payload: { ok: true } });
        }
      }
      return err('unsupported');
    }
  } catch (e) { return err(e.code || 'notion_error', e.message, 502); }
  return err('bad_op');
}

/* --------------------------------------------------------------- routeur */
async function handle(req, env, ctx) {
  const url = new URL(req.url); const p = url.pathname; const m = req.method;
  const lang = url.searchParams.get('lang') || ((req.headers.get('accept-language') || '').toLowerCase().startsWith('fr') ? 'fr' : 'en');

  // --- connexion
  if (p === '/login') return new Response(loginPage({ lang, next: url.searchParams.get('next') || '/', sent: false, app: env.APP_NAME || 'GG CUT' }), { headers: { 'content-type': 'text/html; charset=utf-8' } });
  if (p === '/auth/request' && m === 'POST') {
    const f = await req.formData(); const email = lc(f.get('email')); const next = String(f.get('next') || '/'); const l = f.get('lang') === 'en' ? 'en' : 'fr';
    if (await canLogin(env, email)) {
      const t = await makeToken(env, email, LOGIN_LINK_MIN * 60e3);
      const link = `${origin(env, req)}/auth/verify?t=${t}&next=${encodeURIComponent(next.startsWith('/') ? next : '/')}`;
      await sendMail(env, email, l === 'en' ? 'Your GG CUT sign-in link' : 'Votre lien de connexion GG CUT',
        l === 'en' ? `Hello,\n\nClick to sign in to GG CUT (link valid ${LOGIN_LINK_MIN} minutes):\n${link}\n\nIf you did not ask for it, ignore this email.\n\n— GG CUT` : `Bonjour,\n\nCliquez pour vous connecter à GG CUT (lien valable ${LOGIN_LINK_MIN} minutes) :\n${link}\n\nSi vous n’avez rien demandé, ignorez cet e-mail.\n\n— GG CUT`);
    }
    return new Response(loginPage({ lang: l, next, sent: email, app: env.APP_NAME || 'GG CUT', dev: !env.BREVO_API_KEY }), { headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
  if (p === '/auth/verify') {
    const t = url.searchParams.get('t') || ''; const next = url.searchParams.get('next') || '/';
    const row = await env.DB.prepare('SELECT email,exp,multi FROM tokens WHERE id=?').bind(await sha(t)).first();
    if (!row || row.exp < Date.now()) return new Response(msgPage(lang, lang === 'fr' ? 'Lien expiré' : 'Link expired', lang === 'fr' ? 'Ce lien n’est plus valable. Demandez-en un nouveau.' : 'This link is no longer valid. Ask for a new one.', '/login?next=' + encodeURIComponent(next)), { status: 400, headers: { 'content-type': 'text/html; charset=utf-8' } });
    if (!row.multi) await env.DB.prepare('DELETE FROM tokens WHERE id=?').bind(await sha(t)).run();
    if (!await canLogin(env, row.email)) return new Response(msgPage(lang, 'Accès retiré', 'Cette adresse n’a plus accès à GG CUT.', '/login'), { status: 403, headers: { 'content-type': 'text/html; charset=utf-8' } });
    const uid = await ensureUser(env, row.email); const s = rid(32);
    await env.DB.prepare('INSERT INTO sessions(id,uid,exp) VALUES(?,?,?)').bind(await sha(s), uid, Date.now() + SESSION_DAYS * DAY).run();
    const dest = next.startsWith('/') ? next : '/';
    return new Response(null, { status: 302, headers: { location: dest, 'set-cookie': sessionCookie(s, SESSION_DAYS * 86400) } });
  }
  if (p === '/auth/logout') {
    const tok = cookies(req).ggs; if (tok) await env.DB.prepare('DELETE FROM sessions WHERE id=?').bind(await sha(tok)).run();
    return new Response(null, { status: 302, headers: { location: '/login', 'set-cookie': sessionCookie('', 0) } });
  }
  if (p.startsWith('/brand/') || p === '/favicon.ico' || p === '/login.css') return env.ASSETS.fetch(req);
  { const mm = p.match(/^\/dl\/([a-z0-9]{28})(\/file)?$/); if (mm) return mm[2] ? hubLinkFile(env, req, ctx, mm[1]) : hubLinkPage(env, req, mm[1], lang); }

  // --- tout le reste demande une session
  const user = await currentUser(env, req);
  if (!user) {
    if (p.startsWith('/api/') || p.startsWith('/_blob/')) return err('unauthenticated', 'Session expirée.', 401);
    return new Response(null, { status: 302, headers: { location: '/login?next=' + encodeURIComponent(p + url.search) } });
  }
  if (p.startsWith('/api/') && m !== 'GET' && req.headers.get('x-gg') !== '1') return err('csrf', null, 403);

  if (p === '/api/me') {
    const o = url.origin; if (o !== ORIGIN && !env.PUBLIC_URL) { ORIGIN = o; ctx.waitUntil(env.DB.prepare("INSERT INTO meta(k,v) VALUES('origin',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(o).run()); }
    let name = user.name; const ppl = await getDoc(env, 'people/' + user.id); if (!name && ppl?.name) name = ppl.name;
    return json({ id: user.id, email: user.email, name: name || user.email.split('@')[0], needName: !name, canEdit: user.member, hubAdmin: user.member && hubAdminOf(await hubConfig(env), env, user.email), isOwner: user.admin, member: user.member, admin: user.admin });
  }
  if (p === '/api/me/name' && m === 'POST') { const b = await req.json(); await env.DB.prepare('UPDATE users SET name=? WHERE id=?').bind(String(b.name || '').slice(0, 80), user.id).run(); await bump(env, 'people'); return json({ ok: true }); }
  if (p === '/api/user/profiles' && m === 'POST') {
    const ids = ((await req.json()).ids || []).slice(0, 200); const out = {};
    for (const id of ids) { const u = await env.DB.prepare('SELECT id,email,name FROM users WHERE id=?').bind(id).first(); out[id] = u ? { id: u.id, name: u.name || u.email.split('@')[0], email: user.member ? u.email : null, isMe: u.id === user.id } : { id, name: '', email: null, isMe: false }; }
    return json(out);
  }
  if (p === '/api/user/search') {
    if (!user.member) return json([]);
    const q = '%' + lc(url.searchParams.get('q')).replace(/[%_]/g, '') + '%';
    const rows = (await env.DB.prepare('SELECT id,email,name FROM users WHERE lower(email) LIKE ? OR lower(name) LIKE ? LIMIT 20').bind(q, q).all()).results;
    const out = []; for (const r of rows) if (await isMember(env, r.email)) out.push({ id: r.id, name: r.name || r.email.split('@')[0], email: r.email });
    return json(out);
  }
  if (p === '/api/db' && m === 'POST') return dbApi(env, req, user, ctx);
  if (p === '/api/assets' && m === 'POST') return uploadAsset(env, req, user);
  if (p === '/api/assets/usage') return json({ assets: [], usage: await usage(env) });
  if (p.startsWith('/api/assets/') && m === 'DELETE') return deleteAsset(env, user, p.split('/').pop());
  if (p.startsWith('/_blob/')) return serveBlob(env, req, user, p.split('/').pop());
  if (p === '/api/notion' && m === 'POST') return notionApi(env, req, user);
  { const mm = p.match(/^\/_hubfile\/([a-z0-9-]+)\/(\d+)$/); if (mm) return hubFile(env, req, ctx, user, url, mm[1], +mm[2]); }
  if (p === '/api/hub/link' && m === 'POST') return hubLinkCreate(env, req, user);

  // --- administration
  if (p === '/admin' || p.startsWith('/api/admin')) {
    if (!user.admin) return err('forbidden', null, 403);
    if (p === '/admin') return new Response(adminPage(), { headers: { 'content-type': 'text/html; charset=utf-8' } });
    if (p === '/api/admin/state') {
      const users = (await env.DB.prepare('SELECT id,email,name,created,last FROM users ORDER BY last DESC').all()).results;
      const members = (await env.DB.prepare('SELECT email,added FROM members ORDER BY added DESC').all()).results;
      for (const u of users) u.role = isAdmin(env, u.email) ? 'admin' : (await isMember(env, u.email) ? 'membre' : 'invité');
      const mails = (await env.DB.prepare('SELECT COUNT(*) n FROM maillog WHERE day=? AND ok=1').bind(parisDay()).first()).n;
      return json({ users, members, usage: await usage(env), mailsToday: mails, mailCap: +(env.MAIL_DAILY_CAP || 290), domains: list(env.MEMBER_DOMAINS), brevo: !!env.BREVO_API_KEY, slack: !!env.SLACK_BOT_TOKEN, notion: !!env.NOTION_TOKEN });
    }
    if (p === '/api/admin/member' && m === 'POST') {
      const b = await req.json(); const email = lc(b.email); if (!isEmail(email)) return err('bad_email', 'Adresse invalide.');
      if (b.remove) { await env.DB.prepare('DELETE FROM members WHERE email=?').bind(email).run(); return json({ ok: true }); }
      await env.DB.prepare('INSERT OR IGNORE INTO members(email,added,by) VALUES(?,?,?)').bind(email, Date.now(), user.email).run();
      if (b.invite) { const link = await personalLink(env, origin(env, req), email, '/');
        await sendMail(env, email, 'Invitation à GG CUT', `Bonjour,\n\n${user.email} vous invite sur GG CUT, la plateforme de validation des montages de Team Vitality et RushBee.\n\nVotre lien de connexion personnel (valable ${PERSONAL_LINK_DAYS} jours) :\n${link}\n\nEnsuite, connectez-vous à tout moment sur ${origin(env, req)} avec cette adresse.\n\n— GG CUT`); }
      return json({ ok: true });
    }
  }

  // --- application (fichiers statiques)
  if (p === '/' || p === '/index.html') {
    const r = await env.ASSETS.fetch(new Request(new URL('/', url), { headers: req.headers }));
    return new Response(r.body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  }
  return env.ASSETS.fetch(req);
}

export default {
  async fetch(req, env, ctx) {
    try { normEnv(env); await ensureSchema(env); return await handle(req, env, ctx); }
    catch (e) { console.log('error', e && e.stack || e); return err('server_error', 'Erreur serveur.', 500); }
  },
  async scheduled(event, env, ctx) {
    normEnv(env); await ensureSchema(env);
    // Relance des notifications en attente
    const rows = (await env.DB.prepare("SELECT path,data FROM docs WHERE col='outbox' AND json_extract(data,'$.status')='pending' AND updated < ?").bind(Date.now() - 120e3).all()).results;
    for (const r of rows) { const d = JSON.parse(r.data); if (d.kind === 'notion') continue; await processOutbox(env, r.path.split('/')[1]).catch(e => console.log(e)); }
    // Nettoyage
    await env.DB.prepare('DELETE FROM tokens WHERE exp < ?').bind(Date.now()).run();
    await env.DB.prepare('DELETE FROM sessions WHERE exp < ?').bind(Date.now()).run();
    // Rappels d'échéance : une fois par jour
    if (event.cron === '0 7 * * *') { await reminders(env); await hubAlerts(env).catch(e => console.log('hubAlerts', e)); }
  }
};
