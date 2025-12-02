
const db = require('./db');

db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  email TEXT UNIQUE,
  password TEXT,
  isAdmin INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS candidates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  party TEXT
);
CREATE TABLE IF NOT EXISTS elections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  description TEXT,
  status TEXT DEFAULT 'draft',
  resultsDeclared INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS election_candidates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  election_id INTEGER,
  candidate_id INTEGER,
  FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE,
  FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  election_id INTEGER,
  user_id INTEGER,
  candidate_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
);
`);

console.log('Migration complete. Database created at ektick.db');

// Seed admin user for demo (email: admin@ektick, password: admin123)
const bcrypt = require('bcrypt');
(function seedAdmin(){
  try{
    const hash = bcrypt.hashSync('admin123', 10);
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get('admin@ektick');
    if(!row){
      db.prepare('INSERT INTO users (name,email,password,isAdmin) VALUES (?,?,?,1)').run('Administrator','admin@ektick', hash);
      console.log('Seeded admin user: admin@ektick / admin123');
    }
  }catch(e){ console.log('Seed admin error', e); }
})();
