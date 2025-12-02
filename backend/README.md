
# Ektick Backend

Node/Express backend with JWT authentication and SQLite (better-sqlite3).

Install:
```
cd backend
npm install
npm run migrate
npm start
```

Default JWT secret is in env var `JWT_SECRET`. For demo you can use `export JWT_SECRET=your_secret`.

Admin user: create a user and set isAdmin in the DB or add via register and then manually update DB for admin demo.
