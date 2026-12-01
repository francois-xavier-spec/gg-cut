"""Construit public/index.html (version autonome) à partir de la page bêta claude.ai.
Usage : python3 scripts/build_from_beta.py chemin/vers/beta_index.html
Les remplacements sont stricts : si la page bêta change, le script s'arrête et dit lequel ne s'applique plus."""
import sys, pathlib

src = pathlib.Path(sys.argv[1]).read_text()
out = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'index.html'

def R(a, b, count=1):
    global src
    n = src.count(a)
    if n < count:
        sys.exit(f'Remplacement introuvable ({n}/{count}) : {a[:90]!r}')
    src = src.replace(a, b)

# 1. Pont vers le serveur, chargé avant le script principal
R('\n<script>\n', '\n<script src="/shim.js"></script>\n<script>\n')
# 2. Adresse de l'application
R("const BASE='https://claude.ai/artifact/3gxsEwYNKJshH4r4WWudk7';", "const BASE=location.origin+'/';")

# 3. Textes liés à claude.ai
R("openFromClaude:'Ouvrez cette page depuis claude.ai, connecté à votre compte, pour accéder à l’espace de validation.',signIn:'Connectez-vous à claude.ai pour accéder aux projets.'",
  "openFromClaude:'Impossible de joindre le serveur GG CUT. Rechargez la page.',signIn:'Connectez-vous pour accéder aux projets.'")
R("openFromClaude:'Open this page from claude.ai, signed in to your account, to reach the review space.',signIn:'Sign in to claude.ai to see the projects.'",
  "openFromClaude:'Can’t reach the GG CUT server. Reload the page.',signIn:'Sign in to see the projects.'")
R("extNote:'Les personnes externes doivent avoir un compte claude.ai (gratuit) avec cette adresse et être invitées sur la page par le propriétaire (menu Partager, niveau « Editor »).'",
  "extNote:'Aucun compte à créer : chaque personne externe reçoit par e-mail un lien de connexion personnel et ne voit que les vidéos qui lui sont adressées.'")
R("extNote:'External people need a (free) claude.ai account with this address and must be invited to the page by its owner (Share menu, “Editor” level).'",
  "extNote:'No account needed: each external person gets a personal sign-in link by email and only sees the videos sent to them.'")
R("Pour commenter et valider, connectez-vous à claude.ai avec cette adresse e-mail.", "Pour commenter et valider, utilisez votre lien de connexion personnel ci-dessous.")
R("To comment and approve, sign in to claude.ai with this email address.", "To comment and approve, use your personal sign-in link below.")
R("Cliquez sur le lien de l’e-mail et connectez-vous à claude.ai avec la même adresse.", "Cliquez sur le lien de connexion personnel de l’e-mail : vous arrivez directement sur la vidéo.")
R("Click the link in the email and sign in to claude.ai with the same address.", "Click the personal sign-in link in the email: it takes you straight to the video.")
R("notifHint:'Les notifications partent tout de suite si votre Gmail est connecté à Claude, sinon dans l’heure.'", "notifHint:'Les notifications partent tout de suite par e-mail (et sur Slack si c’est activé).'")
R("notifHint:'Notifications go out straight away if your Gmail is connected to Claude, otherwise within the hour.'", "notifHint:'Notifications go out straight away by email (and on Slack if enabled).'")
R("mailQueued:'Notification programmée (envoi dans l’heure).'", "mailQueued:'Notification envoyée.'")
R("mailQueued:'Notification scheduled (sent within the hour).'", "mailQueued:'Notification sent.'")
R("Les e-mails partent tout de suite si l’expéditeur a connecté son Gmail à Claude, sinon dans l’heure.", "Les e-mails partent tout de suite.")
R("Emails go out straight away if the sender has connected Gmail to Claude, otherwise within the hour.", "Emails go out straight away.")
R("notionNoConn:'Connectez Notion à Claude pour choisir un livrable existant. Sinon, la liaison se fera dans l’heure.'", "notionNoConn:'Notion n’est pas joignable pour le moment. Réessayez plus tard ou demandez à un admin de vérifier la connexion Notion.'")
R("notionNoConn:'Connect Notion to Claude to pick an existing deliverable. Otherwise, linking happens within the hour.'", "notionNoConn:'Notion can’t be reached right now. Try again later or ask an admin to check the Notion connection.'")
R("notionPending:'Notion : mise à jour en attente (dans l’heure)'", "notionPending:'Notion : mise à jour en attente'")
R("notionPending:'Notion: update pending (within the hour)'", "notionPending:'Notion: update pending'")

# 4. Un invité externe est reconnu par son adresse e-mail dans la liste des destinataires
R("function myKeys(v){const ks=[];if(me&&(v.reviewers||[]).some(r=>r.k==='u:'+me))ks.push('u:'+me);",
  "function myKeys(v){const ks=[];if(me&&(v.reviewers||[]).some(r=>r.k==='u:'+me))ks.push('u:'+me);{const em=(myEmail||'').toLowerCase();const r=em&&(v.reviewers||[]).find(r=>r.k!=='u:'+me&&(r.email||'').toLowerCase()===em);if(r&&!ks.includes(r.k))ks.push(r.k)}")

# 5. Notion : lecture des fiches et des livrables par l'API officielle (via le serveur)
a = src.index('async function fetchCard(id){'); b = src.index('async function loadAssetSelect(')
src = src[:a] + ("async function fetchCard(id){return await window.ggNotion.card(id)}\n"
                 "async function listAssets(ds){if(!/^collection:\\/\\/[0-9a-f-]+$/i.test(ds||''))return[];return(await window.ggNotion.assets(ds)).results||[]}\n") + src[b:]

# 6. Déconnexion et administration depuis l'aide
R('<button class="btn ghost" id="chBtn">Revoir la page d’intro</button></div>',
  '<button class="btn ghost" id="chBtn">Revoir la page d’intro</button></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:18px"><a class="btn ghost" href="/auth/logout">Se déconnecter</a><a class="btn ghost" id="adminLk" href="/admin" hidden>Administration</a></div>')
R('<button class="btn ghost" id="chBtn">See the intro page again</button></div>',
  '<button class="btn ghost" id="chBtn">See the intro page again</button></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:18px"><a class="btn ghost" href="/auth/logout">Sign out</a><a class="btn ghost" id="adminLk" href="/admin" hidden>Admin</a></div>')
R("$('#chBtn')?.addEventListener('click',",
  "if(window.ggAdmin)$('#adminLk')?.removeAttribute('hidden');\n $('#chBtn')?.addEventListener('click',")
R("if(user){const m=await user.me();me=m.id;", "if(user){const m=await user.me();window.ggAdmin=!!m.admin;me=m.id;")

# Stockage : environ 9 Go gratuits sur Cloudflare R2
R("dropHint:'Bêta : 1 Go de stockage au total, exportez", "dropHint:'Stockage partagé limité (environ 9 Go) : exportez")
R("dropHint:'Beta: 1 GB of storage in total, so export", "dropHint:'Shared storage is limited (about 9 GB), so export")

# 7. Les invités externes ne créent pas de projet et ne changent pas les destinataires
R("${canWrite?`<button class=\"btn acc\" id=\"npBtn\">", "${canEdit?`<button class=\"btn acc\" id=\"npBtn\">")
R("${canWrite?`<details class=\"set\" id=\"setBox\">", "${canEdit?`<details class=\"set\" id=\"setBox\">")

out.write_text(src)
print('OK ->', out, len(src), 'octets')
