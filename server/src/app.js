const express = require('express');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const userRouter = require('./routes/users');
const movieRouter = require('./routes/movies');
const cinemaRouter = require('./routes/cinema');
const showtimeRouter = require('./routes/showtime');
const reservationRouter = require('./routes/reservation');
const invitationsRouter = require('./routes/invitations');

const app = express();
const uploadRoot = process.env.UPLOADS_DIR || path.resolve(__dirname, '../uploads');
const allowedOrigins = new Set(
  (
    process.env.CORS_ORIGINS ||
    [
      'https://moviestore-ashen.vercel.app',
      'https://moviestore-ayush-kumar-guptas-projects-7cd5b3a4.vercel.app',
      'https://moviestore-git-main-ayush-kumar-guptas-projects-7cd5b3a4.vercel.app',
      'http://localhost:3000',
    ].join(',')
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
);

app.disable('x-powered-by');
app.set('trust proxy', 1);

['users', 'movies', 'cinemas'].forEach((folder) => {
  fs.mkdirSync(path.join(uploadRoot, folder), { recursive: true });
});

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, Accept, Content-Type, Authorization, X-Requested-With');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  return next();
});

app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadRoot));

app.get(['/health', '/api/health'], (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;
  const statusCode = databaseReady ? 200 : 503;

  return res.status(statusCode).json({
    status: databaseReady ? 'ok' : 'unavailable',
    service: 'moviestore-api',
    database: databaseReady ? 'connected' : 'disconnected',
  });
});

app.use(userRouter);
app.use(movieRouter);
app.use(cinemaRouter);
app.use(showtimeRouter);
app.use(reservationRouter);
app.use(invitationsRouter);

app.use((error, req, res, next) => {
  console.error('Request error:', error.message);
  const statusCode = error.statusCode || error.httpStatusCode || 500;
  return res.status(statusCode).json({
    error: process.env.NODE_ENV === 'production' ? 'Request failed.' : error.message,
  });
});

app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));

module.exports = app;
