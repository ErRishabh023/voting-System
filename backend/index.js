
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const db = require('./db');
const { authenticateToken, ensureAdmin } = require('./middleware');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret_for_prod';

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  const existing = db.get('SELECT * FROM users WHERE email = ?', [email]);
  if (existing) return res.status(400).json({ error: 'User already exists' });
  const hash = await bcrypt.hash(password, 10);
  const stmt = db.prepare('INSERT INTO users (name,email,password,isAdmin) VALUES (?,?,?,0)');
  const info = stmt.run(name, email, hash);
  const user = db.get('SELECT id,name,email,isAdmin FROM users WHERE id = ?', [info.lastInsertRowid]);
  const token = jwt.sign({ id: user.id, isAdmin: user.isAdmin }, JWT_SECRET, { expiresIn: '12h' });
  res.json({ user, token });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
  const user = db.get('SELECT * FROM users WHERE email = ?', [email]);
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, isAdmin: user.isAdmin }, JWT_SECRET, { expiresIn: '12h' });
  res.json({ user: { id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin }, token });
});

// Candidate management (admin)
app.post('/api/candidates', authenticateToken, ensureAdmin, (req, res) => {
  const { name, party } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const stmt = db.prepare('INSERT INTO candidates (name,party) VALUES (?,?)');
  const info = stmt.run(name, party || '');
  const c = db.get('SELECT * FROM candidates WHERE id = ?', [info.lastInsertRowid]);
  res.json({ candidate: c });
});

app.get('/api/candidates', (req, res) => {
  const rows = db.prepare('SELECT * FROM candidates').all();
  res.json({ candidates: rows });
});

app.delete('/api/candidates/:id', authenticateToken, ensureAdmin, (req, res) => {
  const id = req.params.id;
  db.prepare('DELETE FROM candidates WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Elections
app.post('/api/elections', authenticateToken, ensureAdmin, (req, res) => {
  const { title, description, candidateIds } = req.body;
  if (!title || !Array.isArray(candidateIds) || candidateIds.length === 0) return res.status(400).json({ error: 'Invalid data' });
  const stmt = db.prepare('INSERT INTO elections (title,description,status) VALUES (?,?,?)');
  const info = stmt.run(title, description || '', 'draft');
  const eid = info.lastInsertRowid;
  const ins = db.prepare('INSERT INTO election_candidates (election_id,candidate_id) VALUES (?,?)');
  candidateIds.forEach(cid => ins.run(eid, cid));
  const election = db.get('SELECT * FROM elections WHERE id = ?', [eid]);
  res.json({ election });
});

app.get('/api/elections', (req, res) => {
  const elections = db.prepare('SELECT * FROM elections').all();
  const result = elections.map(e => {
    const crows = db.prepare('SELECT candidate_id FROM election_candidates WHERE election_id = ?').all(e.id);
    return { ...e, candidates: crows.map(r=>r.candidate_id) };
  });
  res.json({ elections: result });
});

app.post('/api/elections/:id/start', authenticateToken, ensureAdmin, (req, res) => {
  const id = req.params.id;
  db.prepare('UPDATE elections SET status = ? WHERE id = ?').run('running', id);
  res.json({ ok:true });
});

app.post('/api/elections/:id/end', authenticateToken, ensureAdmin, (req, res) => {
  const id = req.params.id;
  db.prepare('UPDATE elections SET status = ? WHERE id = ?').run('ended', id);
  res.json({ ok:true });
});

app.post('/api/elections/:id/declare', authenticateToken, ensureAdmin, (req, res) => {
  const id = req.params.id;
  db.prepare('UPDATE elections SET resultsDeclared = 1 WHERE id = ?').run(id);
  res.json({ ok:true });
});

// Voting
app.post('/api/elections/:id/vote', authenticateToken, (req, res) => {
  const eid = req.params.id;
  const userId = req.user.id;
  const { candidateId } = req.body;
  const election = db.get('SELECT * FROM elections WHERE id = ?', [eid]);
  if (!election || election.status !== 'running') return res.status(400).json({ error: 'Election not running' });
  const existing = db.get('SELECT * FROM votes WHERE election_id = ? AND user_id = ?', [eid, userId]);
  if (existing) return res.status(400).json({ error: 'Already voted' });
  db.prepare('INSERT INTO votes (election_id,user_id,candidate_id) VALUES (?,?,?)').run(eid, userId, candidateId);
  res.json({ ok:true });
});

app.get('/api/elections/:id/results', authenticateToken, (req, res) => {
  const eid = req.params.id;
  const rows = db.prepare('SELECT candidate_id, COUNT(*) as votes FROM votes WHERE election_id = ? GROUP BY candidate_id').all(eid);
  res.json({ results: rows });
});

// simple user list (admin)
app.get('/api/users', authenticateToken, ensureAdmin, (req, res) => {
  const rows = db.prepare('SELECT id,name,email,isAdmin FROM users').all();
  res.json({ users: rows });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Server listening on', PORT));
