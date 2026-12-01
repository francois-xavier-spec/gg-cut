// GG HUB · médiathèque des fichiers prêts à diffuser (PAD) de Team Vitality et RushBee.
// Branché sur l'application GG CUT : utilise window.GG (langue, espace, compte) et window.claude (données, fichiers).
(() => {
  const G = () => window.GG;
  const lang = () => (G() ? G().lang() : 'fr');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CH = 48 * 1024 * 1024;
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
  const ymd = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date(t || Date.now()));
  const fdate = s => s ? s.split('-').reverse().join('/') : '';
  const fB = b => !b ? '—' : b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' Ko' : b < 1073741824 ? (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace('.', ',') + ' Mo' : (b / 1073741824).toFixed(1).replace('.', ',') + ' Go';
  const fDur = s => { if (!s) return ''; s = Math.round(s); const m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}`; };
  const newId = () => 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const slug = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').split('-').filter(Boolean).slice(0, 5).join('-');
  const fcode = s => /^\d+x\d+$/i.test(String(s || '').trim()) ? String(s).trim().toLowerCase() : code(s);
  const code = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '');
  const list = s => (Array.isArray(s) ? s : String(s || '').split(/[,;\n]+/)).map(x => String(x).trim()).filter(Boolean);

  /* ------------------------------------------------------------ textes */
  const T = {
    fr: {
      hub: 'GG HUB', sub: 'La médiathèque des fichiers prêts à diffuser : fiches, droits, diffusion et téléchargements au même endroit.',
      tabCat: 'Catalogue', tabTri: 'À trier', tabDiff: 'Diffusion', tabCfg: 'Réglages',
      add: 'Ajouter des fichiers', addDir: 'Importer un dossier', search: 'Rechercher un titre, un joueur, un sponsor…',
      fType: 'Type', fProg: 'Programme', fFmt: 'Format', fRights: 'Droits', fVis: 'Visibilité', fYear: 'Année', all: 'Tous', todo: 'À compléter',
      sort: 'Trier', sDate: 'Date (récent)', sDateA: 'Date (ancien)', sAdd: 'Ajout récent', sTitle: 'Titre A→Z', grid: 'Vignettes', listV: 'Liste',
      n: k => `${k} fichier${k > 1 ? 's' : ''}`, empty: 'Aucun fichier ne correspond.', emptyAll: 'Le GG HUB est vide pour cet espace. Ajoutez des fichiers, ou chargez la démo depuis les Réglages.',
      loading: 'Chargement…', video: 'Vidéo', photo: 'Photo', audio: 'Son', doc: 'Document', other: 'Autre',
      public: 'Public', internal: 'Interne', embargo: 'Embargo', embargoUntil: d => `Embargo jusqu’au ${fdate(d)}`,
      rGreen: 'Diffusable', rOrange: 'Expire bientôt', rRed: 'Hors droits', rNone: 'Droits à renseigner',
      stTodo: k => `${k} champ${k > 1 ? 's' : ''} à compléter`, stDone: 'Fiche complète',
      kTotal: 'fichiers', kTodo: 'à compléter', kExp: 'droits expirent sous 15 j', kTri: 'à trier', kStore: 'de stockage utilisé',
      dropHere: 'Déposez vos fichiers ici', dropHint: 'Vidéos, photos, sons, PDF… Ils arrivent dans « À trier ».',
      up: 'Envois', upRead: 'Analyse…', upSend: p => `Envoi ${p} %`, upDone: 'Ajouté', upDup: t => `Déjà présent : ${t}`, upErr: 'Échec', upClose: 'Fermer',
      leave: 'Des fichiers sont en cours d’envoi.',
      // tri
      triIntro: 'Les fichiers importés arrivent ici. Sélectionnez-les par lots, appliquez les infos communes, puis rangez-les dans le catalogue.',
      selAll: 'Tout sélectionner', selN: k => `${k} sélectionné${k > 1 ? 's' : ''}`, folder: 'Dossier', allFolders: 'Tous les dossiers',
      apply: 'Appliquer à la sélection', applyBtn: 'Appliquer', toCat: 'Ranger dans le catalogue', del: 'Supprimer', triEmpty: 'Rien à trier pour le moment.',
      applied: k => `Infos appliquées à ${k} fichier${k > 1 ? 's' : ''}.`, moved: k => `${k} fichier${k > 1 ? 's' : ''} rangé${k > 1 ? 's' : ''} dans le catalogue.`, deleted: k => `${k} fichier${k > 1 ? 's' : ''} supprimé${k > 1 ? 's' : ''}.`,
      confirmDel: k => `Supprimer définitivement ${k} fichier${k > 1 ? 's' : ''} ?`, keepEmpty: 'Laisser vide pour ne pas modifier.',
      // fiche
      back: '← Catalogue', tabFiche: 'Fiche', tabRights: 'Droits', tabPubs: 'Diffusion', tabLog: 'Historique',
      saved: 'Enregistré', saving: 'Enregistrement…', readOnly: 'Lecture seule : seuls les admins du GG HUB modifient les fiches.',
      title: 'Titre', date: 'Date (tournage ou événement)', prog: 'Programme', progPh: 'LEC, CS2, VCT, MERCH, CORPO…', sujet: 'Sujet (pour le nom du fichier)', sujetPh: 'teaser maillot',
      players: 'Joueurs', playersPh: 'Séparés par des virgules', sponsors: 'Sponsors visibles', sponsorsPh: 'Aucun, ou noms séparés par des virgules', place: 'Lieu',
      prod: 'Production', prodIn: 'Interne', prodOut: 'Externe', prodWho: 'Qui (si externe)', music: 'Source de la musique', musicPh: 'Banque, compositeur, aucune…',
      ia: 'Recours à l’IA', iaNo: 'Non', iaYes: 'Oui', iaTool: 'Outil utilisé', talents: 'Comédiens, figurants, mannequins (facultatif)', descr: 'Description',
      dept: 'Département', demand: 'Demandeur (e-mail, reçoit les alertes)', tech: 'Caractéristiques', fname: 'Nom de fichier', copy: 'Copier', copied: 'Copié',
      src: 'Origine', srcCut: (vn, d) => `GG CUT · VDEF (V${vn}) validée le ${fdate(d)}`, srcUp: n => `Envoi : ${n}`, srcDemo: 'Jeu de démonstration', notion: 'Carte Notion', validators: 'Validée par',
      files: 'Fichiers et déclinaisons', addVar: 'Ajouter une déclinaison', dl: 'Télécharger', link: 'Lien externe', dlNoGuest: 'Pour télécharger, demandez un lien à l’équipe Vitality.',
      // droits
      vis: 'Visibilité', visHint: 'Public : visible par les externes connectés. Interne : équipes seulement. Embargo : interne jusqu’à la date choisie.', visAdminOnly: 'Seul un admin du GG HUB change la visibilité.',
      until: 'Jusqu’au', after: 'Ensuite', terr: 'Territoires autorisés', terrPh: 'Monde, ou FR, BE, UK…', start: 'Début', end: 'Fin', supports: 'Supports',
      sDig: 'Digital', sTv: 'TV', sAff: 'Affichage', sOther: 'Autre', rSpon: 'Sponsors à respecter ou exclure', rMusic: 'Droits musique', rNotes: 'Notes',
      // diffusion
      plat: 'Plateforme', fmt: 'Déclinaison', when: 'Date prévue', st: 'Statut', who: 'Qui publie', url: 'Lien du post', pTodo: 'À publier', pDone: 'Publié', pCancel: 'Annulé',
      addPub: 'Ajouter une publication', noPubs: 'Aucune publication prévue.', diffIntro: 'Toutes les publications prévues et passées, toutes plateformes confondues.', upcoming: k => `${k} à venir`, file: 'Fichier',
      // historique
      logEmpty: 'Aucun téléchargement pour le moment.', via: 'Par',
      // modales
      dlT: 'Télécharger', defin: 'Définition', defOrig: 'Original', defWeb: 'Web (2048 px)', accept: 'J’ai pris connaissance des restrictions d’usage.', blocked: 'Droits expirés : téléchargement bloqué. Un admin du GG HUB peut le débloquer.', cancel: 'Annuler', go: 'Télécharger',
      linkT: 'Créer un lien de téléchargement', linkHint: 'Le lien sert une seule fois (reprise possible pendant 6 h), avec la définition choisie.', validity: 'Validité', days: k => `${k} jour${k > 1 ? 's' : ''}`,
      to: 'Destinataire (facultatif)', send: 'Envoyer le lien par e-mail', create: 'Créer le lien', linkOk: 'Lien prêt', close: 'Fermer',
      delItem: 'Supprimer ce fichier', confirmItem: 'Supprimer définitivement ce fichier et toutes ses déclinaisons ?',
      // réglages
      cfgIntro: 'Départements et admins du GG HUB, listes de plateformes et de programmes, invités externes.', depts: 'Départements et admins', person: 'Nom', email: 'E-mail',
      addPerson: 'Ajouter une personne', addDept: 'Ajouter un département', deptName: 'Nom du département', plats: 'Plateformes de diffusion', progs: 'Programmes', guests: 'Invités externes (voient les contenus publics)',
      onePerLine: 'Une valeur par ligne.', save: 'Enregistrer', cfgSaved: 'Réglages enregistrés.', demo: 'Démonstration', demoHint: 'Charge 100 fichiers fictifs (vidéos, photos, sons, PDF) avec des fiches variées, pour voir le GG HUB en situation. Ils sont marqués « Démo » et se suppriment d’un clic.',
      demoLoad: 'Charger la démo (100 fichiers)', demoDel: 'Supprimer la démo', demoRun: (a, b) => `Démo : ${a} / ${b}`, demoDone: 'Démo chargée.', demoGone: k => `${k} fichiers de démo supprimés.`, adminPage: 'Comptes et accès',
      cfgRO: 'Réservé aux administrateurs.', demoTag: 'Démo', cutTag: 'VDEF', triTag: 'À trier', missing: 'Manquant', dupOf: 'Doublon'
    },
    en: {
      hub: 'GG HUB', sub: 'The library of ready-to-publish files: records, rights, publishing and downloads in one place.',
      tabCat: 'Catalogue', tabTri: 'To sort', tabDiff: 'Publishing', tabCfg: 'Settings',
      add: 'Add files', addDir: 'Import a folder', search: 'Search a title, player, sponsor…',
      fType: 'Type', fProg: 'Programme', fFmt: 'Format', fRights: 'Rights', fVis: 'Visibility', fYear: 'Year', all: 'All', todo: 'Incomplete',
      sort: 'Sort', sDate: 'Date (newest)', sDateA: 'Date (oldest)', sAdd: 'Recently added', sTitle: 'Title A→Z', grid: 'Thumbnails', listV: 'List',
      n: k => `${k} file${k > 1 ? 's' : ''}`, empty: 'No file matches.', emptyAll: 'The GG HUB is empty for this space. Add files, or load the demo from Settings.',
      loading: 'Loading…', video: 'Video', photo: 'Photo', audio: 'Audio', doc: 'Document', other: 'Other',
      public: 'Public', internal: 'Internal', embargo: 'Embargo', embargoUntil: d => `Embargo until ${fdate(d)}`,
      rGreen: 'Cleared', rOrange: 'Expires soon', rRed: 'Not cleared', rNone: 'Rights missing',
      stTodo: k => `${k} field${k > 1 ? 's' : ''} to fill`, stDone: 'Record complete',
      kTotal: 'files', kTodo: 'incomplete', kExp: 'rights expire within 15 days', kTri: 'to sort', kStore: 'storage used',
      dropHere: 'Drop your files here', dropHint: 'Videos, photos, audio, PDF… They land in “To sort”.',
      up: 'Uploads', upRead: 'Reading…', upSend: p => `Uploading ${p}%`, upDone: 'Added', upDup: t => `Already there: ${t}`, upErr: 'Failed', upClose: 'Close',
      leave: 'Files are still uploading.',
      triIntro: 'Imported files land here. Select them in batches, apply shared details, then move them to the catalogue.',
      selAll: 'Select all', selN: k => `${k} selected`, folder: 'Folder', allFolders: 'All folders',
      apply: 'Apply to selection', applyBtn: 'Apply', toCat: 'Move to catalogue', del: 'Delete', triEmpty: 'Nothing to sort right now.',
      applied: k => `Details applied to ${k} file${k > 1 ? 's' : ''}.`, moved: k => `${k} file${k > 1 ? 's' : ''} moved to the catalogue.`, deleted: k => `${k} file${k > 1 ? 's' : ''} deleted.`,
      confirmDel: k => `Permanently delete ${k} file${k > 1 ? 's' : ''}?`, keepEmpty: 'Leave empty to keep as is.',
      back: '← Catalogue', tabFiche: 'Record', tabRights: 'Rights', tabPubs: 'Publishing', tabLog: 'History',
      saved: 'Saved', saving: 'Saving…', readOnly: 'Read only: only GG HUB admins edit records.',
      title: 'Title', date: 'Date (shoot or event)', prog: 'Programme', progPh: 'LEC, CS2, VCT, MERCH, CORPO…', sujet: 'Subject (for the file name)', sujetPh: 'jersey teaser',
      players: 'Players', playersPh: 'Comma-separated', sponsors: 'Visible sponsors', sponsorsPh: 'None, or comma-separated names', place: 'Location',
      prod: 'Production', prodIn: 'In-house', prodOut: 'External', prodWho: 'Who (if external)', music: 'Music source', musicPh: 'Library, composer, none…',
      ia: 'AI used', iaNo: 'No', iaYes: 'Yes', iaTool: 'Tool used', talents: 'Actors, extras, models (optional)', descr: 'Description',
      dept: 'Department', demand: 'Requester (email, gets the alerts)', tech: 'Technical details', fname: 'File name', copy: 'Copy', copied: 'Copied',
      src: 'Source', srcCut: (vn, d) => `GG CUT · final (V${vn}) approved on ${fdate(d)}`, srcUp: n => `Upload: ${n}`, srcDemo: 'Demo set', notion: 'Notion card', validators: 'Approved by',
      files: 'Files and cuts', addVar: 'Add a cut', dl: 'Download', link: 'External link', dlNoGuest: 'To download, ask the Vitality team for a link.',
      vis: 'Visibility', visHint: 'Public: visible to signed-in external people. Internal: teams only. Embargo: internal until the chosen date.', visAdminOnly: 'Only a GG HUB admin changes visibility.',
      until: 'Until', after: 'Then', terr: 'Allowed territories', terrPh: 'Worldwide, or FR, BE, UK…', start: 'Start', end: 'End', supports: 'Media',
      sDig: 'Digital', sTv: 'TV', sAff: 'Out-of-home', sOther: 'Other', rSpon: 'Sponsors to respect or exclude', rMusic: 'Music rights', rNotes: 'Notes',
      plat: 'Platform', fmt: 'Cut', when: 'Planned date', st: 'Status', who: 'Published by', url: 'Post link', pTodo: 'To publish', pDone: 'Published', pCancel: 'Cancelled',
      addPub: 'Add a post', noPubs: 'No post planned.', diffIntro: 'Every planned and past post, across all platforms.', upcoming: k => `${k} upcoming`, file: 'File',
      logEmpty: 'No download yet.', via: 'By',
      dlT: 'Download', defin: 'Definition', defOrig: 'Original', defWeb: 'Web (2048 px)', accept: 'I have read the usage restrictions.', blocked: 'Rights expired: download blocked. A GG HUB admin can unlock it.', cancel: 'Cancel', go: 'Download',
      linkT: 'Create a download link', linkHint: 'The link works once (resume possible for 6 h), at the chosen definition.', validity: 'Valid for', days: k => `${k} day${k > 1 ? 's' : ''}`,
      to: 'Recipient (optional)', send: 'Email the link', create: 'Create link', linkOk: 'Link ready', close: 'Close',
      delItem: 'Delete this file', confirmItem: 'Permanently delete this file and all its cuts?',
      cfgIntro: 'GG HUB departments and admins, platform and programme lists, external guests.', depts: 'Departments and admins', person: 'Name', email: 'Email',
      addPerson: 'Add a person', addDept: 'Add a department', deptName: 'Department name', plats: 'Publishing platforms', progs: 'Programmes', guests: 'External guests (see public content)',
      onePerLine: 'One value per line.', save: 'Save', cfgSaved: 'Settings saved.', demo: 'Demo', demoHint: 'Loads 100 fake files (videos, photos, audio, PDF) with varied records, to see the GG HUB in action. They are tagged “Demo” and can be removed in one click.',
      demoLoad: 'Load the demo (100 files)', demoDel: 'Remove the demo', demoRun: (a, b) => `Demo: ${a} / ${b}`, demoDone: 'Demo loaded.', demoGone: k => `${k} demo files removed.`, adminPage: 'Accounts and access',
      cfgRO: 'Admins only.', demoTag: 'Demo', cutTag: 'Final', triTag: 'To sort', missing: 'Missing', dupOf: 'Duplicate'
    }
  };
  const t = (k, ...a) => { const v = (T[lang()] || T.fr)[k] ?? T.fr[k] ?? k; return typeof v === 'function' ? v(...a) : v; };

  /* ------------------------------------------------------------ réglages par défaut */
  const P = (...names) => names.map(name => ({ name, email: '' }));
  const DEFAULT_CFG = {
    departments: [
      { name: 'Esport', people: P('Till', 'Danny Engels', 'Olivier Dalsace') },
      { name: 'Communication', people: P('Austin Redfern') },
      { name: 'PR', people: P('Sarah Mittelette', 'Lixe Frogeais') },
      { name: 'Production', people: P('Christina Fontes', 'Laurie Tortelier') },
      { name: 'Créa', people: P('Christophe Dureau') },
      { name: 'Partenariat', people: P('Renaud Jacquelin', 'Dimitri Francin', 'Antoine Delaunay', 'Ambre Caillet') },
      { name: 'Merchandising', people: P('Ugo Santos', 'Sarah Hamouche') },
      { name: 'SPM', people: P('Valentin Hugon', 'Thomas Ponsot', 'Jasmin Parkka') },
      { name: 'Diversification & RushBee', people: P('Hugo Cros', 'Xavier Delelis', 'FX Roux', 'Fabien Vieau', 'Laurent Chabault') },
      { name: 'Agence', people: P('Hadrien Glaser') }
    ],
    platforms: ['YouTube', 'X', 'Instagram', 'TikTok', 'Twitch', 'Discord', 'Facebook', 'LinkedIn', 'Réseaux sociaux chinois', 'Site web', 'Newsletter', 'TV', 'Affichage'],
    programmes: ['LEC', 'LFL', 'CS2', 'VCT', 'VALORANT', 'RL', 'R6', 'FC', 'FORTNITE', 'MERCH', 'CORPO', 'PARTENAIRE', 'EVENT', 'CREATEURS'],
    guests: []
  };

  /* ------------------------------------------------------------ état */
  const S = { items: [], cfg: null, loaded: false, me: null, db: null, assets: null, view: 'cat', id: null, q: '', f: { type: '', prog: '', fmt: '', rights: '', vis: '', year: '' }, todo: false, sort: 'date', mode: 'grid',
    sel: new Set(), folder: '', uploads: [], key: '', tab: 'fiche', fileIdx: 0, saveT: null, pending: null, demo: null, usage: null, autoCut: new Set() };
  const space = () => (G() ? G().space() : 'vit');
  const isAdmin = () => !!S.me?.admin;
  const isMember = () => !!S.me?.member;
  const isHub = () => { if (!S.me?.member) return false; if (S.me.admin) return true; const em = (S.me.email || '').toLowerCase(); return (cfg().departments || []).some(d => (d.people || []).some(p => (p.email || '').toLowerCase() === em)) || !!S.me.hubAdmin; };
  const cfg = () => S.cfg || DEFAULT_CFG;
  const mine = () => S.items.filter(i => (i.brand || 'vit') === space());

  /* ------------------------------------------------------------ règles */
  function vis(d) { const v = d.visibility || 'internal'; if (v === 'embargo') { if (d.embargoUntil && d.embargoUntil <= today()) return d.afterEmbargo === 'public' ? 'public' : 'internal'; return 'embargo'; } return v === 'public' ? 'public' : 'internal'; }
  function rights(d) { const r = d.rights || {}, td = today(); if (r.end && r.end < td) return 'red'; if (r.start && r.start > td) return 'red'; if (r.end && (Date.parse(r.end) - Date.parse(td)) / 864e5 <= 15) return 'orange'; return (r.end || r.start || (r.territories || []).length || (r.supports || []).length) ? 'green' : 'none'; }
  const RL = { green: 'rGreen', orange: 'rOrange', red: 'rRed', none: 'rNone' };
  function missing(d) {
    const m = [];
    if (!d.title) m.push('title'); if (!d.date) m.push('date'); if (!d.programme) m.push('prog'); if (!d.sujet) m.push('sujet');
    if (d.sponsors == null || d.sponsors === '') m.push('sponsors'); if (!d.place) m.push('place'); if (!d.prod?.type) m.push('prod');
    if ((d.kind === 'video' || d.kind === 'audio') && !d.music) m.push('music'); if (d.ia?.used == null) m.push('ia'); if (rights(d) === 'none') m.push('rights');
    return m;
  }
  function baseName(d) { return [d.date || 'AAAA-MM-JJ', (d.brand || 'vit') === 'rb' ? 'RB' : 'VIT', code(d.programme) || 'PROG', slug(d.sujet || d.title) || 'sujet'].join('_'); }
  function withNames(d) {
    const files = (d.files || []).map(f => ({ ...f })); const cnt = {};
    files.forEach(f => { const k = fcode(f.format) || 'FMT'; cnt[k] = (cnt[k] || 0) + 1; });
    const seen = {};
    files.forEach(f => { const k = fcode(f.format) || 'FMT'; seen[k] = (seen[k] || 0) + 1; f.fname = baseName(d) + '_' + k + (cnt[k] > 1 ? '_' + String(seen[k]).padStart(2, '0') : ''); });
    return { files, fname: baseName(d) };
  }
  function kindOf(mime, name) { if (/^video\//.test(mime)) return 'video'; if (/^image\//.test(mime)) return 'photo'; if (/^audio\//.test(mime)) return 'audio'; if (mime === 'application/pdf' || /\.(pdf|docx?|pptx?|key|ai|psd|indd)$/i.test(name || '')) return 'doc'; return 'other'; }
  function fmtOf(w, h, kind) {
    if (kind === 'audio') return 'AUDIO'; if (kind === 'doc' || kind === 'other') return 'DOC'; if (!w || !h) return 'AUTRE';
    const r = w / h, near = (a, b) => Math.abs(a - b) < 0.03;
    if (near(r, 16 / 9)) return '16x9'; if (near(r, 9 / 16)) return '9x16'; if (near(r, 1)) return '1x1'; if (near(r, 4 / 5)) return '4x5'; if (near(r, 5 / 4)) return '5x4';
    if (near(r, 4 / 3)) return '4x3'; if (near(r, 3 / 4)) return '3x4'; if (near(r, 3 / 2)) return '3x2'; if (near(r, 2 / 3)) return '2x3'; if (r > 2.2) return '21x9'; return 'AUTRE';
  }
  const kindIcon = k => ({ video: '▶', photo: '◼', audio: '♪', doc: '▤', other: '◇' }[k] || '◇');

  /* ------------------------------------------------------------ données */
  let started = false;
  async function start() {
    if (started) return; started = true;
    S.db = await window.claude.use('db'); S.assets = await window.claude.use('assets');
    try { S.me = await (await fetch('/api/me', { credentials: 'same-origin' })).json(); } catch { S.me = {}; }
    S.db.collection('hub').onSnapshot(s => { S.items = s.docs.map(d => ({ id: d.id, ...d.data() })); S.loaded = true; refresh(); }, () => { S.loaded = true; refresh(); });
    if (S.me.member) S.db.collection('hubConfig').onSnapshot(s => { const d = s.docs.find(x => x.id === 'main'); S.cfg = d ? d.data() : null; if (!d && S.me.admin && !S.cfgInit) { S.cfgInit = true; S.db.doc('hubConfig/main').set(DEFAULT_CFG).catch(() => {}); } refresh(); }, () => {});
    const Q = G()?.qh; if (Q && !Q.some(x => x.k === 'hubAdd')) Q.push(
      { k: 'hubAdd', s: '#hubAddL', m: 'after', fr: ['Ajouter au GG HUB', 'Choisissez des fichiers, ou glissez-les n’importe où sur la page : vidéos, photos, sons, PDF. Ils arrivent dans « À trier ». Un fichier déjà présent est détecté et ignoré. « Importer un dossier » garde le nom des dossiers pour trier par lots.'], en: ['Add to the GG HUB', 'Pick files, or drop them anywhere on the page: videos, photos, audio, PDF. They land in “To sort”. A file already there is detected and skipped. “Import a folder” keeps folder names so you can sort in batches.'] },
      { k: 'hubTri', s: '.tpanel h2', m: 'in', fr: ['Trier par lots', 'Cochez des fichiers (ou « Tout sélectionner »), remplissez les infos communes, puis « Appliquer ». « Ranger dans le catalogue » les rend visibles dans le GG HUB. Le nom de fichier se met à jour tout seul.'], en: ['Sort in batches', 'Tick files (or “Select all”), fill in the shared details, then “Apply”. “Move to catalogue” makes them visible in the GG HUB. The file name updates on its own.'] },
      { k: 'hubFiles', s: '.ileft .sec', m: 'in', fr: ['Fichiers et déclinaisons', 'Une fiche peut regrouper plusieurs déclinaisons (16:9, 9:16, cutdown…). « Télécharger » rappelle les restrictions avant de lancer le fichier. « Lien externe » crée un lien à usage unique pour un partenaire.'], en: ['Files and cuts', 'One record can hold several cuts (16:9, 9:16, cutdown…). “Download” shows the restrictions first. “External link” creates a single-use link for a partner.'] },
      { k: 'hubVis', s: '#rForm legend', m: 'in', fr: ['Visibilité', 'Interne : équipes Vitality et RushBee uniquement. Public : visible par les externes invités. Embargo : reste interne jusqu’à la date choisie, puis passe automatiquement en public ou reste interne.'], en: ['Visibility', 'Internal: Vitality and RushBee teams only. Public: visible to invited external people. Embargo: stays internal until the chosen date, then switches to public or stays internal.'] },
      { k: 'hubRs', s: '.kpis', m: 'in', fr: ['Statut des droits', 'Vert : diffusable. Orange : un droit expire dans moins de 15 jours (le demandeur reçoit une alerte). Rouge : hors droits, téléchargement bloqué. Cercle vide : droits à renseigner.'], en: ['Rights status', 'Green: cleared. Orange: a right expires within 15 days (the requester gets an alert). Red: not cleared, download blocked. Empty circle: rights missing.'] });
    try { S.usage = (await S.assets.list()).usage; } catch {}
    addEventListener('beforeunload', e => { if (S.uploads.some(u => ['wait', 'read', 'send'].includes(u.st))) { e.preventDefault(); e.returnValue = t('leave'); } });
  }
  function parse(hash) {
    const x = hash.replace(/^#/, '');
    if (x === 'hub' || x === 'hub-cat') return { view: 'cat' };
    if (x === 'hub-tri') return { view: 'tri' }; if (x === 'hub-diff') return { view: 'diff' }; if (x === 'hub-cfg') return { view: 'cfg' };
    const m = x.match(/^hub-i-([a-z0-9-]+)$/); if (m) return { view: 'item', id: m[1] };
    return { view: 'cat' };
  }

  /* ------------------------------------------------------------ rendu principal */
  let root = null;
  function render(app) {
    start(); markNav();
    const r = parse(location.hash); const key = [location.hash, lang(), space(), S.loaded, !!S.me].join('|');
    if (root && root.isConnected && key === S.key) return;
    if (r.view !== S.view || r.id !== S.id) { S.tab = 'fiche'; S.fileIdx = 0; }
    S.view = r.view; S.id = r.id; S.key = key;
    app.innerHTML = '<section class="band hub" id="hubRoot"></section>'; root = $('#hubRoot', app);
    draw();
  }
  function refresh() { if (!root || !root.isConnected || !/^#hub/.test(location.hash)) return; if (S.view === 'item' && root.contains(document.activeElement) && document.activeElement.matches('input,textarea,select')) { S.pendingDraw = true; return; } draw(); }
  document.addEventListener('focusout', () => setTimeout(() => { if (S.pendingDraw && !(root && root.contains(document.activeElement) && document.activeElement.matches('input,textarea,select'))) { S.pendingDraw = false; draw(); } }, 50));
  function draw() {
    if (!S.me) { root.innerHTML = `<p class="empty">${t('loading')}</p>`; return; }
    const keepScroll = scrollY;
    if (S.view === 'item') drawItem(); else { root.innerHTML = head() + (S.view === 'tri' ? triHtml() : S.view === 'diff' ? diffHtml() : S.view === 'cfg' ? cfgHtml() : catHtml()) + uploadsHtml(); bindCommon(); if (S.view === 'tri') bindTri(); if (S.view === 'cfg') bindCfg(); if (S.view === 'cat') bindCat(); if (S.view === 'diff') bindDiff(); }
    if (S.lastView === S.view + S.id) scrollTo(0, keepScroll); S.lastView = S.view + S.id;
    if (S.view === 'cat' && isHub()) autoImportCut();
  }
  function markNav() { const hub = /^#hub/.test(location.hash); $$('.mods a').forEach(a => a.toggleAttribute('aria-current', (a.dataset.mod === 'hub') === hub)); const pr = $('.top .prod'); if (pr) pr.textContent = hub ? 'GG HUB' : 'GG CUT'; }
  addEventListener('hashchange', markNav);

  function head() {
    const it = mine(); const tri = it.filter(i => i.status === 'tri').length;
    const tabs = [['cat', '#hub', t('tabCat')], ...(isHub() ? [['tri', '#hub-tri', t('tabTri') + (tri ? ` <span class="cnt">${tri}</span>` : '')]] : []), ...(isMember() ? [['diff', '#hub-diff', t('tabDiff')]] : []), ...(isAdmin() ? [['cfg', '#hub-cfg', t('tabCfg')]] : [])];
    return `<div class="hd hubhd"><div><p class="eyebrow">${t('hub')} · ${space() === 'rb' ? 'RushBee' : 'Team Vitality'}</p><h1>${t('hub')}</h1><p class="sub">${t('sub')}</p></div>
    ${isHub() ? `<div class="row hubadd"><label class="btn acc" id="hubAddL"><input type="file" id="hubAdd" multiple hidden>${t('add')}</label><label class="btn"><input type="file" id="hubAddDir" webkitdirectory multiple hidden>${t('addDir')}</label></div>` : ''}</div>
    <nav class="htabs" aria-label="GG HUB">${tabs.map(([k, href, l]) => `<a href="${href}" ${S.view === k ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
  }
  function bindCommon() {
    $('#hubAdd', root)?.addEventListener('change', e => { addFiles([...e.target.files]); e.target.value = ''; });
    $('#hubAddDir', root)?.addEventListener('change', e => { addFiles([...e.target.files].filter(f => !/(^|\/)\./.test(f.webkitRelativePath || f.name))); e.target.value = ''; });
    bindUploads();
    if (isHub() && !root.dataset.drop) {
      root.dataset.drop = '1'; root.dataset.dropLabel = t('dropHere');
      root.addEventListener('dragover', e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); root.classList.add('drag'); } });
      root.addEventListener('dragleave', e => { if (e.target === root) root.classList.remove('drag'); });
      root.addEventListener('drop', async e => { e.preventDefault(); root.classList.remove('drag'); const files = await filesFromDrop(e.dataTransfer); if (files.length) addFiles(files); });
    }
  }
  async function filesFromDrop(dt) {
    const out = []; const entries = [...(dt.items || [])].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
    if (!entries.length) return [...dt.files];
    const walk = (en, path) => new Promise(res => {
      if (en.isFile) en.file(f => { try { Object.defineProperty(f, 'hubPath', { value: path }); } catch {} if (!/^\./.test(f.name)) out.push(f); res(); }, () => res());
      else if (en.isDirectory) { const r = en.createReader(); const all = []; const rd = () => r.readEntries(async es => { if (!es.length) { for (const x of all) await walk(x, path ? path + '/' + en.name : en.name); res(); } else { all.push(...es); rd(); } }, () => res()); rd(); }
      else res();
    });
    for (const en of entries) await walk(en, '');
    return out;
  }

  /* ------------------------------------------------------------ catalogue */
  function filtered() {
    const q = S.q.trim().toLowerCase(); const f = S.f;
    let it = mine().filter(i => i.status !== 'tri');
    if (!isMember()) it = it.filter(i => vis(i) === 'public');
    if (q) it = it.filter(i => [i.title, i.fname, i.programme, i.sujet, i.place, i.sponsors, (i.players || []).join(' '), i.descr, (i.files || []).map(x => x.name).join(' ')].join(' ').toLowerCase().includes(q));
    if (f.type) it = it.filter(i => i.kind === f.type); if (f.prog) it = it.filter(i => (i.programme || '') === f.prog);
    if (f.fmt) it = it.filter(i => (i.files || []).some(x => x.format === f.fmt)); if (f.rights) it = it.filter(i => rights(i) === f.rights);
    if (f.vis) it = it.filter(i => vis(i) === f.vis); if (f.year) it = it.filter(i => (i.date || '').slice(0, 4) === f.year);
    if (S.todo) it = it.filter(i => missing(i).length);
    const by = { date: (a, b) => (b.date || '').localeCompare(a.date || ''), dateA: (a, b) => (a.date || '9').localeCompare(b.date || '9'), add: (a, b) => (b.createdAt || 0) - (a.createdAt || 0), title: (a, b) => (a.title || '').localeCompare(b.title || '', 'fr') }[S.sort];
    return it.sort(by);
  }
  function opts(vals, cur, lbl) { return `<option value="">${lbl}</option>` + vals.map(([v, l]) => `<option value="${h(v)}" ${cur === v ? 'selected' : ''}>${h(l)}</option>`).join(''); }
  function catHtml() {
    if (!S.loaded) return `<p class="empty">${t('loading')}</p>`;
    const all = mine().filter(i => i.status !== 'tri' && (isMember() || vis(i) === 'public'));
    const progs = [...new Set(all.map(i => i.programme).filter(Boolean))].sort(), fmts = [...new Set(all.flatMap(i => (i.files || []).map(f => f.format)).filter(Boolean))].sort(), years = [...new Set(all.map(i => (i.date || '').slice(0, 4)).filter(Boolean))].sort().reverse();
    const it = filtered();
    const kp = all.length, ktodo = all.filter(i => missing(i).length).length, kexp = all.filter(i => rights(i) === 'orange').length, ktri = mine().filter(i => i.status === 'tri').length;
    const stats = isMember() ? `<div class="kpis"><div><b>${kp}</b><span>${t('kTotal')}</span></div><div><b>${ktodo}</b><span>${t('kTodo')}</span></div><div class="${kexp ? 'warn' : ''}"><b>${kexp}</b><span>${t('kExp')}</span></div>${isHub() ? `<div><b>${ktri}</b><span>${t('kTri')}</span></div>` : ''}${S.usage ? `<div><b>${fB(S.usage.bytes)}</b><span>${t('kStore')} / ${fB(S.usage.maxBytes)}</span></div>` : ''}</div>` : '';
    const tools = `<div class="htools" role="search">
      <input type="search" id="hq" placeholder="${h(t('search'))}" value="${h(S.q)}" aria-label="${h(t('search'))}">
      <select id="hfType" aria-label="${t('fType')}">${opts([['video', t('video')], ['photo', t('photo')], ['audio', t('audio')], ['doc', t('doc')], ['other', t('other')]], S.f.type, t('fType') + ' : ' + t('all'))}</select>
      <select id="hfProg" aria-label="${t('fProg')}">${opts(progs.map(p => [p, p]), S.f.prog, t('fProg') + ' : ' + t('all'))}</select>
      <select id="hfFmt" aria-label="${t('fFmt')}">${opts(fmts.map(p => [p, p]), S.f.fmt, t('fFmt') + ' : ' + t('all'))}</select>
      ${isMember() ? `<select id="hfRights" aria-label="${t('fRights')}">${opts([['green', t('rGreen')], ['orange', t('rOrange')], ['red', t('rRed')], ['none', t('rNone')]], S.f.rights, t('fRights') + ' : ' + t('all'))}</select>
      <select id="hfVis" aria-label="${t('fVis')}">${opts([['public', t('public')], ['internal', t('internal')], ['embargo', t('embargo')]], S.f.vis, t('fVis') + ' : ' + t('all'))}</select>` : ''}
      <select id="hfYear" aria-label="${t('fYear')}">${opts(years.map(y => [y, y]), S.f.year, t('fYear') + ' : ' + t('all'))}</select>
      ${isMember() ? `<label class="ck"><input type="checkbox" id="hTodo" ${S.todo ? 'checked' : ''}>${t('todo')}</label>` : ''}
      <span class="sp"></span>
      <select id="hSort" aria-label="${t('sort')}">${[['date', t('sDate')], ['dateA', t('sDateA')], ['add', t('sAdd')], ['title', t('sTitle')]].map(([v, l]) => `<option value="${v}" ${S.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <div class="lang hmode" role="group" aria-label="Affichage"><button data-hmode="grid" aria-pressed="${S.mode === 'grid'}">${t('grid')}</button><button data-hmode="list" aria-pressed="${S.mode === 'list'}">${t('listV')}</button></div>
    </div>`;
    const body = !all.length ? `<div class="empty">${t('emptyAll')}</div>` : !it.length ? `<div class="empty">${t('empty')}</div>`
      : S.mode === 'list' ? listHtml(it) : `<div class="hgrid">${it.map(cardHtml).join('')}</div>`;
    return stats + tools + `<p class="hint hcount" aria-live="polite">${t('n', it.length)}</p>` + body;
  }
  function thumbHtml(i, big) {
    const f = (i.files || [])[0] || {}; const r = f.w && f.h ? f.w / f.h : 16 / 9;
    const img = i.thumb?.id ? `<img src="/_blob/${h(i.thumb.id)}" alt="" loading="lazy" decoding="async" class="${r < 1 ? 'tall' : ''}">` : `<span class="hic k-${i.kind}" aria-hidden="true">${kindIcon(i.kind)}</span>`;
    return `<div class="th">${img}${f.dur ? `<span class="bdg">${fDur(f.dur)}</span>` : ''}<span class="kd">${t(i.kind || 'other')}${(i.files || []).length > 1 ? ' · ' + (i.files || []).length : ''}</span>${i.demo ? `<span class="demo">${t('demoTag')}</span>` : ''}</div>`;
  }
  function visTag(i) { const v = vis(i); return `<span class="vis v-${v}">${v === 'embargo' ? t('embargoUntil', i.embargoUntil) : t(v)}</span>`; }
  function cardHtml(i) {
    const r = rights(i), m = missing(i).length;
    return `<a class="hcard" href="#hub-i-${h(i.id)}">${thumbHtml(i)}<div class="bd"><b class="tt">${h(i.title || i.files?.[0]?.name || '—')}</b>
      <span class="nm">${h(i.fname || '')}</span>
      <span class="mt">${[i.programme, fdate(i.date)].filter(Boolean).map(h).join(' · ')}</span>
      ${isMember() ? `<span class="tags"><span class="rs r-${r}"><i></i>${t(RL[r])}</span>${visTag(i)}${m ? `<span class="todo">${t('stTodo', m)}</span>` : ''}${i.source?.type === 'ggcut' ? `<span class="cut">${t('cutTag')}</span>` : ''}</span>` : ''}</div></a>`;
  }
  function listHtml(it) {
    return `<div class="htable"><table><thead><tr><th></th><th>${t('title')}</th><th>${t('fType')}</th><th>${t('fProg')}</th><th>Date</th><th>${t('fFmt')}</th>${isMember() ? `<th>${t('fRights')}</th><th>${t('fVis')}</th><th>${t('todo')}</th>` : ''}</tr></thead><tbody>
    ${it.map(i => { const r = rights(i), m = missing(i).length; return `<tr><td class="lt"><a href="#hub-i-${h(i.id)}" tabindex="-1" aria-hidden="true">${thumbHtml(i)}</a></td><td><a href="#hub-i-${h(i.id)}"><b>${h(i.title || '—')}</b></a><br><span class="nm">${h(i.fname || '')}</span></td><td>${t(i.kind || 'other')}</td><td>${h(i.programme || '—')}</td><td>${fdate(i.date) || '—'}</td><td>${h([...new Set((i.files || []).map(f => f.format))].join(', '))}</td>${isMember() ? `<td><span class="rs r-${r}"><i></i>${t(RL[r])}</span></td><td>${visTag(i)}</td><td>${m ? m : '✓'}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>`;
  }
  function bindCat() {
    const re = () => { const y = scrollY; const c = $('#hq', root); const pos = c ? c.selectionStart : 0; const had = document.activeElement?.id; draw(); scrollTo(0, y); if (had) { const el = $('#' + had, root); el?.focus(); if (had === 'hq' && el) el.setSelectionRange(pos, pos); } };
    let qT; $('#hq', root)?.addEventListener('input', e => { S.q = e.target.value; clearTimeout(qT); qT = setTimeout(re, 180); });
    [['hfType', 'type'], ['hfProg', 'prog'], ['hfFmt', 'fmt'], ['hfRights', 'rights'], ['hfVis', 'vis'], ['hfYear', 'year']].forEach(([id, k]) => $('#' + id, root)?.addEventListener('change', e => { S.f[k] = e.target.value; re(); }));
    $('#hTodo', root)?.addEventListener('change', e => { S.todo = e.target.checked; re(); });
    $('#hSort', root)?.addEventListener('change', e => { S.sort = e.target.value; re(); });
    $$('[data-hmode]', root).forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.hmode; re(); }));
  }

  /* ------------------------------------------------------------ import automatique des VDEF de GG CUT */
  async function autoImportCut() {
    if (!G() || !S.loaded) return;
    const vids = G().videos().filter(v => v.final && G().status(v) === 'approved');
    for (const v of vids) {
      const id = 'cut-' + v.id; if (S.items.some(i => i.id === id) || S.autoCut.has(id)) continue;
      const p = G().projects().find(x => x.id === v.projectId); if (!p || p.conf) continue;
      S.autoCut.add(id);
      try {
        const vers = await G().versionsOf(v.id); const ver = vers.find(x => x.n === v.final.vn); if (!ver || ver.enc || ver.purged || !(ver.chunks || []).length) continue;
        const appr = Object.entries(v.decisions || {}).filter(([, d]) => d.s === 'approved' && d.vn === v.final.vn).map(([k]) => (v.reviewers || []).find(r => r.k === k)?.name).filter(Boolean);
        const d = { brand: p.brand || 'vit', kind: 'video', title: v.title || '', date: ymd(v.final.at), status: 'ok', visibility: 'internal', createdAt: Date.now(), createdBy: S.me.id, sponsors: p.partner || '',
          source: { type: 'ggcut', videoId: v.id, projectId: p.id, vn: v.final.vn, validatedAt: v.final.at, validators: appr, notion: v.notion?.cardUrl || p.notion?.url || '' },
          thumb: ver.poster ? { id: ver.poster } : null, rights: {}, publications: [],
          files: [{ name: ver.name || (v.title || 'video') + '.mp4', mime: ver.type || 'video/mp4', size: ver.size || 0, w: ver.w || 0, h: ver.h || 0, dur: ver.duration || 0, format: fcode(v.variant) || fmtOf(ver.w, ver.h, 'video'), fromCut: true, chunks: ver.chunks.map(id => ({ id: typeof id === 'string' ? id : id.id, size: 0 })) }] };
        Object.assign(d, withNames(d));
        await S.db.doc('hub/' + id).set(d);
      } catch (e) { console.warn('GG HUB · import VDEF', e); }
    }
  }

  /* ------------------------------------------------------------ envoi de fichiers */
  function xhrUpload(blob, type, onp) {
    return new Promise((res, rej) => {
      const x = new XMLHttpRequest(); x.open('POST', '/api/assets'); x.setRequestHeader('content-type', type || 'application/octet-stream'); x.setRequestHeader('x-gg', '1');
      x.upload.onprogress = e => e.lengthComputable && onp && onp(e.loaded / e.total);
      x.onload = () => { let d = {}; try { d = JSON.parse(x.responseText); } catch {} if (x.status === 401) { location.href = '/login'; return; } x.status < 300 ? res(d) : rej(Object.assign(new Error(d.error?.message || 'HTTP ' + x.status), { code: d.error?.code })); };
      x.onerror = () => rej(new Error('Réseau'));
      x.send(blob);
    });
  }
  async function upChunks(file, type, onp) {
    const out = []; const n = Math.max(1, Math.ceil(file.size / CH));
    for (let i = 0; i < n; i++) {
      const b = file.slice(i * CH, Math.min(file.size, (i + 1) * CH), type);
      let r, tries = 0;
      for (;;) { try { r = await xhrUpload(b, type, p => onp && onp((i + p) / n)); break; } catch (e) { if (++tries > 2 || e.code === 'quota') throw e; await new Promise(z => setTimeout(z, 1500 * tries)); } }
      out.push({ id: r.id, size: b.size });
    }
    return out;
  }
  async function fingerprint(file) {
    const M = 1048576; const a = await file.slice(0, M).arrayBuffer(); const b = file.size > 2 * M ? await file.slice(file.size - M).arrayBuffer() : new ArrayBuffer(0);
    const all = new Uint8Array(a.byteLength + b.byteLength + 8); all.set(new Uint8Array(a), 0); all.set(new Uint8Array(b), a.byteLength); new DataView(all.buffer).setFloat64(a.byteLength + b.byteLength, file.size);
    const d = await crypto.subtle.digest('SHA-256', all); return [...new Uint8Array(d)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const toBlob = (c, q) => new Promise(r => c.toBlob(r, 'image/jpeg', q));
  function scaled(src, w, h, max) { const k = Math.min(1, max / Math.max(w, h)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; }
  async function probe(file) {
    const mime = file.type || ({ mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', wav: 'audio/wav', pdf: 'application/pdf' }[(file.name.split('.').pop() || '').toLowerCase()] || 'application/octet-stream');
    const kind = kindOf(mime, file.name); const m = { mime, kind, w: 0, h: 0, dur: 0, thumb: null, web: null };
    try {
      if (kind === 'photo') {
        const bmp = await createImageBitmap(file); m.w = bmp.width; m.h = bmp.height;
        m.thumb = await toBlob(scaled(bmp, m.w, m.h, 560), 0.8);
        if (Math.max(m.w, m.h) > 2048 || file.size > 3e6 || !/jpe?g/.test(mime)) m.web = await toBlob(scaled(bmp, m.w, m.h, 2048), 0.86);
        bmp.close && bmp.close();
      } else if (kind === 'video' || kind === 'audio') {
        const el = document.createElement(kind === 'video' ? 'video' : 'audio'); el.muted = true; el.preload = 'metadata'; el.playsInline = true; const url = URL.createObjectURL(file); el.src = url;
        await new Promise((res, rej) => { el.onloadedmetadata = res; el.onerror = rej; setTimeout(rej, 10000); });
        m.dur = isFinite(el.duration) ? el.duration : 0;
        if (kind === 'video') {
          m.w = el.videoWidth; m.h = el.videoHeight;
          el.currentTime = Math.min(1.5, (m.dur || 2) * 0.3);
          await new Promise(res => { el.onseeked = res; setTimeout(res, 6000); });
          if (m.w) m.thumb = await toBlob(scaled(el, m.w, m.h, 560), 0.8);
        }
        URL.revokeObjectURL(url);
      }
    } catch (e) { /* format non lisible par le navigateur : pas de vignette */ }
    return m;
  }
  function cleanTitle(n) { return n.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120); }
  let upRunning = false;
  function addFiles(files, opt = {}) {
    if (!files.length) return;
    for (const f of files) S.uploads.push({ file: f, name: f.name, size: f.size, st: 'wait', p: 0, opt });
    drawUploads(); runUploads();
    if (!opt.itemId && S.view !== 'tri' && !opt.silent) location.hash = 'hub-tri';
  }
  async function runUploads() {
    if (upRunning) return; upRunning = true;
    try {
      for (;;) {
        const u = S.uploads.find(x => x.st === 'wait'); if (!u) break;
        try { await uploadOne(u); } catch (e) { u.st = 'err'; u.msg = e.message; }
        drawUploads();
      }
    } finally { upRunning = false; try { S.usage = (await S.assets.list()).usage; } catch {} }
  }
  async function uploadOne(u) {
    const file = u.file; u.st = 'read'; drawUploads();
    const fp = await fingerprint(file);
    const dup = S.items.find(i => (i.files || []).some(f => f.fp === fp));
    if (dup && !u.opt.itemId) { u.st = 'dup'; u.dup = dup.title || dup.id; u.dupId = dup.id; return; }
    const m = await probe(file);
    u.st = 'send'; drawUploads();
    const chunks = await upChunks(file, m.mime, p => { u.p = Math.round(p * 100); drawUploadsSoon(); });
    let thumb = null, web = null;
    if (m.thumb) { try { const r = await xhrUpload(m.thumb, 'image/jpeg'); thumb = { id: r.id, size: m.thumb.size }; } catch {} }
    if (m.web) { try { const r = await xhrUpload(m.web, 'image/jpeg'); web = { id: r.id, size: m.web.size, mime: 'image/jpeg' }; } catch {} }
    const fileRec = { name: file.name.slice(0, 160), mime: m.mime, size: file.size, w: m.w, h: m.h, dur: m.dur, format: fmtOf(m.w, m.h, m.kind), fp, chunks, web, thumb };
    if (u.opt.itemId) {
      const it = S.items.find(i => i.id === u.opt.itemId); if (!it) throw new Error('fiche introuvable');
      const d = { ...it, files: [...(it.files || []), fileRec] }; const nm = withNames(d);
      await S.db.doc('hub/' + it.id).update({ files: nm.files, fname: nm.fname, ...(it.thumb ? {} : { thumb }) , updatedAt: Date.now() });
    } else {
      const meta = u.opt.meta || {};
      const d = { brand: space(), kind: m.kind, title: cleanTitle(file.name), sujet: '', date: ymd(file.lastModified), status: 'tri', visibility: 'internal', createdAt: Date.now(), createdBy: S.me.id, demandeur: S.me.email || '',
        source: { type: 'upload', name: file.name, path: file.hubPath || (file.webkitRelativePath || '').split('/').slice(0, -1).join('/') }, thumb, rights: {}, publications: [], files: [fileRec], ...meta };
      Object.assign(d, withNames(d));
      await S.db.doc('hub/' + (u.opt.id || newId())).set(d);
    }
    u.st = 'ok'; u.p = 100;
  }
  let upT = null; function drawUploadsSoon() { if (!upT) upT = setTimeout(() => { upT = null; drawUploads(); }, 250); }
  function uploadsHtml() { return `<aside class="hups" id="hups" ${S.uploads.length && !S.upHidden ? '' : 'hidden'} aria-live="polite"></aside>`; }
  function drawUploads() {
    let el = $('#hups'); if (!el && root && root.isConnected) { root.insertAdjacentHTML('beforeend', uploadsHtml()); el = $('#hups'); } if (!el) return;
    const act = S.uploads.filter(u => ['wait', 'read', 'send'].includes(u.st)).length; S.upHidden = S.upHidden && !act;
    el.hidden = !S.uploads.length || S.upHidden;
    const done = S.uploads.filter(u => u.st === 'ok').length;
    el.innerHTML = `<div class="hupsH"><b>${t('up')} · ${done}/${S.uploads.length}</b>${act ? '' : `<button class="linkb" id="hupsX">${t('upClose')}</button>`}</div><ul>${S.uploads.slice(-60).reverse().map(u => `<li class="u-${u.st}"><span class="nmu">${h(u.name)}</span><span class="su">${u.st === 'wait' ? '…' : u.st === 'read' ? t('upRead') : u.st === 'send' ? t('upSend', u.p) : u.st === 'ok' ? '✓ ' + t('upDone') : u.st === 'dup' ? h(t('upDup', u.dup)) : '✕ ' + h(u.msg || t('upErr'))}</span>${u.st === 'send' ? `<i class="bar" style="--p:${u.p}%"></i>` : ''}</li>`).join('')}</ul>`;
    $('#hupsX')?.addEventListener('click', () => { S.uploads = []; S.upHidden = true; el.hidden = true; });
  }
  function bindUploads() { drawUploads(); }

  /* ------------------------------------------------------------ tri */
  function triItems() { let it = mine().filter(i => i.status === 'tri'); if (S.folder) it = it.filter(i => (i.source?.path || '') === S.folder); return it.sort((a, b) => (a.source?.path || '').localeCompare(b.source?.path || '') || (a.title || '').localeCompare(b.title || '')); }
  function triHtml() {
    if (!isHub()) return `<div class="empty">${t('cfgRO')}</div>`;
    const all = mine().filter(i => i.status === 'tri'); const folders = [...new Set(all.map(i => i.source?.path || ''))].filter(Boolean).sort();
    const it = triItems(); S.sel = new Set([...S.sel].filter(id => it.some(i => i.id === id)));
    const c = cfg();
    return `<p class="sub">${t('triIntro')}</p>
    <div class="tri"><div>
      <div class="htools"><label class="ck"><input type="checkbox" id="tAll" ${it.length && S.sel.size === it.length ? 'checked' : ''}>${t('selAll')}</label><span class="hint" id="tN">${t('selN', S.sel.size)}</span><span class="sp"></span>
      ${folders.length ? `<select id="tFolder" aria-label="${t('folder')}"><option value="">${t('allFolders')}</option>${folders.map(f => `<option ${S.folder === f ? 'selected' : ''}>${h(f)}</option>`).join('')}</select>` : ''}</div>
      ${it.length ? `<div class="hgrid tgrid">${it.map(i => `<label class="hcard tcard ${S.sel.has(i.id) ? 'on' : ''}"><input type="checkbox" data-sel="${h(i.id)}" ${S.sel.has(i.id) ? 'checked' : ''}>${thumbHtml(i)}<div class="bd"><b class="tt">${h(i.title)}</b><span class="nm">${h(i.fname)}</span><span class="mt">${h([t(i.kind), (i.files || [])[0]?.format, fB((i.files || [])[0]?.size), i.source?.path].filter(Boolean).join(' · '))}</span></div><a class="open" href="#hub-i-${h(i.id)}" aria-label="${h(i.title)}">↗</a></label>`).join('')}</div>` : `<div class="empty">${t('triEmpty')}</div>`}
    </div>
    <form class="tpanel" id="tForm"><h2>${t('apply')}</h2><p class="hint">${t('keepEmpty')}</p>
      <label>${t('date')}<input type="date" name="date"></label>
      <label>${t('prog')}<input name="programme" list="hProgs" placeholder="${h(t('progPh'))}"></label>
      <label>${t('sujet')}<input name="sujet" placeholder="${h(t('sujetPh'))}"></label>
      <label>${t('sponsors')}<input name="sponsors" placeholder="${h(t('sponsorsPh'))}"></label>
      <label>${t('place')}<input name="place"></label>
      <label>${t('dept')}<select name="dept"><option value=""></option>${(c.departments || []).map(d => `<option>${h(d.name)}</option>`).join('')}</select></label>
      <label>${t('prod')}<select name="prodType"><option value=""></option><option value="interne">${t('prodIn')}</option><option value="externe">${t('prodOut')}</option></select></label>
      <label>${t('vis')}<select name="visibility"><option value=""></option><option value="internal">${t('internal')}</option><option value="public">${t('public')}</option></select></label>
      <div class="row"><button class="btn" name="a" value="apply" ${S.sel.size ? '' : 'disabled'}>${t('applyBtn')}</button><button class="btn acc" name="a" value="move" ${S.sel.size ? '' : 'disabled'}>${t('toCat')}</button></div>
      <button class="linkb danger" type="button" id="tDel" ${S.sel.size ? '' : 'disabled'}>${t('del')}</button>
      <datalist id="hProgs">${(c.programmes || []).map(p => `<option>${h(p)}</option>`).join('')}</datalist>
    </form></div>`;
  }
  function bindTri() {
    const upd = () => { $('#tN', root).textContent = t('selN', S.sel.size); $$('#tForm button', root).forEach(b => b.disabled = !S.sel.size); $('#tAll', root).checked = S.sel.size && S.sel.size === triItems().length; };
    $$('[data-sel]', root).forEach(c => c.addEventListener('change', () => { c.checked ? S.sel.add(c.dataset.sel) : S.sel.delete(c.dataset.sel); c.closest('.tcard').classList.toggle('on', c.checked); upd(); }));
    $('#tAll', root)?.addEventListener('change', e => { const it = triItems(); S.sel = e.target.checked ? new Set(it.map(i => i.id)) : new Set(); $$('[data-sel]', root).forEach(c => { c.checked = S.sel.has(c.dataset.sel); c.closest('.tcard').classList.toggle('on', c.checked); }); upd(); });
    $('#tFolder', root)?.addEventListener('change', e => { S.folder = e.target.value; S.sel.clear(); draw(); });
    $('#tForm', root)?.addEventListener('submit', async e => {
      e.preventDefault(); const fd = new FormData(e.target); const a = e.submitter?.value;
      const patch = {}; for (const k of ['date', 'programme', 'sujet', 'sponsors', 'place', 'dept', 'visibility']) { const v = String(fd.get(k) || '').trim(); if (v) patch[k] = k === 'programme' ? code(v) : v; }
      const pt = fd.get('prodType'); if (pt) patch.prod = { type: pt };
      const ids = [...S.sel]; let n = 0;
      for (const id of ids) { const it = S.items.find(i => i.id === id); if (!it) continue; const d = { ...it, ...patch, ...(a === 'move' ? { status: 'ok' } : {}) }; const nm = withNames(d); await S.db.doc('hub/' + id).update({ ...patch, ...(a === 'move' ? { status: 'ok' } : {}), files: nm.files, fname: nm.fname, updatedAt: Date.now() }); n++; }
      G().toast(a === 'move' ? t('moved', n) : t('applied', n)); if (a === 'move') S.sel.clear();
    });
    $('#tDel', root)?.addEventListener('click', () => confirmBox(t('confirmDel', S.sel.size), async () => { const ids = [...S.sel]; for (const id of ids) await deleteItem(id); S.sel.clear(); G().toast(t('deleted', ids.length)); }));
  }
  async function deleteItem(id) {
    const it = S.items.find(i => i.id === id); if (!it) return;
    const blobs = []; (it.files || []).forEach(f => { if (!f.fromCut) { (f.chunks || []).forEach(c => blobs.push(c.id)); if (f.web) blobs.push(f.web.id); if (f.thumb) blobs.push(f.thumb.id); } });
    if (it.thumb && it.source?.type !== 'ggcut') blobs.push(it.thumb.id);
    await S.db.doc('hub/' + id).delete();
    for (const b of [...new Set(blobs)]) { try { await S.assets.delete(b); } catch {} }
  }

  /* ------------------------------------------------------------ fiche d'un fichier */
  function drawItem() {
    const it = S.items.find(i => i.id === S.id);
    if (!it) { root.innerHTML = `<a class="linkb" href="#hub">${t('back')}</a><div class="empty" style="margin-top:16px">${S.loaded ? t('empty') : t('loading')}</div>`; return; }
    if (!isMember() && vis(it) !== 'public') { root.innerHTML = `<a class="linkb" href="#hub">${t('back')}</a><div class="empty">${t('empty')}</div>`; return; }
    if (S.fileIdx >= (it.files || []).length) S.fileIdx = 0;
    const ed = isHub(); const f = (it.files || [])[S.fileIdx] || {}; const r = rights(it); const m = missing(it);
    const src = `/_hubfile/${it.id}/${S.fileIdx}`;
    const viewer = it.kind === 'video' ? `<video controls playsinline preload="metadata" src="${src}" ${it.thumb?.id ? `poster="/_blob/${h(it.thumb.id)}"` : ''}></video>`
      : it.kind === 'photo' ? `<img src="${src}${f.web ? '?def=web' : ''}" alt="${h(it.title)}">`
      : it.kind === 'audio' ? `<div class="aud"><span class="hic k-audio" aria-hidden="true">♪</span><audio controls preload="metadata" src="${src}"></audio></div>`
      : f.mime === 'application/pdf' ? `<iframe src="${src}" title="${h(it.title)}"></iframe>` : `<div class="aud"><span class="hic" aria-hidden="true">◇</span></div>`;
    const tabs = [['fiche', t('tabFiche')], ['rights', t('tabRights')], ...(isMember() ? [['pubs', t('tabPubs')], ['log', t('tabLog')]] : [])];
    root.innerHTML = `<div class="ihead"><a class="linkb" href="${it.status === 'tri' ? '#hub-tri' : '#hub'}">${it.status === 'tri' ? '← ' + t('tabTri') : t('back')}</a><span class="sp"></span>${isMember() ? `<span class="rs r-${r}"><i></i>${t(RL[r])}</span>${visTag(it)}` : ''}${it.status === 'tri' ? `<span class="todo">${t('triTag')}</span>` : ''}${it.demo ? `<span class="demo">${t('demoTag')}</span>` : ''}</div>
    <div class="item">
      <div class="ileft"><div class="viewer k-${it.kind}">${viewer}</div>
        <h2 class="sec">${t('files')}</h2>
        <ul class="flist">${(it.files || []).map((x, n) => `<li class="${n === S.fileIdx ? 'on' : ''}"><button class="fsel" data-f="${n}" aria-pressed="${n === S.fileIdx}"><b>${h(x.format || '—')}</b><span>${h([x.w && x.h ? x.w + '×' + x.h : '', x.dur ? fDur(x.dur) : '', fB(x.size)].filter(Boolean).join(' · '))}</span><span class="nm">${h(x.fname || x.name)}</span></button>
          <span class="fact">${isMember() ? `<button class="btn sm" data-dl="${n}">${t('dl')}</button>` : ''}${ed ? `<button class="btn sm ghost" data-link="${n}">${t('link')}</button>` : ''}</span></li>`).join('')}</ul>
        ${!isMember() ? `<p class="hint">${t('dlNoGuest')}</p>` : ''}
        ${ed ? `<label class="linkb addv"><input type="file" id="addVar" hidden>+ ${t('addVar')}</label>` : ''}
      </div>
      <div class="iright">
        <h1 class="ititle">${h(it.title || '—')}</h1>
        <div class="fname"><code id="fnm">${h(f.fname || it.fname || '')}</code><button class="linkb" id="cpy">${t('copy')}</button></div>
        ${isMember() ? `<p class="hint">${m.length ? t('stTodo', m.length) : '✓ ' + t('stDone')}<span class="svd" id="svd" aria-live="polite"></span></p><div class="prog" aria-hidden="true"><i style="width:${Math.round(100 * (10 - Math.min(10, m.length)) / 10)}%"></i></div>` : ''}
        ${ed && it.status === 'tri' ? `<button class="btn acc" id="toCat">${t('toCat')}</button>` : ''}
        <nav class="htabs itabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${l}</button>`).join('')}</nav>
        <div class="ipane">${S.tab === 'rights' ? rightsHtml(it, ed) : S.tab === 'pubs' ? pubsHtml(it, ed) : S.tab === 'log' ? `<div id="logBox"><p class="hint">${t('loading')}</p></div>` : ficheHtml(it, ed, m)}</div>
        ${ed ? `<button class="linkb danger" id="delIt">${t('delItem')}</button>` : ''}
      </div></div>`;
    bindItem(it, ed);
  }
  const dis = ed => ed ? '' : 'disabled';
  const miss = (m, k) => m.includes(k) ? ' class="miss"' : '';
  function ficheHtml(it, ed, m) {
    const c = cfg(); const s = it.source || {};
    return `${ed ? '' : `<p class="hint">${t('readOnly')}</p>`}<form class="iform" id="fForm">
      <label${miss(m, 'title')}>${t('title')}<input name="title" value="${h(it.title)}" ${dis(ed)} maxlength="160"></label>
      <div class="two"><label${miss(m, 'date')}>${t('date')}<input type="date" name="date" value="${h(it.date)}" ${dis(ed)}></label>
      <label${miss(m, 'prog')}>${t('prog')}<input name="programme" list="hProgs2" value="${h(it.programme)}" placeholder="${h(t('progPh'))}" ${dis(ed)}></label></div>
      <label${miss(m, 'sujet')}>${t('sujet')}<input name="sujet" value="${h(it.sujet)}" placeholder="${h(t('sujetPh'))}" ${dis(ed)}></label>
      <label>${t('players')}<input name="players" value="${h((it.players || []).join(', '))}" placeholder="${h(t('playersPh'))}" ${dis(ed)}></label>
      <label${miss(m, 'sponsors')}>${t('sponsors')}<input name="sponsors" value="${h(it.sponsors)}" placeholder="${h(t('sponsorsPh'))}" ${dis(ed)}></label>
      <label${miss(m, 'place')}>${t('place')}<input name="place" value="${h(it.place)}" ${dis(ed)}></label>
      <fieldset${miss(m, 'prod')}><legend>${t('prod')}</legend><div class="row"><label class="ck"><input type="radio" name="prodType" value="interne" ${it.prod?.type === 'interne' ? 'checked' : ''} ${dis(ed)}>${t('prodIn')}</label><label class="ck"><input type="radio" name="prodType" value="externe" ${it.prod?.type === 'externe' ? 'checked' : ''} ${dis(ed)}>${t('prodOut')}</label></div>
        <label>${t('prodWho')}<input name="prodWho" value="${h(it.prod?.who)}" ${dis(ed)}></label></fieldset>
      ${it.kind === 'video' || it.kind === 'audio' ? `<label${miss(m, 'music')}>${t('music')}<input name="music" value="${h(it.music)}" placeholder="${h(t('musicPh'))}" ${dis(ed)}></label>` : ''}
      <fieldset${miss(m, 'ia')}><legend>${t('ia')}</legend><div class="row"><label class="ck"><input type="radio" name="iaUsed" value="0" ${it.ia?.used === false ? 'checked' : ''} ${dis(ed)}>${t('iaNo')}</label><label class="ck"><input type="radio" name="iaUsed" value="1" ${it.ia?.used === true ? 'checked' : ''} ${dis(ed)}>${t('iaYes')}</label></div>
        <label>${t('iaTool')}<input name="iaTool" value="${h(it.ia?.tool)}" ${dis(ed)}></label></fieldset>
      <label>${t('talents')}<input name="talents" value="${h(it.talents)}" ${dis(ed)}></label>
      <label>${t('descr')}<textarea name="descr" rows="3" ${dis(ed)}>${h(it.descr)}</textarea></label>
      <div class="two"><label>${t('dept')}<select name="dept" ${dis(ed)}><option value=""></option>${(c.departments || []).map(d => `<option ${it.dept === d.name ? 'selected' : ''}>${h(d.name)}</option>`).join('')}</select></label>
      ${isMember() ? `<label>${t('demand')}<input type="email" name="demandeur" value="${h(it.demandeur)}" ${dis(ed)}></label>` : ''}</div>
      <datalist id="hProgs2">${(c.programmes || []).map(p => `<option>${h(p)}</option>`).join('')}</datalist>
    </form>
    <h2 class="sec">${t('tech')}</h2><dl class="kv">
      <dt>${t('fType')}</dt><dd>${t(it.kind || 'other')}</dd>
      <dt>${t('src')}</dt><dd>${s.type === 'ggcut' ? h(t('srcCut', s.vn, ymd(s.validatedAt))) : it.demo ? t('srcDemo') : h(t('srcUp', s.name || '—'))}${s.path ? ' · ' + h(s.path) : ''}</dd>
      ${s.validators?.length ? `<dt>${t('validators')}</dt><dd>${h(s.validators.join(', '))}</dd>` : ''}
      ${s.notion ? `<dt>${t('notion')}</dt><dd><a href="${h(s.notion)}" target="_blank" rel="noopener">Notion ↗</a></dd>` : ''}
      ${s.type === 'ggcut' ? `<dt>GG CUT</dt><dd><a href="#v-${h(s.videoId)}">${lang() === 'en' ? 'Open the approval' : 'Ouvrir la validation'} ↗</a></dd>` : ''}
    </dl>`;
  }
  function rightsHtml(it, ed) {
    const r = it.rights || {}; const sup = r.supports || []; const v = it.visibility || 'internal';
    const box = (k, l) => `<label class="ck"><input type="checkbox" name="sup" value="${k}" ${sup.includes(k) ? 'checked' : ''} ${dis(ed)}>${l}</label>`;
    return `<form class="iform" id="rForm">
      ${isMember() ? `<fieldset><legend>${t('vis')}</legend><p class="hint">${t('visHint')}${ed ? '' : ' ' + t('visAdminOnly')}</p>
      <div class="row"><label class="ck"><input type="radio" name="visibility" value="internal" ${v === 'internal' ? 'checked' : ''} ${dis(ed)}>${t('internal')}</label><label class="ck"><input type="radio" name="visibility" value="public" ${v === 'public' ? 'checked' : ''} ${dis(ed)}>${t('public')}</label><label class="ck"><input type="radio" name="visibility" value="embargo" ${v === 'embargo' ? 'checked' : ''} ${dis(ed)}>${t('embargo')}</label></div>
      <div class="two" ${v === 'embargo' ? '' : 'hidden'} id="embBox"><label>${t('until')}<input type="date" name="embargoUntil" value="${h(it.embargoUntil)}" ${dis(ed)}></label><label>${t('after')}<select name="afterEmbargo" ${dis(ed)}><option value="public" ${it.afterEmbargo !== 'internal' ? 'selected' : ''}>${t('public')}</option><option value="internal" ${it.afterEmbargo === 'internal' ? 'selected' : ''}>${t('internal')}</option></select></label></div></fieldset>` : ''}
      <label>${t('terr')}<input name="territories" value="${h((r.territories || []).join(', '))}" placeholder="${h(t('terrPh'))}" ${dis(ed)}></label>
      <div class="two"><label>${t('start')}<input type="date" name="start" value="${h(r.start)}" ${dis(ed)}></label><label>${t('end')}<input type="date" name="end" value="${h(r.end)}" ${dis(ed)}></label></div>
      <fieldset><legend>${t('supports')}</legend><div class="row">${box('Digital', t('sDig'))}${box('TV', t('sTv'))}${box('Affichage', t('sAff'))}${box('Autre', t('sOther'))}</div></fieldset>
      <label>${t('rSpon')}<input name="rsponsors" value="${h(r.sponsors)}" ${dis(ed)}></label>
      <label>${t('rMusic')}<input name="rmusic" value="${h(r.music)}" ${dis(ed)}></label>
      <label>${t('rNotes')}<textarea name="notes" rows="3" ${dis(ed)}>${h(r.notes)}</textarea></label>
    </form>`;
  }
  function pubsHtml(it, ed) {
    const ps = it.publications || []; const c = cfg();
    const sel = (name, val, arr) => `<select name="${name}" ${dis(ed)}>${arr.map(([v, l]) => `<option value="${h(v)}" ${val === v ? 'selected' : ''}>${h(l)}</option>`).join('')}</select>`;
    return `<div id="pBox">${ps.length ? `<div class="htable"><table class="ptab"><thead><tr><th>${t('plat')}</th><th>${t('fmt')}</th><th>${t('when')}</th><th>${t('st')}</th><th>${t('who')}</th><th>${t('url')}</th>${ed ? '<th></th>' : ''}</tr></thead><tbody>
      ${ps.map((p, n) => `<tr data-p="${n}"><td>${sel('platform', p.platform, (c.platforms || []).map(x => [x, x]))}</td><td>${sel('format', p.format, [...new Set((it.files || []).map(f => f.format))].map(x => [x, x]))}</td><td><input type="date" name="date" value="${h(p.date)}" ${dis(ed)}></td><td>${sel('status', p.status || 'todo', [['todo', t('pTodo')], ['done', t('pDone')], ['cancel', t('pCancel')]])}</td><td><input name="who" value="${h(p.who)}" ${dis(ed)}></td><td>${p.url && !ed ? `<a href="${h(p.url)}" target="_blank" rel="noopener">↗</a>` : `<input name="url" type="url" value="${h(p.url)}" ${dis(ed)}>`}</td>${ed ? `<td><button class="linkb danger" data-pdel="${n}" aria-label="${t('del')}">✕</button></td>` : ''}</tr>`).join('')}</tbody></table></div>` : `<p class="hint">${t('noPubs')}</p>`}
      ${ed ? `<button class="btn" id="pAdd">+ ${t('addPub')}</button>` : ''}</div>`;
  }
  function bindItem(it, ed) {
    $$('.fsel', root).forEach(b => b.addEventListener('click', () => { S.fileIdx = +b.dataset.f; draw(); }));
    $$('[data-tab]', root).forEach(b => b.addEventListener('click', () => { S.tab = b.dataset.tab; draw(); }));
    $('#cpy', root)?.addEventListener('click', e => { navigator.clipboard?.writeText($('#fnm', root).textContent); e.target.textContent = t('copied'); });
    $$('[data-dl]', root).forEach(b => b.addEventListener('click', () => dlModal(it, +b.dataset.dl)));
    $$('[data-link]', root).forEach(b => b.addEventListener('click', () => linkModal(it, +b.dataset.link)));
    $('#addVar', root)?.addEventListener('change', e => { addFiles([...e.target.files], { itemId: it.id }); e.target.value = ''; });
    $('#toCat', root)?.addEventListener('click', async () => { await S.db.doc('hub/' + it.id).update({ status: 'ok' }); G().toast(t('moved', 1)); });
    $('#delIt', root)?.addEventListener('click', () => confirmBox(t('confirmItem'), async () => { await deleteItem(it.id); location.hash = 'hub'; }));
    if (S.tab === 'log') loadLog(it);
    if (!ed) return;
    const save = patchFn => { const svd = $('#svd', root); if (svd) svd.textContent = ' · ' + t('saving'); clearTimeout(S.saveT); S.saveT = setTimeout(async () => { const cur = S.items.find(i => i.id === it.id) || it; const patch = patchFn(cur); const d = { ...cur, ...patch }; const nm = withNames(d); try { await S.db.doc('hub/' + it.id).update({ ...patch, files: nm.files, fname: nm.fname, updatedAt: Date.now() }); const s2 = $('#svd', root); if (s2) s2.textContent = ' · ✓ ' + t('saved'); const fn = $('#fnm', root); if (fn) fn.textContent = nm.files[S.fileIdx]?.fname || nm.fname; } catch (e) { G().toast(e.message); } }, 500); };
    const ff = $('#fForm', root);
    if (ff) ff.addEventListener('input', () => save(() => { const fd = new FormData(ff); const iu = fd.get('iaUsed'); return { title: String(fd.get('title') || '').trim(), date: fd.get('date') || '', programme: code(fd.get('programme')), sujet: String(fd.get('sujet') || '').trim(), players: list(fd.get('players')), sponsors: String(fd.get('sponsors') || '').trim(), place: String(fd.get('place') || '').trim(), prod: { type: fd.get('prodType') || '', who: String(fd.get('prodWho') || '').trim() }, ...(fd.has('music') ? { music: String(fd.get('music') || '').trim() } : {}), ia: { used: iu === '1' ? true : iu === '0' ? false : null, tool: String(fd.get('iaTool') || '').trim() }, talents: String(fd.get('talents') || '').trim(), descr: String(fd.get('descr') || '').trim(), dept: fd.get('dept') || '', ...(fd.has('demandeur') ? { demandeur: String(fd.get('demandeur') || '').trim() } : {}) }; }));
    const rf = $('#rForm', root);
    if (rf) rf.addEventListener('input', () => { const fd = new FormData(rf); const eb = $('#embBox', root); if (eb) eb.hidden = fd.get('visibility') !== 'embargo'; save(() => ({ visibility: fd.get('visibility') || 'internal', embargoUntil: fd.get('embargoUntil') || '', afterEmbargo: fd.get('afterEmbargo') || 'public', rights: { territories: list(fd.get('territories')), start: fd.get('start') || '', end: fd.get('end') || '', supports: fd.getAll('sup'), sponsors: String(fd.get('rsponsors') || '').trim(), music: String(fd.get('rmusic') || '').trim(), notes: String(fd.get('notes') || '').trim() } })); });
    const pb = $('#pBox', root);
    if (pb) {
      const readP = () => $$('tr[data-p]', pb).map(tr => { const g = n => $(`[name="${n}"]`, tr)?.value || ''; const old = (it.publications || [])[+tr.dataset.p] || {}; const st = g('status'); return { platform: g('platform'), format: g('format'), date: g('date'), status: st, who: g('who'), url: g('url') || old.url || '', publishedAt: st === 'done' ? (old.publishedAt || Date.now()) : null }; });
      pb.addEventListener('input', () => save(() => ({ publications: readP() })));
      pb.addEventListener('change', () => save(() => ({ publications: readP() })));
      $('#pAdd', pb)?.addEventListener('click', async () => { const ps = readP(); ps.push({ platform: (cfg().platforms || [])[0] || '', format: it.files?.[0]?.format || '', date: today(), status: 'todo', who: S.me.name || '', url: '' }); await S.db.doc('hub/' + it.id).update({ publications: ps }); });
      $$('[data-pdel]', pb).forEach(b => b.addEventListener('click', async () => { const ps = readP(); ps.splice(+b.dataset.pdel, 1); await S.db.doc('hub/' + it.id).update({ publications: ps }); }));
    }
  }
  async function loadLog(it) {
    try {
      const s = await S.db.collection('hubLog').where('itemId', '==', it.id).get(); const rows = s.docs.map(d => d.data()).sort((a, b) => b.at - a.at);
      const box = $('#logBox', root); if (!box) return;
      box.innerHTML = rows.length ? `<ul class="log">${rows.map(r => `<li><b>${new Date(r.at).toLocaleString(lang() === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</b> · ${h(r.via)} · ${h(r.by || '')}${r.to ? ' → ' + h(r.to) : ''} · ${h((it.files || [])[r.n]?.format || '')} ${r.def === 'web' ? 'Web' : 'Original'}</li>`).join('')}</ul>` : `<p class="hint">${t('logEmpty')}</p>`;
    } catch (e) { const box = $('#logBox', root); if (box) box.innerHTML = `<p class="hint">${h(e.message)}</p>`; }
  }

  /* ------------------------------------------------------------ modales */
  function modal(html, onOpen) {
    const m = document.createElement('div'); m.className = 'modal dlg hubm'; m.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="hmT">${html}</div>`;
    document.body.append(m); const prev = document.activeElement;
    const close = () => { m.remove(); prev?.focus?.(); };
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-x]')) close(); });
    m.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    setTimeout(() => (m.querySelector('[autofocus]') || m.querySelector('input,select,button'))?.focus(), 30);
    onOpen && onOpen(m, close); return close;
  }
  function confirmBox(msg, fn) { modal(`<h2 id="hmT">${h(msg)}</h2><div class="row"><button class="btn danger" data-ok>${t('del')}</button><button class="btn ghost" data-x>${t('cancel')}</button></div>`, (m, close) => { $('[data-ok]', m).addEventListener('click', async () => { close(); await fn(); }); }); }
  function rightsSummary(it) {
    const r = it.rights || {}; const L = lang() === 'en';
    const rows = [[t('terr'), (r.territories || []).join(', ') || (L ? 'Worldwide' : 'Monde')], [t('start') + ' → ' + t('end'), r.start || r.end ? `${fdate(r.start) || '…'} → ${fdate(r.end) || '…'}` : '—'], [t('supports'), (r.supports || []).join(', ') || '—'], [t('rSpon'), r.sponsors || '—'], [t('rMusic'), r.music || it.music || '—']];
    return `<dl class="kv">${rows.map(([k, v]) => `<dt>${h(k)}</dt><dd>${h(v)}</dd>`).join('')}</dl>`;
  }
  function dlModal(it, n) {
    const f = it.files[n]; const r = rights(it); const blocked = r === 'red' && !isHub();
    modal(`<h2 id="hmT">${t('dlT')} · ${h(f.format || '')}</h2><p class="hint">${h(f.fname || f.name)}</p>
      <span class="rs r-${r}"><i></i>${t(RL[r])}</span>${rightsSummary(it)}
      ${blocked ? `<p class="err">${t('blocked')}</p>` : `${f.web ? `<label>${t('defin')}<select id="dDef"><option value="orig">${t('defOrig')} · ${fB(f.size)}</option><option value="web">${t('defWeb')} · ${fB(f.web.size)}</option></select></label>` : ''}
      <label class="ck"><input type="checkbox" id="dOk">${t('accept')}</label>`}
      <div class="row">${blocked ? '' : `<button class="btn acc" id="dGo" disabled>${t('go')}</button>`}<button class="btn ghost" data-x>${t('cancel')}</button></div>`,
      (m, close) => { const ok = $('#dOk', m), go = $('#dGo', m); ok?.addEventListener('change', () => go.disabled = !ok.checked);
        go?.addEventListener('click', () => { const def = $('#dDef', m)?.value || 'orig'; const a = document.createElement('a'); a.href = `/_hubfile/${it.id}/${n}?dl=1${def === 'web' ? '&def=web' : ''}`; a.download = ''; document.body.append(a); a.click(); a.remove(); close(); }); });
  }
  function linkModal(it, n) {
    modal(`<h2 id="hmT">${t('linkT')}</h2><p class="hint">${t('linkHint')}</p>
      ${(it.files || []).length > 1 ? `<label>${t('file')}<select id="lF">${it.files.map((f, i) => `<option value="${i}" ${i === n ? 'selected' : ''}>${h(f.format)} · ${h(f.fname || f.name)}</option>`).join('')}</select></label>` : ''}
      <label>${t('defin')}<select id="lD"><option value="orig">${t('defOrig')}</option>${(it.files || []).some(f => f.web) ? `<option value="web">${t('defWeb')}</option>` : ''}</select></label>
      <label>${t('validity')}<select id="lV">${[1, 3, 7, 14].map(d => `<option value="${d}" ${d === 7 ? 'selected' : ''}>${t('days', d)}</option>`).join('')}</select></label>
      <label>${t('to')}<input type="email" id="lTo" placeholder="prenom@partenaire.com"></label>
      <label class="ck"><input type="checkbox" id="lSend">${t('send')}</label>
      <div id="lRes"></div>
      <div class="row"><button class="btn acc" id="lGo">${t('create')}</button><button class="btn ghost" data-x>${t('close')}</button></div>`,
      (m) => { $('#lGo', m).addEventListener('click', async e => {
        e.target.disabled = true;
        try {
          const r = await fetch('/api/hub/link', { method: 'POST', headers: { 'content-type': 'application/json', 'x-gg': '1' }, body: JSON.stringify({ itemId: it.id, n: +($('#lF', m)?.value ?? n), def: $('#lD', m).value, days: +$('#lV', m).value, to: $('#lTo', m).value, send: $('#lSend', m).checked, lang: lang() }) });
          const d = await r.json(); if (!r.ok) throw new Error(d.error?.message || 'Erreur');
          $('#lRes', m).innerHTML = `<p class="ok"><b>${t('linkOk')}</b></p><div class="fname"><input readonly value="${h(d.url)}" id="lUrl"><button class="btn sm" id="lCp">${t('copy')}</button></div>`;
          $('#lUrl', m).select(); $('#lCp', m).addEventListener('click', ev => { navigator.clipboard?.writeText(d.url); ev.target.textContent = t('copied'); });
        } catch (er) { $('#lRes', m).innerHTML = `<p class="err">${h(er.message)}</p>`; e.target.disabled = false; }
      }); });
  }

  /* ------------------------------------------------------------ diffusion */
  function diffHtml() {
    const rows = mine().flatMap(i => (i.publications || []).map(p => ({ ...p, item: i }))).sort((a, b) => (a.status === 'todo' ? 0 : 1) - (b.status === 'todo' ? 0 : 1) || (a.status === 'todo' ? (a.date || '').localeCompare(b.date || '') : (b.date || '').localeCompare(a.date || '')));
    const fp = S.dp || '', fs = S.ds || ''; const plats = [...new Set(rows.map(r => r.platform).filter(Boolean))].sort();
    const shown = rows.filter(r => (!fp || r.platform === fp) && (!fs || r.status === fs)); const up = rows.filter(r => r.status === 'todo').length;
    const st = { todo: t('pTodo'), done: t('pDone'), cancel: t('pCancel') };
    return `<p class="sub">${t('diffIntro')} <b>${t('upcoming', up)}</b></p>
    <div class="htools"><select id="dP" aria-label="${t('plat')}">${opts(plats.map(p => [p, p]), fp, t('plat') + ' : ' + t('all'))}</select><select id="dS" aria-label="${t('st')}">${opts(Object.entries(st), fs, t('st') + ' : ' + t('all'))}</select></div>
    ${shown.length ? `<div class="htable"><table><thead><tr><th>${t('when')}</th><th>${t('plat')}</th><th>${t('file')}</th><th>${t('fmt')}</th><th>${t('st')}</th><th>${t('who')}</th><th>${t('url')}</th></tr></thead><tbody>
      ${shown.map(r => `<tr class="${r.status === 'todo' && r.date && r.date < today() ? 'late' : ''}"><td>${fdate(r.date) || '—'}</td><td>${h(r.platform)}</td><td><a href="#hub-i-${h(r.item.id)}">${h(r.item.title)}</a></td><td>${h(r.format)}</td><td><span class="pst p-${r.status}">${st[r.status] || '—'}</span></td><td>${h(r.who)}</td><td>${r.url ? `<a href="${h(r.url)}" target="_blank" rel="noopener">↗</a>` : ''}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${t('noPubs')}</div>`}`;
  }
  function bindDiff() { $('#dP', root)?.addEventListener('change', e => { S.dp = e.target.value; draw(); }); $('#dS', root)?.addEventListener('change', e => { S.ds = e.target.value; draw(); }); }

  /* ------------------------------------------------------------ réglages */
  function cfgHtml() {
    if (!isAdmin()) return `<div class="empty">${t('cfgRO')}</div>`;
    const c = cfg(); const demoN = S.items.filter(i => i.demo).length;
    return `<p class="sub">${t('cfgIntro')} <a href="/admin">${t('adminPage')} ↗</a></p>
    <form id="cForm" class="cfg">
      <h2 class="sec">${t('depts')}</h2>
      <div id="cDepts">${(c.departments || []).map((d, i) => deptHtml(d, i)).join('')}</div>
      <button class="btn" type="button" id="cAddD">+ ${t('addDept')}</button>
      <div class="three">
        <label>${t('plats')}<textarea name="platforms" rows="9">${h((c.platforms || []).join('\n'))}</textarea><span class="hint">${t('onePerLine')}</span></label>
        <label>${t('progs')}<textarea name="programmes" rows="9">${h((c.programmes || []).join('\n'))}</textarea><span class="hint">${t('onePerLine')}</span></label>
        <label>${t('guests')}<textarea name="guests" rows="9">${h((c.guests || []).join('\n'))}</textarea><span class="hint">${t('onePerLine')}</span></label>
      </div>
      <button class="btn acc">${t('save')}</button>
    </form>
    <h2 class="sec">${t('demo')}</h2><p class="hint">${t('demoHint')}</p>
    <div class="row"><button class="btn" id="demoLoad" ${S.demo ? 'disabled' : ''}>${t('demoLoad')}</button>${demoN ? `<button class="btn ghost" id="demoDel">${t('demoDel')} (${demoN})</button>` : ''}<span class="hint" id="demoSt">${S.demo ? h(S.demo) : ''}</span></div>`;
  }
  function deptHtml(d, i) {
    return `<fieldset class="dept" data-d="${i}"><legend><input name="dname" value="${h(d.name)}" aria-label="${t('deptName')}" placeholder="${t('deptName')}"></legend>
      ${(d.people || []).map(p => `<div class="prow"><input name="pname" value="${h(p.name)}" placeholder="${t('person')}" aria-label="${t('person')}"><input name="pemail" type="email" value="${h(p.email)}" placeholder="prenom@vitality.gg" aria-label="${t('email')}"><button type="button" class="linkb danger" data-prm aria-label="${t('del')}">✕</button></div>`).join('')}
      <button type="button" class="linkb" data-padd>+ ${t('addPerson')}</button></fieldset>`;
  }
  function readCfg(f) {
    const deps = $$('.dept', f).map(fs => ({ name: $('[name=dname]', fs).value.trim(), people: $$('.prow', fs).map(r => ({ name: $('[name=pname]', r).value.trim(), email: $('[name=pemail]', r).value.trim().toLowerCase() })).filter(p => p.name || p.email) })).filter(d => d.name);
    const fd = new FormData(f); const ln = k => String(fd.get(k) || '').split('\n').map(s => s.trim()).filter(Boolean);
    return { departments: deps, platforms: ln('platforms'), programmes: ln('programmes').map(code).filter(Boolean), guests: ln('guests').map(s => s.toLowerCase()) };
  }
  function bindCfg() {
    const f = $('#cForm', root); if (!f) return;
    f.addEventListener('click', e => {
      if (e.target.closest('[data-prm]')) { e.target.closest('.prow').remove(); }
      if (e.target.closest('[data-padd]')) { const b = e.target.closest('[data-padd]'); b.insertAdjacentHTML('beforebegin', `<div class="prow"><input name="pname" placeholder="${t('person')}" aria-label="${t('person')}"><input name="pemail" type="email" placeholder="prenom@vitality.gg" aria-label="${t('email')}"><button type="button" class="linkb danger" data-prm aria-label="${t('del')}">✕</button></div>`); b.previousElementSibling.querySelector('input').focus(); }
    });
    $('#cAddD', root).addEventListener('click', () => { $('#cDepts', root).insertAdjacentHTML('beforeend', deptHtml({ name: '', people: [{ name: '', email: '' }] }, Date.now())); $('#cDepts .dept:last-child [name=dname]', root).focus(); });
    f.addEventListener('submit', async e => { e.preventDefault(); try { await S.db.doc('hubConfig/main').set(readCfg(f)); G().toast(t('cfgSaved')); } catch (er) { G().toast(er.message); } });
    $('#demoLoad', root)?.addEventListener('click', loadDemo);
    $('#demoDel', root)?.addEventListener('click', () => confirmBox(t('demoDel') + ' ?', async () => { const ids = S.items.filter(i => i.demo).map(i => i.id); for (const id of ids) await deleteItem(id); G().toast(t('demoGone', ids.length)); }));
  }
  async function loadDemo() {
    if (S.demo) return;
    S.demo = '…'; draw();
    try {
      if (!window.GGHubDemo) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = '/hub-demo.js'; s.onload = res; s.onerror = rej; document.head.append(s); });
      await window.GGHubDemo.run({ space: space(), lang: lang(), me: S.me, upload: xhrUpload, upChunks, probe, fingerprint, withNames, fmtOf, db: S.db, onStep: (a, b) => { S.demo = t('demoRun', a, b); const el = $('#demoSt'); if (el) el.textContent = S.demo; } });
      G().toast(t('demoDone'));
    } catch (e) { G().toast(e.message || 'Erreur'); }
    S.demo = null; if (S.view === 'cfg') draw();
    try { S.usage = (await S.assets.list()).usage; } catch {}
  }

  window.GGHub = { render, t, addFiles };
})();
