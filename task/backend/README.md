# Ethara Backend

Express + MongoDB API for the task/project manager (REST + Socket.IO chat).

## Environment variables

| Variable | Required (production) | Description |
|----------|------------------------|-------------|
| `MONGO_URI` | Yes | MongoDB connection string (e.g. MongoDB Atlas). |
| `JWT_SECRET` | Yes | Secret for signing JWTs (long random string). |
| `CLIENT_URL` | Yes | Frontend origin(s) for CORS + Socket.IO — **no trailing slash**. Use commas for multiple, e.g. `http://localhost:3000,https://your-app.onrender.com`. |
| `PORT` | No | Set automatically on [Render](https://render.com). |

Copy `.env.example` to `.env` for local development.

## Local run

```bash
npm install
cp .env.example .env
# Edit .env with a real MONGO_URI and JWT_SECRET
npm run dev
```

## Deploy on Render

1. Push this repository to GitHub (this folder should be the **repository root**).
2. In [Render Dashboard](https://dashboard.render.com): **New** → **Web Service** → connect `ethara_backend`.
3. Configure:
   - **Root Directory**: leave empty if the repo only contains this backend.
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Set **Environment** variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your deployed frontend URL).
5. **Health check path**: `/api/health` (optional but recommended).

Alternatively use **Blueprint** and import `render.yaml`, then add the secret env vars in the UI.

### MongoDB Atlas tips

- Allow network access: `0.0.0.0/0` (or Render’s egress IPs if you prefer locking down).
- Use the Atlas connection string as `MONGO_URI`.

### Frontend

Point your frontend API base URL to this service’s public URL (e.g. `https://ethara-backend.onrender.com/api`).

### Rate limiting

- **Auth** (`POST /login`, `/register`): global limit per IP to reduce brute-force attempts.
- **Create project / create task**: burst limit (max **1 create every 2 seconds** per IP) plus **30 creates per minute** — reduces duplicate submits and abuse. Correct client IP requires **`trust proxy`** (enabled for production-style hosting).

Responses use HTTP **429** with `{ success: false, message: "..." }`.
