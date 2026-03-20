[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/DnqlZtdt)

**Languages:** English · [中文版](README.zh-CN.md)

# StockForm

A **CSCC09** full-stack web app for **stock quotes and simulated trading**. Users browse tickers, view charts and news, buy/sell with a virtual balance, manage watchlists, add friends, chat in real time, and see live-updated rankings (Socket.io).

**Stack:** React 18 · Express · MongoDB (Mongoose) · Socket.io · Finnhub / Yahoo Finance · session auth · optional GitHub / Google OAuth · email (verification / password reset)

---

## Features

| Area | Description |
|------|-------------|
| Auth | Sign up, sign in, email verification, password reset; optional GitHub / Google OAuth |
| Home | Stock list, market news highlights |
| Stock detail | Quotes & charts, company profile, recommendations, news, simulated buy/sell |
| Watchlist | Save and manage favourite symbols |
| Social | User search, friend requests, friend list, private chat (WebSocket) |
| Ranking | Leaderboard updated via server events |
| Account | Profile, holdings, portfolio |

---

## Repository layout

```
project-stockform/
├── client/          # React app (Create React App)
│   ├── public/
│   └── src/         # Routes, Socket.io client, charts, etc.
└── server/          # Express + Socket.io
    ├── Model/       # Mongoose models
    ├── routes/      # OAuth routes
    └── index.mjs    # Entry point & REST API
```

---

## Prerequisites

- **Node.js** (LTS recommended)
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **Finnhub** [API key](https://finnhub.io/) for market data
- OAuth / email: configure provider consoles and SMTP as needed

---

## Local setup

### 1. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Environment variables

Create **`server/.env`** (do not commit):

```env
PORT=5001
MONGODB_URL=mongodb://127.0.0.1:27017/stockform
SESSION_SECRET=your-random-secret

FRONTEND_URL=http://localhost:3000

FINNHUB_API_KEY=your-finnhub-api-key

# Email (verification / password reset)
DEVELOPER_EMAIL=your@gmail.com
DEVELOPER_EMAIL_PASSWORD=your-app-password

# GitHub OAuth (optional)
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_CALLBACK_URL=http://localhost:5001/oauth/github/callback

# Google OAuth (optional; align redirect with your frontend)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

Create **`client/.env`**:

```env
REACT_APP_API_BASE_URL=http://localhost:5001/api
REACT_APP_SOCKET_URL=http://localhost:5001
# If you use extra WebSocket endpoints, e.g.:
# REACT_APP_WS_URL=ws://localhost:5001
```

> **Notes:** `FRONTEND_URL` must match the browser origin of your React app or CORS / Socket.io will fail. For HTTPS deployment, update cookies (`secure`, `sameSite`) accordingly.  
> **GitHub login:** The callback URL in your GitHub OAuth app must match `GITHUB_CALLBACK_URL` (local default: `http://localhost:5001/oauth/github/callback`). If you land on the wrong host after login, adjust the `res.redirect` in `server/routes/oauth.mjs`.

### 3. Run

**Terminal 1 — backend**

```bash
cd server
npm run dev
```

Listens on **`http://localhost:5001`** by default (`PORT` overrides).

**Terminal 2 — frontend**

```bash
cd client
npm start
```

Open **`http://localhost:3000`**.

---

## Production build (frontend)

```bash
cd client
npm run build
```

Serve `client/build` from any static host; set `REACT_APP_*` to your production API and Socket URLs.

---

## Security

- Never commit **`server/.env`**, **`client/.env`**, **`*.pem` private keys**, or **`node_modules`** to a public repo.
- Keep API keys, session secrets, and DB URIs in local env files or your host’s secret store only.

---

## Course

CSCC09 — **StockForm**
