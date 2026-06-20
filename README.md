# LinkSnap

A URL shortener with click-count analytics, built with React and Express.

## Tech Stack

- **Frontend:** React 19, Vite, Axios
- **Backend:** Node.js, Express 5
- **Database:** SQLite (via better-sqlite3)

## Features

- Shorten any URL into a 6-character short code
- Click-through redirect with automatic click-count tracking
- Public table of all shortened links with copy-to-clipboard

## Local Setup

```bash
cd server
npm install
npm start
```

```bash
cd client
npm install
npm run dev
```

Backend runs on port 5002, frontend on Vite's default dev port.
