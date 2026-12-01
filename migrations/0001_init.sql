-- GG CUT · schéma de base (Cloudflare D1)

-- Documents de l'application (projets, vidéos, versions, commentaires…)
CREATE TABLE IF NOT EXISTS docs (
  path    TEXT PRIMARY KEY,          -- ex. "videos/abc123"
  col     TEXT NOT NULL,             -- ex. "videos"
  data    TEXT NOT NULL,             -- JSON
  updated INTEGER NOT NULL,
  by      TEXT
);
CREATE INDEX IF NOT EXISTS docs_col ON docs(col);

-- Compteur de révision par collection (sert à la mise à jour en direct)
CREATE TABLE IF NOT EXISTS revs (
  col TEXT PRIMARY KEY,
  rev INTEGER NOT NULL DEFAULT 0
);

-- Comptes
CREATE TABLE IF NOT EXISTS users (
  id      TEXT PRIMARY KEY,
  email   TEXT NOT NULL UNIQUE,
  name    TEXT,
  created INTEGER NOT NULL,
  last    INTEGER
);

-- Membres ajoutés à la main par un admin (en plus des domaines internes)
CREATE TABLE IF NOT EXISTS members (
  email   TEXT PRIMARY KEY,
  added   INTEGER NOT NULL,
  by      TEXT
);

-- Sessions (cookie) et liens de connexion
CREATE TABLE IF NOT EXISTS sessions (
  id   TEXT PRIMARY KEY,               -- hash du jeton
  uid  TEXT NOT NULL,
  exp  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS tokens (
  id    TEXT PRIMARY KEY,              -- hash du jeton
  email TEXT NOT NULL,
  exp   INTEGER NOT NULL,
  multi INTEGER NOT NULL DEFAULT 0     -- 1 = lien personnel réutilisable (e-mails de notification)
);

-- Fichiers stockés dans R2
CREATE TABLE IF NOT EXISTS assets (
  id      TEXT PRIMARY KEY,
  size    INTEGER NOT NULL,
  mime    TEXT,
  uid     TEXT,
  created INTEGER NOT NULL
);

-- Journal d'envoi (quota e-mail quotidien, mode test)
CREATE TABLE IF NOT EXISTS maillog (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  day     TEXT NOT NULL,
  rcpt    TEXT NOT NULL,
  subject TEXT,
  body    TEXT,
  ok      INTEGER NOT NULL DEFAULT 1,
  at      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS maillog_day ON maillog(day);

-- Réglages internes (adresse publique du site…)
CREATE TABLE IF NOT EXISTS meta (
  k TEXT PRIMARY KEY,
  v TEXT
);
