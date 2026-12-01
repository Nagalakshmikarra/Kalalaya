require('dotenv').config();
const express = require('express');
const session = require('express-session');
const multer = require('multer');
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) { console.error('Set ADMIN_PASSWORD in .env'); process.exit(1); }

const UPLOADS = path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOADS, { recursive: true });

// ---------- database ----------
const db = new DatabaseSync(path.join(__dirname, 'gallery.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS drawings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    tags TEXT DEFAULT '',
    filename TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS likes (
    drawing_id INTEGER NOT NULL,
    visitor TEXT NOT NULL,
    PRIMARY KEY (drawing_id, visitor)
  );
`);

// ---------- app + session ----------
const app = express();
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 3600 * 1000 }
}));

// each visitor gets an anonymous id so one person = one like per drawing
function visitorId(req) {
  if (!req.session.vid) req.session.vid = crypto.randomBytes(12).toString('hex');
  return req.session.vid;
}
function requireOwner(req, res, next) {
  if (req.session.owner) return next();
  res.status(401).json({ error: 'Owner login required' });
}

// ---------- uploads (owner only) ----------
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOADS,
    filename: (req, file, cb) =>
      cb(null, Date.now() + '-' + crypto.randomBytes(4).toString('hex') + path.extname(file.originalname).toLowerCase())
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    cb(null, /^image\/(png|jpe?g|gif|webp)$/.test(file.mimetype))
});

// ---------- auth ----------
const attempts = new Map(); // ip -> {n, t}
const sha = s => crypto.createHash('sha256').update(String(s)).digest();

app.post('/api/login', (req, res) => {
  const a = attempts.get(req.ip) || { n: 0, t: Date.now() };
  if (Date.now() - a.t > 15 * 60 * 1000) { a.n = 0; a.t = Date.now(); }
  if (a.n >= 10) return res.status(429).json({ error: 'Too many attempts. Try later.' });
  if (crypto.timingSafeEqual(sha(req.body.password || ''), sha(ADMIN_PASSWORD))) {
    attempts.delete(req.ip);
    req.session.owner = true;
    return res.json({ ok: true });
  }
  a.n++; attempts.set(req.ip, a);
  res.status(401).json({ error: 'Wrong password' });
});
app.post('/api/logout', (req, res) => { req.session.destroy(() => res.json({ ok: true })); });
app.get('/api/me', (req, res) => res.json({ owner: !!req.session.owner }));

// ---------- public API ----------
app.get('/api/types', (req, res) => {
  res.json(db.prepare('SELECT DISTINCT type FROM drawings ORDER BY type').all().map(r => r.type));
});

app.get('/api/drawings', (req, res) => {
  const q = (req.query.q || '').trim();
  const rows = db.prepare(`
    SELECT d.id, d.title, d.type, d.tags, d.filename, d.created_at,
      (SELECT COUNT(*) FROM likes l WHERE l.drawing_id = d.id) AS likes,
      EXISTS(SELECT 1 FROM likes l WHERE l.drawing_id = d.id AND l.visitor = @v) AS liked
    FROM drawings d
    WHERE (@type = '' OR d.type = @type)
      AND (@q = '' OR d.title LIKE @p OR d.tags LIKE @p OR d.type LIKE @p)
    ORDER BY d.id DESC`).all({
      v: req.session.vid || '', type: req.query.type || '', q, p: '%' + q + '%'
    });
  res.json(rows.map(r => ({ ...r, liked: !!r.liked, url: '/uploads/' + r.filename })));
});

app.post('/api/drawings/:id/like', (req, res) => {
  const id = Number(req.params.id), v = visitorId(req);
  if (!db.prepare('SELECT 1 FROM drawings WHERE id = ?').get(id)) return res.sendStatus(404);
  const has = db.prepare('SELECT 1 FROM likes WHERE drawing_id = ? AND visitor = ?').get(id, v);
  if (has) db.prepare('DELETE FROM likes WHERE drawing_id = ? AND visitor = ?').run(id, v);
  else db.prepare('INSERT INTO likes (drawing_id, visitor) VALUES (?, ?)').run(id, v);
  const likes = db.prepare('SELECT COUNT(*) c FROM likes WHERE drawing_id = ?').get(id).c;
  res.json({ liked: !has, likes });
});

// ---------- owner-only API ----------
app.post('/api/drawings', requireOwner, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please choose a PNG, JPG, GIF or WEBP image (max 10 MB)' });
  const title = (req.body.title || '').trim(), type = (req.body.type || '').trim();
  if (!title || !type) { fs.unlink(req.file.path, () => {}); return res.status(400).json({ error: 'Title and type are required' }); }
  const info = db.prepare('INSERT INTO drawings (title, type, tags, filename) VALUES (?, ?, ?, ?)')
    .run(title, type, (req.body.tags || '').trim(), req.file.filename);
  res.json({ id: info.lastInsertRowid });
});

app.delete('/api/drawings/:id', requireOwner, (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT filename FROM drawings WHERE id = ?').get(id);
  if (!row) return res.sendStatus(404);
  db.prepare('DELETE FROM likes WHERE drawing_id = ?').run(id);
  db.prepare('DELETE FROM drawings WHERE id = ?').run(id);
  fs.unlink(path.join(UPLOADS, row.filename), () => {});
  res.json({ ok: true });
});

// ---------- static files ----------
app.use('/uploads', express.static(UPLOADS));
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => console.log('Gallery running at http://localhost:' + PORT));