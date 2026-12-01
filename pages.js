// Pages servies directement par le Worker : connexion, message, administration.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400..800&family=Roboto+Mono:wght@500;600&display=swap" rel="stylesheet">';
const BASE_CSS = `*{box-sizing:border-box}html,body{margin:0;background:#000;color:#fff;font-family:Archivo,system-ui,sans-serif}
a{color:#fff}.gg{font:clamp(40px,6vw,64px)/.9 Anton,sans-serif;display:inline-flex;align-items:flex-end;gap:.18em;text-decoration:none;color:#fff;letter-spacing:.01em}
.gg i{display:inline-block;width:1.1em;height:.16em;margin-bottom:.12em;background:linear-gradient(90deg,#ffff00 50%,#005FFF 50%)}
.tag{font:600 12px "Roboto Mono",monospace;letter-spacing:.12em;text-transform:uppercase;color:#ffff00;margin:18px 0 0}
.btn{all:unset;box-sizing:border-box;cursor:pointer;background:#ffff00;color:#000;font:800 16px Archivo,sans-serif;padding:15px 22px;border-radius:6px;text-align:center}
.btn:focus-visible,input:focus-visible,.lang a:focus-visible{outline:3px solid #fff;outline-offset:3px}
.lang{display:flex;border:1px solid #333;border-radius:99px;overflow:hidden}.lang a{padding:8px 12px;font:700 13px Archivo;text-decoration:none;color:#fff}.lang a[aria-current]{background:#ffff00;color:#000}`;

const T = {
  fr: { title: 'Connexion', h: 'Du premier cut à la version définitive.', sub: 'La plateforme de validation des montages de Team Vitality et de RushBee.', lbl: 'Votre adresse e-mail', ph: 'prenom@entreprise.com', go: 'Recevoir mon lien de connexion',
    how: 'Pas de mot de passe : on vous envoie un lien par e-mail. Les équipes Vitality et RushBee peuvent se connecter directement ; les partenaires, avec l’adresse à laquelle ils ont reçu une demande de validation.',
    sentH: 'Regardez vos e-mails', sent: e => `Si <b>${esc(e)}</b> a accès à GG CUT, un lien de connexion vient de lui être envoyé. Il est valable 20 minutes.`, again: 'Utiliser une autre adresse', dev: 'Mode test : aucun service d’e-mail n’est configuré, le lien n’est visible que dans les journaux du serveur.', tag: 'Plateforme de validation des montages' },
  en: { title: 'Sign in', h: 'From first cut to final version.', sub: 'The video edit approval platform for Team Vitality and RushBee.', lbl: 'Your email address', ph: 'name@company.com', go: 'Email me a sign-in link',
    how: 'No password: we email you a link. Vitality and RushBee teams can sign in directly; partners use the address their approval request was sent to.',
    sentH: 'Check your inbox', sent: e => `If <b>${esc(e)}</b> has access to GG CUT, a sign-in link has just been sent. It is valid for 20 minutes.`, again: 'Use another address', dev: 'Test mode: no email service is set up, the link only shows in the server logs.', tag: 'Video edit approval platform' }
};

export function loginPage({ lang = 'fr', next = '/', sent = false, app = 'GG CUT', dev = false }) {
  const t = T[lang] || T.fr; const n = esc(next);
  return `<!DOCTYPE html><html lang="${lang === 'en' ? 'en-GB' : 'fr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(app)} · ${t.title}</title>${FONTS}<style>${BASE_CSS}
body{min-height:100svh;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)}
.l{padding:clamp(24px,5vw,64px);display:flex;flex-direction:column;justify-content:space-between;gap:40px;border-right:1px solid #1f1f1f;position:relative;overflow:hidden}
.top{display:flex;justify-content:space-between;align-items:center;gap:16px}
h1{font:clamp(44px,6.2vw,92px)/1.02 Anton,sans-serif;text-transform:uppercase;margin:0;max-width:11ch}
.sub{color:#bdbdbd;font-size:17px;line-height:1.55;max-width:46ch;margin:18px 0 0}
.stk{position:relative;height:120px}.stk b{position:absolute;font:44px/1 Anton;border:3px solid #000;box-shadow:5px 5px 0 #000;padding:8px 14px;border-radius:12px;color:#000}
.stk b:nth-child(1){background:#ff5a47;left:0;top:30px;transform:rotate(-8deg)}.stk b:nth-child(2){background:#9883E5;left:90px;top:10px;transform:rotate(6deg)}.stk b:nth-child(3){background:#ffff00;left:190px;top:34px;transform:rotate(-4deg);font-size:54px}
.r{padding:clamp(24px,5vw,64px);display:flex;align-items:center;justify-content:center}
form,.box{width:100%;max-width:420px;display:grid;gap:14px}
label{font-weight:700}input{all:unset;box-sizing:border-box;background:#111;border:1px solid #333;border-radius:6px;padding:15px 14px;font:16px Archivo;color:#fff}
input:focus{border-color:#ffff00}input::placeholder{font-family:Archivo,sans-serif;color:#777}.hint{color:#9a9a9a;font-size:14px;line-height:1.5;margin:0}
h2{font:40px/1 Anton;text-transform:uppercase;margin:0}.box p{color:#ccc;line-height:1.55;margin:0}.dev{background:#1a1a00;border:1px solid #555500;color:#ffff99;padding:10px 12px;border-radius:6px;font-size:13px}
@media(max-width:820px){body{grid-template-columns:1fr}.l{border-right:0;border-bottom:1px solid #1f1f1f;gap:24px}.stk{display:none}}
</style></head><body>
<section class="l"><div class="top"><a class="gg" href="/login?lang=${lang}" aria-label="GG CUT">GG CUT<i aria-hidden="true"></i></a>
<nav class="lang" aria-label="Langue / Language"><a href="/login?lang=fr&next=${encodeURIComponent(next)}" ${lang === 'fr' ? 'aria-current="true"' : ''}>FR</a><a href="/login?lang=en&next=${encodeURIComponent(next)}" ${lang === 'en' ? 'aria-current="true"' : ''}>UK</a></nav></div>
<div><p class="tag">${t.tag}</p><h1>${t.h}</h1><p class="sub">${t.sub}</p></div>
<div class="stk" aria-hidden="true"><b>V1</b><b>V2</b><b>VDEF</b></div></section>
<section class="r">${sent ? `<div class="box" role="status"><h2>${t.sentH}</h2><p>${t.sent(sent)}</p>${dev ? `<p class="dev">${t.dev}</p>` : ''}<a href="/login?lang=${lang}&next=${encodeURIComponent(next)}">${t.again}</a></div>` :
`<form method="post" action="/auth/request"><label for="em">${t.lbl}</label><input id="em" name="email" type="email" autocomplete="email" required placeholder="${t.ph}" autofocus>
<input type="hidden" name="next" value="${n}"><input type="hidden" name="lang" value="${lang}"><button class="btn" type="submit">${t.go}</button><p class="hint">${t.how}</p></form>`}</section>
</body></html>`;
}

export function msgPage(lang, title, text, href) {
  return `<!DOCTYPE html><html lang="${lang === 'en' ? 'en-GB' : 'fr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GG CUT · ${esc(title)}</title>${FONTS}<style>${BASE_CSS}
body{min-height:100svh;display:grid;place-items:center;padding:24px}main{max-width:480px;display:grid;gap:18px}h1{font:44px/1 Anton;text-transform:uppercase;margin:0}p{color:#ccc;line-height:1.55;margin:0}</style></head>
<body><main><span class="gg">GG CUT<i></i></span><h1>${esc(title)}</h1><p>${esc(text)}</p><a class="btn" href="${esc(href)}">${lang === 'en' ? 'Get a new link' : 'Recevoir un nouveau lien'}</a></main></body></html>`;
}

export function adminPage() {
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GG CUT · Administration</title>${FONTS}<style>${BASE_CSS}
body{padding:clamp(20px,4vw,48px);max-width:1100px;margin:0 auto}header{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:28px}
h1{font:40px/1 Anton;text-transform:uppercase;margin:0 0 6px}h2{font:26px/1 Anton;text-transform:uppercase;margin:34px 0 12px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}.card{background:#111;border:1px solid #262626;border-radius:10px;padding:16px}.card b{display:block;font:30px/1 Anton;margin-bottom:6px}.card span{color:#aaa;font-size:14px}
table{width:100%;border-collapse:collapse;font-size:14px}th,td{text-align:left;padding:10px 8px;border-bottom:1px solid #222}th{color:#999;font-weight:600}
form{display:flex;gap:8px;flex-wrap:wrap;align-items:center}input[type=email]{all:unset;box-sizing:border-box;background:#111;border:1px solid #333;border-radius:6px;padding:12px;min-width:280px;color:#fff}
.btn{padding:12px 16px;font-size:14px}.lk{all:unset;cursor:pointer;color:#ff8b7d;font-weight:700}.ok{color:#7dff9b}.no{color:#ff8b7d}.hint{color:#999;font-size:14px;line-height:1.5}
</style></head><body><header><div><span class="gg">GG CUT<i></i></span></div><a href="/">← Retour à l’application</a></header>
<h1>Administration</h1><p class="hint">Qui peut se connecter : toute adresse des domaines internes, les membres ajoutés ci-dessous, et les invités externes (uniquement pour les vidéos où ils figurent comme destinataires).</p>
<div class="cards" id="cards"></div>
<h2>Ajouter un membre</h2><p class="hint">Un membre voit tous les projets et peut envoyer des vidéos (utile pour un monteur freelance ou une agence partenaire).</p>
<form id="add"><input type="email" id="em" required placeholder="prenom@entreprise.com" aria-label="Adresse e-mail"><label><input type="checkbox" id="inv" checked> Envoyer une invitation par e-mail</label><button class="btn">Ajouter</button></form>
<h2>Membres ajoutés</h2><table><thead><tr><th>Adresse</th><th>Ajouté le</th><th></th></tr></thead><tbody id="mem"></tbody></table>
<h2>Comptes connectés</h2><table><thead><tr><th>Adresse</th><th>Rôle</th><th>Dernière connexion</th></tr></thead><tbody id="usr"></tbody></table>
<script>
const $=s=>document.querySelector(s);const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const d=t=>t?new Date(t).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}):'—';const go=(u,b)=>fetch(u,{method:'POST',headers:{'content-type':'application/json','x-gg':'1'},body:JSON.stringify(b)}).then(r=>r.json());
async function load(){const s=await (await fetch('/api/admin/state')).json();
 const gb=b=>(b/1073741824).toFixed(2).replace('.',',')+' Go';
 $('#cards').innerHTML=[[gb(s.usage.bytes)+' / '+gb(s.usage.maxBytes),'Stockage vidéo utilisé'],[s.mailsToday+' / '+s.mailCap,'E-mails envoyés aujourd’hui'],[s.domains.join(', ')||'—','Domaines internes'],
 ['<span style="font:600 15px/1.7 Archivo,sans-serif;display:block">'+[['E-mail',s.brevo],['Slack',s.slack],['Notion',s.notion]].map(([n,v])=>n+' : <span class="'+(v?'ok':'no')+'">'+(v?'activé':'non configuré')+'</span>').join('<br>')+'</span>','Services connectés']].map(([a,b])=>'<div class="card"><b>'+a+'</b><span>'+b+'</span></div>').join('');
 $('#mem').innerHTML=s.members.map(m=>'<tr><td>'+esc(m.email)+'</td><td>'+d(m.added)+'</td><td><button class="lk" data-rm="'+esc(m.email)+'">Retirer</button></td></tr>').join('')||'<tr><td colspan="3" class="hint">Aucun pour l’instant.</td></tr>';
 $('#usr').innerHTML=s.users.map(u=>'<tr><td>'+esc(u.email)+(u.name?' · '+esc(u.name):'')+'</td><td>'+u.role+'</td><td>'+d(u.last)+'</td></tr>').join('')}
$('#add').onsubmit=async e=>{e.preventDefault();const r=await go('/api/admin/member',{email:$('#em').value,invite:$('#inv').checked});if(r.error)alert(r.error.message);else{$('#em').value='';load()}};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-rm]');if(b&&confirm('Retirer '+b.dataset.rm+' des membres ?')){await go('/api/admin/member',{email:b.dataset.rm,remove:true});load()}});
load();
</script></body></html>`;
}

// Page publique d'un lien de téléchargement unique (GG HUB)
export function dlPage({ lang = 'fr', state, d, f, def, exp, href }) {
  const en = lang === 'en';
  const L = en ? { t: 'Download', ok: 'Download the file', once: 'This link works once. If the download is interrupted, you can resume it within 6 hours.', until: 'Link valid until', rights: 'Usage restrictions', terr: 'Territories', period: 'Period', sup: 'Media', spon: 'Sponsors', mus: 'Music', none: 'None specified', world: 'Worldwide',
    bad: ['Invalid link', 'This link does not exist. Check the address or ask for a new one.'], expired: ['Link expired', 'This link is no longer valid. Ask the person who sent it for a new one.'], used: ['Link already used', 'This link has already been used. Ask the person who sent it for a new one.'], rightsT: ['Download unavailable', 'The usage rights for this file have expired.'], accept: 'By downloading, I agree to respect these restrictions.' }
    : { t: 'Téléchargement', ok: 'Télécharger le fichier', once: 'Ce lien fonctionne une seule fois. Si le téléchargement est interrompu, vous pouvez le reprendre pendant 6 heures.', until: 'Lien valable jusqu’au', rights: 'Restrictions d’usage', terr: 'Territoires', period: 'Période', sup: 'Supports', spon: 'Sponsors', mus: 'Musique', none: 'Non précisé', world: 'Monde',
    bad: ['Lien invalide', 'Ce lien n’existe pas. Vérifiez l’adresse ou demandez-en un nouveau.'], expired: ['Lien expiré', 'Ce lien n’est plus valable. Demandez-en un nouveau à la personne qui vous l’a envoyé.'], used: ['Lien déjà utilisé', 'Ce lien a déjà servi. Demandez-en un nouveau à la personne qui vous l’a envoyé.'], rightsT: ['Téléchargement indisponible', 'Les droits d’usage de ce fichier ont expiré.'], accept: 'En téléchargeant, je m’engage à respecter ces restrictions.' };
  const date = s => s ? s.split('-').reverse().join('/') : '';
  let body;
  if (state !== 'ok') { const [h, p] = state === 'expired' ? L.expired : state === 'used' ? L.used : state === 'rights' ? L.rightsT : L.bad; body = `<h1>${esc(h)}</h1><p class="sub">${esc(p)}</p>`; }
  else {
    const r = d.rights || {}; const size = f.size ? (f.size / 1048576).toFixed(f.size > 1073741824 ? 0 : 1).replace('.', ',') + ' Mo' : '';
    const rows = [[L.terr, (r.territories || []).join(', ') || L.world], [L.period, r.start || r.end ? `${date(r.start) || '…'} → ${date(r.end) || '…'}` : L.none], [L.sup, (r.supports || []).join(', ') || L.none], [L.spon, r.sponsors || L.none], [L.mus, r.music || d.music || L.none]];
    body = `<p class="tag">GG HUB · ${d.brand === 'rb' ? 'RushBee' : 'Team Vitality'}</p><h1>${esc(d.title || '')}</h1>
<p class="sub">${esc([f.format, f.w && f.h ? f.w + '×' + f.h : '', size, def === 'web' ? 'Web' : 'Original'].filter(Boolean).join(' · '))}</p>
<h2>${L.rights}</h2><dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
<p class="sub">${L.accept}</p><a class="btn" href="${esc(href)}">${L.ok}</a>
<p class="hint">${L.once} ${L.until} ${new Date(exp).toLocaleDateString(en ? 'en-GB' : 'fr-FR')}.</p>`;
  }
  return `<!DOCTYPE html><html lang="${en ? 'en-GB' : 'fr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>GG HUB · ${L.t}</title>${FONTS}<style>${BASE_CSS}
body{min-height:100svh;display:grid;place-items:center;padding:24px}main{max-width:560px;width:100%;display:grid;gap:16px}h1{font:clamp(34px,6vw,52px)/1.02 Anton,sans-serif;text-transform:uppercase;margin:0}h2{font:700 15px Archivo,system-ui,sans-serif;margin:8px 0 0;text-transform:uppercase;letter-spacing:.06em;color:#ffff00}
.sub{color:#ccc;line-height:1.55;margin:0}.tag{margin:0}dl{display:grid;grid-template-columns:auto 1fr;gap:8px 18px;margin:0;background:#111;border:1px solid #262626;border-radius:10px;padding:16px}dt{color:#999}dd{margin:0}.hint{color:#999;font-size:14px;line-height:1.5;margin:0}</style></head>
<body><main><span class="gg">GG HUB<i></i></span>${body}</main></body></html>`;
}
