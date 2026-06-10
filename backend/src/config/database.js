const { Database: RawDatabase } = require('node-sqlite3-wasm');
const path = require('path');
const fs   = require('fs');

const DB_PATH = process.env.DB_PATH || './src/database/mmorpgbrasil.db';
const dbDir   = path.dirname(path.resolve(DB_PATH));
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const raw = new RawDatabase(path.resolve(DB_PATH));

// ── Performance pragmas ─────────────────────────────────────────────────────
raw.run('PRAGMA journal_mode = WAL');
raw.run('PRAGMA foreign_keys = ON');
raw.run('PRAGMA synchronous = NORMAL');

// ── Compatibility wrapper (mimics better-sqlite3 API) ──────────────────────
const db = {
  prepare(sql) {
    return {
      get(...args)  {
        const p = args.flat();
        return raw.get(sql, p.length ? p : undefined);
      },
      all(...args)  {
        const p = args.flat();
        return raw.all(sql, p.length ? p : undefined);
      },
      run(...args)  {
        const p = args.flat();
        return raw.run(sql, p.length ? p : undefined);
      },
    };
  },
  exec(sql) { raw.exec(sql); },
  pragma(str) { raw.run(`PRAGMA ${str}`); },
  transaction(fn) {
    return (...args) => {
      raw.run('BEGIN');
      try { const r = fn(...args); raw.run('COMMIT'); return r; }
      catch(e) { raw.run('ROLLBACK'); throw e; }
    };
  },
};

// ── Schema migrations ───────────────────────────────────────────────────────
const initSchema = db.transaction(() => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id          TEXT PRIMARY KEY,
      username    TEXT UNIQUE NOT NULL,
      email       TEXT UNIQUE NOT NULL,
      password    TEXT NOT NULL,
      avatar      TEXT DEFAULT NULL,
      bio         TEXT DEFAULT '',
      role        TEXT DEFAULT 'member' CHECK(role IN ('member','moderator','admin')),
      is_banned   INTEGER DEFAULT 0,
      created_at  TEXT DEFAULT (datetime('now')),
      updated_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      slug        TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      icon        TEXT DEFAULT '⚔️',
      sort_order  INTEGER DEFAULT 0,
      created_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS posts (
      id           TEXT PRIMARY KEY,
      user_id      TEXT NOT NULL,
      category_id  TEXT NOT NULL,
      title        TEXT NOT NULL,
      content      TEXT NOT NULL,
      media_url    TEXT DEFAULT NULL,
      media_type   TEXT DEFAULT NULL,
      youtube_id   TEXT DEFAULT NULL,
      views        INTEGER DEFAULT 0,
      is_pinned    INTEGER DEFAULT 0,
      is_locked    INTEGER DEFAULT 0,
      created_at   TEXT DEFAULT (datetime('now')),
      updated_at   TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS comments (
      id          TEXT PRIMARY KEY,
      post_id     TEXT NOT NULL,
      user_id     TEXT NOT NULL,
      parent_id   TEXT DEFAULT NULL,
      content     TEXT NOT NULL,
      created_at  TEXT DEFAULT (datetime('now')),
      updated_at  TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (post_id)   REFERENCES posts(id)    ON DELETE CASCADE,
      FOREIGN KEY (user_id)   REFERENCES users(id)    ON DELETE CASCADE,
      FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS likes (
      id         TEXT PRIMARY KEY,
      post_id    TEXT NOT NULL,
      user_id    TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(post_id, user_id),
      FOREIGN KEY (post_id) REFERENCES posts(id)  ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id)  ON DELETE CASCADE
    );
  `);

  const count = db.prepare('SELECT COUNT(*) as c FROM categories').get().c;
  if (count === 0) {
    const ins = db.prepare(
      'INSERT INTO categories (id,name,slug,description,icon,sort_order) VALUES (?,?,?,?,?,?)'
    );
    const { v4: uuidv4 } = require('uuid');
    [
      [uuidv4(), 'Geral',           'geral',       'Discussões gerais sobre MMORPGs',         '🏰', 1],
      [uuidv4(), 'World of Warcraft','wow',         'Azeroth te chama, herói',                '🐉', 2],
      [uuidv4(), 'Final Fantasy XIV','ffxiv',       'A Luz nos guia, Guerreiro da Luz',       '⚡', 3],
      [uuidv4(), 'Lost Ark',         'lost-ark',   'Descubra a Arca Perdida',                 '⚓', 4],
      [uuidv4(), 'Ragnarök Online',  'ragnarok',   'O clássico dos clássicos brasileiro',     '🌹', 5],
      [uuidv4(), 'Guias & Tutoriais','guias',       'Builds, dicas e estratégias',            '📜', 6],
      [uuidv4(), 'Recrutamento',     'recrutamento','Encontre sua guild ou grupo',            '🛡️',7],
      [uuidv4(), 'Off-Topic',        'off-topic',   'Papo sem tema, comunidade em dia',       '💬', 8],
    ].forEach(row => ins.run(...row));
  }
});

initSchema();

module.exports = db;
