// GG HUB · jeu de démonstration : 100 fichiers fictifs générés dans le navigateur (vidéos, photos, sons, PDF)
// avec des fiches variées (droits, visibilité, diffusion), marqués « demo » pour être supprimés d'un clic.
(() => {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const day = n => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date(Date.now() + n * 864e5));
  const PROGS = ['LEC', 'CS2', 'VCT', 'RL', 'R6', 'FC', 'MERCH', 'CORPO', 'PARTENAIRE', 'EVENT', 'CREATEURS'];
  const TITLES = {
    video: ['Teaser maillot 2027', 'Annonce du roster', 'Recap de la finale', 'Behind the scenes · bootcamp', 'Portrait joueur', 'Highlights du match', 'Interview après-match', 'Unboxing collection hiver', 'Annonce partenaire', 'Aftermovie saison', 'Clutch de la semaine', 'Vlog de la tournée', 'Tutoriel stratégie', 'Bande-annonce documentaire', 'Making-of shooting', 'Hype video playoffs', 'Remerciements fans', 'Présentation du staff', 'Live recap Twitch', 'Spot sponsor 15 s'],
    photo: ['Photo d’équipe officielle', 'Key visual saison', 'Portrait studio', 'Shooting maillot', 'Célébration victoire', 'Scène et public', 'Coulisses avant match', 'Packshot produit', 'Visuel annonce', 'Affiche événement', 'Joueur en action', 'Trophée', 'Meet & greet', 'Visuel partenaire', 'Ambiance arena'],
    audio: ['Jingle d’intro', 'Habillage sonore stream', 'Musique hype playoffs', 'Voix off annonce', 'Sting de transition', 'Ambiance foule', 'Podcast épisode test', 'Signature sonore'],
    doc: ['Charte graphique', 'Dossier de presse', 'Brief créatif', 'Guide d’usage sponsor', 'Planning de diffusion', 'Fiche technique événement', 'Présentation partenaire']
  };
  const PLAYERS = ['Joueur A', 'Joueur B', 'Joueur C', 'Joueur D', 'Joueur E', 'Joueuse F', 'Joueur G', 'Coach H'];
  const SPONS = ['Sponsor Alpha', 'Sponsor Bêta', 'Partenaire maillot', 'Partenaire tech', 'Aucun'];
  const PLACES = ['Paris · Accor Arena', 'Berlin · studio LEC', 'Copenhague · Royal Arena', 'Studio Vitality, Paris', 'Bootcamp, Belgrade', 'Cologne · Lanxess Arena', 'Shanghai', 'Gaming House, Paris'];
  const MUSIC = ['Banque Artlist', 'Composition originale', 'Banque Epidemic Sound', 'Aucune'];
  const COLORS = [['#ffff00', '#000000'], ['#9883e5', '#0b0b0b'], ['#005fff', '#0a1b3d'], ['#ff5a47', '#1a0b09'], ['#d5c7bc', '#2b2622'], ['#27ae60', '#06150c']];
  const PLATS = ['YouTube', 'X', 'Instagram', 'TikTok', 'Twitch', 'Discord', 'Site web', 'Newsletter', 'Réseaux sociaux chinois'];

  function paint(ctx, w, h, title, prog, [c1, c2], t) {
    const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, c2); g.addColorStop(1, '#000'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate((t || 0) * 0.6);
    ctx.fillStyle = c1; ctx.globalAlpha = .9; const s = Math.min(w, h) * .42;
    ctx.beginPath(); ctx.moveTo(-s * .5, -s * .7); ctx.lineTo(s * .55, -s * .05); ctx.lineTo(-s * .05, s * .05); ctx.lineTo(s * .4, s * .75); ctx.lineTo(-s * .55, -s * .02); ctx.lineTo(s * .02, -s * .12); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(Math.min(w, h) * .075)}px Anton, Impact, sans-serif`; ctx.textBaseline = 'top';
    ctx.fillText(prog, Math.round(w * .06), Math.round(h * .06));
    ctx.font = `600 ${Math.round(Math.min(w, h) * .05)}px Archivo, Arial, sans-serif`;
    const words = title.toUpperCase(); ctx.fillText(words.slice(0, 28), Math.round(w * .06), Math.round(h * .82));
    ctx.fillStyle = c1; ctx.font = `700 ${Math.round(Math.min(w, h) * .04)}px Archivo, Arial, sans-serif`; ctx.fillText('DÉMO · GG HUB', Math.round(w * .06), Math.round(h * .9));
  }
  async function photo(w, h, title, prog, col) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h, title, prog, col, Math.random() * 3);
    return new Promise(r => c.toBlob(r, 'image/jpeg', .86));
  }
  function videoType() { for (const m of ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']) if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m; return ''; }
  async function video(w, h, title, prog, col, secs) {
    const type = videoType(); if (!type) return null;
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none';
    document.body.append(c); const ctx = c.getContext('2d'); const st = c.captureStream(30); const rec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 900000 });
    const parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data);
    const t0 = performance.now(); const tick = setInterval(() => paint(ctx, w, h, title, prog, col, (performance.now() - t0) / 1000), 33);
    rec.start(); await new Promise(r => setTimeout(r, secs * 1000)); rec.stop(); await new Promise(r => rec.onstop = r);
    clearInterval(tick); c.remove(); st.getTracks().forEach(tr => tr.stop());
    return new Blob(parts, { type: type.split(';')[0] });
  }
  function wav(secs, f0) {
    const sr = 22050, n = sr * secs, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf); const w = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    const notes = [f0, f0 * 1.25, f0 * 1.5, f0 * 2];
    for (let i = 0; i < n; i++) { const tt = i / sr, k = Math.floor(tt * 2) % 4, env = Math.min(1, (tt * 2 % 1) * 8) * (1 - (tt * 2 % 1)); v.setInt16(44 + i * 2, Math.sin(2 * Math.PI * notes[k] * tt) * env * 12000, true); }
    return new Blob([buf], { type: 'audio/wav' });
  }
  function pdf(title) {
    const esc = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[()\\]/g, '');
    const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>'];
    const txt = `BT /F1 28 Tf 60 760 Td (GG HUB - DEMO) Tj 0 -44 Td /F1 18 Tf (${esc(title)}) Tj 0 -30 Td /F1 12 Tf (Document fictif genere pour la demonstration.) Tj ET`;
    objs.push(`<< /Length ${txt.length} >>\nstream\n${txt}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    let out = '%PDF-1.4\n'; const offs = [];
    objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const x = out.length; out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
    return new Blob([out], { type: 'application/pdf' });
  }
  function meta(kind, i, me) {
    const prog = pick(PROGS); const title = pick(TITLES[kind]) + (Math.random() < .4 ? ' ' + rnd(2025, 2026) : '');
    const r = Math.random(); let rights = {};
    if (r < .45) rights = { territories: pick([['Monde'], ['FR', 'BE', 'CH'], ['Europe'], ['FR']]), start: day(-rnd(30, 300)), end: day(rnd(40, 400)), supports: pick([['Digital'], ['Digital', 'TV'], ['Digital', 'Affichage'], ['Digital', 'TV', 'Affichage']]), sponsors: pick(['', 'Mettre en avant Sponsor Alpha', 'Exclure les concurrents du partenaire maillot']), music: pick(['', 'Licence monde 1 an', 'Libre de droits']) };
    else if (r < .62) rights = { territories: ['Monde'], start: day(-200), end: day(rnd(2, 14)), supports: ['Digital'], sponsors: 'Sponsor Bêta uniquement' };
    else if (r < .74) rights = { territories: ['FR'], start: day(-400), end: day(-rnd(3, 60)), supports: ['Digital', 'TV'] };
    const v = Math.random(); const visibility = v < .55 ? 'internal' : v < .88 ? 'public' : 'embargo';
    const full = Math.random() < .7;
    const d = {
      demo: true, kind, title, programme: prog, sujet: title.split(' ').slice(0, 3).join(' '), date: day(-rnd(5, 600)), visibility, demandeur: me.email || '', dept: pick(['Communication', 'Production', 'Créa', 'Partenariat', 'Esport', 'Merchandising']),
      embargoUntil: visibility === 'embargo' ? day(rnd(3, 20)) : '', afterEmbargo: 'public', rights,
      players: Math.random() < .6 ? [...new Set([pick(PLAYERS), pick(PLAYERS)])] : [],
      sponsors: full ? pick(SPONS) : '', place: full ? pick(PLACES) : '', prod: full ? (Math.random() < .7 ? { type: 'interne', who: '' } : { type: 'externe', who: 'Agence démo' }) : { type: '', who: '' },
      music: (kind === 'video' || kind === 'audio') && full ? pick(MUSIC) : '', ia: full ? (Math.random() < .15 ? { used: true, tool: pick(['Runway', 'Midjourney', 'Adobe Firefly']) } : { used: false, tool: '' }) : { used: null, tool: '' },
      talents: Math.random() < .15 ? '2 figurants' : '', descr: '', publications: []
    };
    if (kind === 'video' && Math.random() < .7) {
      const n = rnd(1, 3); for (let k = 0; k < n; k++) { const st = pick(['done', 'done', 'todo', 'todo', 'cancel']); d.publications.push({ platform: pick(PLATS), format: '', date: st === 'todo' ? day(rnd(-3, 25)) : day(-rnd(1, 120)), status: st, who: pick(['Équipe social', 'Austin R.', 'Sarah M.']), url: '', publishedAt: st === 'done' ? Date.now() - rnd(1, 90) * 864e5 : null }); }
    }
    return d;
  }

  async function run(o) {
    const plan = [];
    const VID = [[640, 360], [640, 360], [360, 640], [480, 480], [432, 540]], PH = [[1600, 900], [1080, 1350], [1200, 1200], [1080, 1920], [2400, 1600], [1600, 1067]];
    for (let i = 0; i < 40; i++) plan.push({ kind: 'video', size: pick(VID) });
    for (let i = 0; i < 45; i++) plan.push({ kind: 'photo', size: pick(PH) });
    for (let i = 0; i < 8; i++) plan.push({ kind: 'audio' });
    for (let i = 0; i < 7; i++) plan.push({ kind: 'doc' });
    const total = plan.length; let done = 0;
    // vidéos : enregistrées par lots de 6 en parallèle (3 secondes chacune)
    const vids = plan.filter(p => p.kind === 'video');
    for (let i = 0; i < vids.length; i += 6) {
      await Promise.all(vids.slice(i, i + 6).map(async p => { p.m = meta('video', i, o.me); p.col = pick(COLORS); p.secs = rnd(3, 5); p.blob = await video(p.size[0], p.size[1], p.m.title, p.m.programme, p.col, p.secs); }));
      o.onStep(Math.min(i + 6, vids.length), total + vids.length);
    }
    for (const p of plan) {
      if (p.kind !== 'video') p.m = meta(p.kind, 0, o.me);
      const m = p.m; let blob = p.blob, name;
      if (p.kind === 'video') { if (!blob) continue; name = m.title + (blob.type.includes('mp4') ? '.mp4' : '.webm'); }
      else if (p.kind === 'photo') { blob = await photo(p.size[0], p.size[1], m.title, m.programme, pick(COLORS)); name = m.title + '.jpg'; }
      else if (p.kind === 'audio') { blob = wav(rnd(4, 8), pick([220, 262, 294, 330])); name = m.title + '.wav'; }
      else { blob = pdf(m.title); name = m.title + '.pdf'; }
      const file = new File([blob], name.replace(/[’']/g, ''), { type: blob.type, lastModified: Date.parse(m.date) });
      const pr = await o.probe(file); if (p.kind === 'video') pr.dur = pr.dur || p.secs;
      const fp = await o.fingerprint(file);
      const chunks = await o.upChunks(file, pr.mime || blob.type);
      let thumb = null, web = null;
      if (pr.thumb) { const r = await o.upload(pr.thumb, 'image/jpeg'); thumb = { id: r.id, size: pr.thumb.size }; }
      if (pr.web) { const r = await o.upload(pr.web, 'image/jpeg'); web = { id: r.id, size: pr.web.size, mime: 'image/jpeg' }; }
      const format = o.fmtOf(pr.w, pr.h, p.kind);
      const tri = Math.random() < .14;
      const d = { ...m, brand: o.space, status: tri ? 'tri' : 'ok', createdAt: Date.now(), createdBy: o.me.id, thumb,
        source: { type: 'upload', name: file.name, path: tri ? pick(['Drive/2025 - LEC', 'Drive/Shooting maillot', 'Drive/Divers à trier']) : '' },
        files: [{ name: file.name, mime: pr.mime || blob.type, size: file.size, w: pr.w, h: pr.h, dur: pr.dur, format, fp, chunks, web, thumb }] };
      d.publications = (d.publications || []).map(x => ({ ...x, format }));
      Object.assign(d, o.withNames(d));
      await o.db.doc('hub/demo-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)).set(d);
      done++; o.onStep(vids.length + done, total + vids.length);
    }
  }
  window.GGHubDemo = { run };
})();
