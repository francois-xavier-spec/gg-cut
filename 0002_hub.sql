-- GG HUB · liens de téléchargement uniques (les tables se créent aussi toutes seules au premier passage)
CREATE TABLE IF NOT EXISTS hublinks (
  id      TEXT PRIMARY KEY,           -- hash du jeton
  item    TEXT NOT NULL,              -- fiche du GG HUB
  n       INTEGER NOT NULL,           -- déclinaison
  def     TEXT,                       -- orig | web
  exp     INTEGER NOT NULL,
  by      TEXT,
  rcpt    TEXT,
  created INTEGER NOT NULL,
  first   INTEGER,                    -- premier téléchargement (reprise possible 6 h)
  uses    INTEGER NOT NULL DEFAULT 0
);
