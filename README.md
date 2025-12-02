# Ektick Fullstack Demo

This package contains a minimal fullstack demo for **Ektick** (an online voting system).

Structure:
- backend/  -- Node/Express API with JWT authentication and SQLite (better-sqlite3)
- frontend/ -- React app (create-react-app style minimal files)

Quick start (Linux/macOS):
```
# Backend
cd backend
npm install
npm run migrate
export JWT_SECRET='your_secret_here'   # optional
npm start

# Frontend (in another terminal)
cd frontend
npm install
npm start
```

Backend runs on http://localhost:4000 by default.
Frontend runs on http://localhost:3000 by default.

This is a demo and NOT production-ready (no HTTPS, limited validation, demo JWT secret, etc.).
