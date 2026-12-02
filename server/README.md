# MovieStore API

Express and MongoDB API for the MovieStore React application.

## Railway service configuration

Connect this GitHub repository to a Railway service and configure:

- **Root Directory:** `/server`
- **Build Command:** leave blank (Railpack detects Node.js and installs dependencies)
- **Start Command:** `npm start`
- **Healthcheck Path:** `/health`
- **Watch Paths:** `/server/**`

The service listens on Railway's injected `PORT` and binds to `0.0.0.0`.

## Required Railway Variables

Set these in the Railway service's Variables tab. Never commit production values:

- `NODE_ENV=production`
- `MONGODB_URI` — MongoDB Atlas connection string for the `moviestore` database
- `JWT_SECRET` — a random secret of at least 32 characters
- `JWT_EXPIRES_IN=7d`
- `CORS_ORIGINS=https://moviestore-ashen.vercel.app`

Optional email variables (needed only for invitation email delivery):

- `GMAIL_USER`
- `GMAIL_PASSWORD` — Gmail App Password, not the account password

## Health check

`GET /health` returns HTTP 200 once MongoDB is connected. It returns HTTP 503 while the database is unavailable.

## Frontend

After Railway generates a public HTTPS domain, add this Vercel Production environment variable and redeploy the frontend:

`REACT_APP_API_URL=https://<your-railway-domain>`

The frontend API actions use this variable; an empty value keeps the local same-origin proxy behavior for local development.

## Persistent uploads

The current image-upload implementation writes to the service filesystem. Railway service filesystems are ephemeral, so use persistent object storage (for example Cloudinary or S3-compatible storage) before relying on user/movie/cinema photo uploads in production.
