// GG CUT · installation guidée sur Cloudflare
// Lancer depuis le dossier du projet :  npm run setup
// Le script pose quelques questions, crée la base et le stockage, puis met le site en ligne.

import { execSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

const rl = createInterface({ input: stdin, output: stdout });
const W = 'npx --yes wrangler';
const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '' };
const say = (s = '') => console.log(s);
const step = (n, s) => say(`\n\x1b[1m\x1b[33m${n}. ${s}\x1b[0m`);
const run = (cmd, opts = {}) => execSync(cmd, { stdio: opts.quiet ? 'pipe' : 'inherit', encoding: 'utf8', env, ...opts });
const runOut = cmd => { const r = spawnSync(cmd, { shell: true, encoding: 'utf8', env }); return (r.stdout || '') + (r.stderr || ''); };
const ask = async (q, def = '') => { const a = (await rl.question(`  ${q}${def ? ` [${def}]` : ''} : `)).trim(); return a || def; };

say('\n\x1b[1mGG CUT · installation sur Cloudflare\x1b[0m');
say('Comptez 10 à 15 minutes. Vous pouvez relancer ce script sans risque : il reprend là où il en était.');

step(1, 'Connexion à votre compte Cloudflare');
if (!/You are logged in|associated with the email/i.test(runOut(`${W} whoami`))) {
  say('  Une page Cloudflare va s’ouvrir dans votre navigateur : cliquez sur « Allow ».');
  run(`${W} login`);
} else say('  Déjà connecté.');

step(2, 'Quelques réglages');
const cfg = readFileSync('wrangler.jsonc', 'utf8');
const cur = () => '';
const domains = await ask('Domaines e-mail de l’équipe (accès complet), séparés par des virgules', cur('MEMBER_DOMAINS') || 'vitality.gg');
const admins = await ask('Adresse(s) des administrateurs (page Administration)', cur('ADMIN_EMAILS'));
const from = await ask('Adresse d’expédition des e-mails (validée dans Brevo)', cur('MAIL_FROM') || admins.split(',')[0]);
const replyTo = await ask('Adresse qui reçoit les réponses aux notifications', cur('REPLY_TO') || admins.split(',')[0]);
say('\n  Clés facultatives : appuyez sur Entrée pour passer (vous pourrez les ajouter plus tard en relançant ce script).');
const brevo = await ask('Clé API Brevo (e-mails)');
const notion = await ask('Jeton d’intégration Notion (synchro des fiches)');
const slack = await ask('Jeton du bot Slack, commence par xoxb- (messages Slack)');

step(3, 'Base de données (D1)');
let dbId = '';
const list = runOut(`${W} d1 list --json`);
try { dbId = (JSON.parse(list.slice(list.indexOf('['))).find(d => d.name === 'gg-cut') || {}).uuid || ''; } catch {}
if (!dbId) {
  const out = runOut(`${W} d1 create gg-cut`); say(out.split('\n').slice(-6).join('\n'));
  dbId = (out.match(/"?database_id"?\s*[:=]\s*"([0-9a-f-]{36})"/) || [])[1] || '';
}
if (!dbId) { say('  Impossible de lire l’identifiant de la base. Ouvrez Cloudflare > Storage & Databases > D1, copiez l’ID de « gg-cut » :'); dbId = await ask('ID de la base'); }
say('  Base : ' + dbId);

step(4, 'Stockage des vidéos (R2)');
const r2 = runOut(`${W} r2 bucket create gg-cut-videos`);
if (/already exists|Created bucket|created/i.test(r2)) say('  Espace « gg-cut-videos » prêt.');
else { say(r2); say('\n  Si R2 n’est pas encore activé : Cloudflare > R2 Object Storage > activer (un moyen de paiement est demandé, rien n’est facturé sous 10 Go). Puis relancez « npm run setup ».'); process.exit(1); }

step(5, 'Enregistrement des réglages');
let c = /"database_id"/.test(cfg) ? cfg.replace(/"database_id":\s*"[^"]*"/, `"database_id": "${dbId}"`) : cfg.replace('"database_name": "gg-cut",', `"database_name": "gg-cut", "database_id": "${dbId}",`);
writeFileSync('wrangler.jsonc', c); say('  wrangler.jsonc mis à jour (les réglages sont enregistrés comme secrets à l’étape 8).');

step(6, 'Création des tables');
say('  Les tables se créent toutes seules au premier passage sur le site.');

step(7, 'Mise en ligne');
say('  Si Cloudflare demande de choisir un sous-domaine « workers.dev », tapez par exemple « vitality ».');
const dep = spawnSync(`${W} deploy`, { shell: true, encoding: 'utf8', env, stdio: ['inherit', 'pipe', 'inherit'] });
stdout.write(dep.stdout || '');
const url = ((dep.stdout || '').match(/https:\/\/[a-z0-9.-]+\.workers\.dev/) || [])[0] || '';

step(8, 'Clés secrètes');
const secret = (k, v) => { if (!v) return; spawnSync(`${W} secret put ${k}`, { shell: true, input: v + '\n', encoding: 'utf8', env, stdio: ['pipe', 'inherit', 'inherit'] }); };
secret('MEMBER_DOMAINS', domains); secret('ADMIN_EMAILS', admins); secret('MAIL_FROM', from); secret('REPLY_TO', replyTo);
secret('BREVO_API_KEY', brevo); secret('NOTION_TOKEN', notion); secret('SLACK_BOT_TOKEN', slack);
if (!brevo && !notion && !slack) say('  Aucune clé saisie.');

say('\n\x1b[1m\x1b[32mC’est en ligne !\x1b[0m');
if (url) say(`  Adresse de GG CUT : \x1b[1m${url}\x1b[0m`);
say('  Connectez-vous avec votre adresse : vous recevrez un lien par e-mail.');
if (!brevo) say('  ⚠ Sans clé Brevo, aucun e-mail ne part : ajoutez-la en relançant « npm run setup ».');
say('  Page d’administration : ' + (url ? url + '/admin' : '/admin'));
rl.close();
