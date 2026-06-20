import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'crypto';
import { db } from './db.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

function generateCode() {
  return crypto.randomBytes(4).toString('base64url').slice(0, 6);
}

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.post('/api/links', (req, res) => {
  const { url } = req.body;
  if (!url || !/^https?:\/\//i.test(url)) {
    return res.status(400).json({ message: 'A valid URL starting with http:// or https:// is required' });
  }

  let code;
  do {
    code = generateCode();
  } while (db.prepare('SELECT id FROM links WHERE short_code = ?').get(code));

  db.prepare('INSERT INTO links (short_code, original_url) VALUES (?, ?)').run(code, url);
  const link = db.prepare('SELECT * FROM links WHERE short_code = ?').get(code);
  res.status(201).json(link);
});

app.get('/api/links', (req, res) => {
  const links = db.prepare('SELECT * FROM links ORDER BY created_at DESC').all();
  res.json(links);
});

app.get('/:code', (req, res) => {
  const link = db.prepare('SELECT * FROM links WHERE short_code = ?').get(req.params.code);
  if (!link) return res.status(404).json({ message: 'Short link not found' });

  db.prepare('UPDATE links SET click_count = click_count + 1 WHERE id = ?').run(link.id);
  res.redirect(302, link.original_url);
});

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => console.log(`LinkSnap server running on port ${PORT}`));
