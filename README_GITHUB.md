
# Ektick - Online Voting System (Fullstack Demo)

This repository contains a minimal fullstack demo for **Ektick** (an online voting system). It is prepared to be uploaded to GitHub as a starting point.

## Structure
- `backend/` - Node/Express API with JWT auth and SQLite (better-sqlite3)
- `frontend/` - React app (Create React App style minimal files)
- `.github/workflows/node_ci.yml` - basic CI workflow for backend

## Quick start (local)
1. Backend
```bash
cd backend
npm install
npm run migrate    # creates SQLite DB and seeds admin user
export JWT_SECRET='replace_this_for_prod'
npm start
```
2. Frontend
```bash
cd frontend
npm install
npm start
```

Default admin seeded in migration: `admin@ektick` / `admin123` (change immediately for real use)

## Notes
- Demo only: not secure for production. Add HTTPS, secure JWT secret, validation, audits, and real authentication for production use.
