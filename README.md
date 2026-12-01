# GG CUT · plateforme de validation des montages

Version autonome de GG CUT, hébergée sur le compte Cloudflare de Vitality. Personne n'a besoin d'un compte Claude : l'équipe et les partenaires se connectent avec un lien reçu par e-mail.

## Installation sans terminal (recommandée)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/COMPTE/gg-cut)

1. Activez R2 sur votre compte Cloudflare (R2 Object Storage › Activer ; un moyen de paiement est demandé, rien n'est facturé sous 10 Go).
2. Cliquez sur le bouton ci-dessus. Cloudflare crée la base D1 et l'espace R2, copie le code dans votre GitHub et met le site en ligne.
3. Dans le formulaire, renseignez les réglages (domaines de l'équipe, votre adresse admin, expéditeur Brevo, clé Brevo…). Mettez `-` pour une option à ajouter plus tard.
4. Les tables se créent toutes seules au premier passage sur le site.

Modifier un réglage plus tard : Cloudflare › Workers & Pages › gg-cut › Settings › Variables and Secrets.

## Installation en ligne de commande (alternative)

Prérequis : [Node.js](https://nodejs.org) 20+, un compte Cloudflare avec R2 activé.

```bash
npm install
npm run setup
```

## Architecture

| Élément | Rôle |
|---|---|
| `src/index.js` | Worker Cloudflare : API, connexion, droits, notifications, Notion, tâches planifiées |
| `src/pages.js` | Pages servies par le Worker : connexion, administration |
| `public/index.html` | Interface GG CUT (identique à la bêta claude.ai) |
| `public/shim.js` | Pont entre l'interface et l'API (même interface que la bêta) |
| `migrations/` | Schéma de la base D1 |
| `scripts/build_from_beta.py` | Régénère `public/index.html` à partir d'une nouvelle page bêta |

- **Données** : documents JSON dans D1 (`docs`), mises à jour en direct par interrogation groupée toutes les 8 s (30 s en cas d'inactivité, pause quand l'onglet est caché).
- **Vidéos** : R2, en morceaux de 19 Mo envoyés par le navigateur ; lecture avec prise en charge des plages d'octets. Les projets confidentiels restent chiffrés dans le navigateur (AES-GCM) : le serveur ne voit jamais le contenu.
- **Connexion** : lien magique par e-mail (20 min), session de 30 jours en cookie `HttpOnly`. Les e-mails de notification contiennent un lien personnel valable 14 jours qui mène directement à la vidéo.
- **Droits** :
  - **Membre** : adresse d'un domaine de `MEMBER_DOMAINS`, ou ajoutée dans `/admin`. Voit tout et peut envoyer des vidéos.
  - **Invité** : adresse figurant comme destinataire ou publisher. Voit uniquement ses vidéos et leurs projets ; peut commenter, joindre une référence et valider.
  - **Admin** : adresses de `ADMIN_EMAILS`. Accès à `/admin`.
- **Notifications** : chaque notification enregistrée par l'interface est envoyée aussitôt par le serveur, par e-mail via Brevo et en message direct Slack si un jeton bot est configuré. Une tâche planifiée (toutes les 15 min) relance les envois en échec.
- **Rappels** : tous les jours à 7 h UTC, pour les vidéos dont la date limite est aujourd'hui ou demain.
- **Notion** : API officielle (version `2025-09-03`) avec un jeton d'intégration interne. L'intégration doit être connectée à la base « Vitality Agency Requests » (menu ••• › Connexions).

## GG HUB (médiathèque)

Onglet « GG HUB » à côté de GG CUT. Fichiers prêts à diffuser : fiches, droits, visibilité, plan de diffusion, téléchargements.

- **Admins du GG HUB** : les personnes des départements saisies dans GG HUB › Réglages (avec leur e-mail), plus `ADMIN_EMAILS`. Elles ajoutent, trient, modifient, changent la visibilité et créent les liens.
- **Internes** (`MEMBER_DOMAINS`, membres) : consultent et téléchargent (sauf droits expirés).
- **Invités externes** (liste dans Réglages) : voient uniquement les contenus publics, sans téléchargement direct.
- **Liens uniques** : `/dl/<jeton>`, un usage (reprise possible 6 h), 1 à 14 jours, journalisés.
- **Fichiers** : envoyés en morceaux de 48 Mo vers R2 et relus en continu avec prise en charge des plages d'octets (`/_hubfile/<fiche>/<n>`). Les VDEF de GG CUT entrent automatiquement, sans copie du fichier.
- **Alertes** : chaque jour à 7 h UTC, un e-mail récapitulatif au demandeur pour les droits qui expirent sous 15 jours.
- **Démo** : GG HUB › Réglages › « Charger la démo » crée 100 fichiers fictifs dans le navigateur ; « Supprimer la démo » les retire.

## Réglages (variables et secrets du Worker)

| Variable | Exemple | Rôle |
|---|---|---|
| `MEMBER_DOMAINS` | `vitality.gg, rushbee.fr` | Domaines avec accès complet |
| `ADMIN_EMAILS` | `prenom@vitality.gg` | Accès à la page Administration |
| `MAIL_FROM` | `ggcut.vitality@gmail.com` | Expéditeur, à valider dans Brevo (n'importe quelle adresse qui reçoit des e-mails) |
| `REPLY_TO` | `prenom@vitality.gg` | Adresse qui reçoit les réponses aux notifications |
| `MAIL_DAILY_CAP` | `290` | Plafond d'e-mails par jour (offre gratuite Brevo : 300) |
| `QUOTA_GB` | `9` | Stockage maximum accepté (offre gratuite R2 : 10 Go) |
| `PUBLIC_URL` | *(facultatif)* | Adresse publique si vous utilisez un nom de domaine |

`MEMBER_DOMAINS`, `ADMIN_EMAILS`, `MAIL_FROM`, `REPLY_TO`, `BREVO_API_KEY`, `NOTION_TOKEN` et `SLACK_BOT_TOKEN` sont des secrets (formulaire du bouton, tableau de bord Cloudflare ou `npx wrangler secret put NOM`). Une valeur `-` signifie « non utilisé ». `MAIL_DAILY_CAP` et `QUOTA_GB` restent dans `wrangler.jsonc`.

## Limites de l'offre gratuite Cloudflare

- 100 000 requêtes par jour pour le Worker : largement suffisant pour une dizaine de personnes actives en même temps. Au-delà, l'offre Workers Paid coûte 5 $ par mois.
- 10 Go de stockage R2 et 5 Go de base D1.

## Test en local

```bash
cp .dev.vars.example .dev.vars   # mettre votre adresse en admin
npx wrangler dev                 # http://localhost:8787
```

Sans clé Brevo, aucun e-mail n'est envoyé : les liens de connexion apparaissent dans la console et dans la table `maillog`.

## Mettre à jour l'interface depuis la bêta claude.ai

```bash
python3 scripts/build_from_beta.py chemin/vers/index.html
npm run deploy
```
