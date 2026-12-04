require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const { seedIfEmpty } = require('./seed/seedData');

const authRoutes = require('./routes/authRoutes');
const incidentRoutes = require('./routes/incidentRoutes');
const teamRoutes = require('./routes/teamRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', function (req, res) {
  res.json({ ok: true, service: 'RESQNET API', status: 'running' });
});

// REST API Routes
app.use('/api', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api', notificationRoutes);

// Prevent static serving of backend source files, config, and environment files
const BLOCKED_PREFIXES = [
  '/.env',
  '/.git',
  '/package.json',
  '/package-lock.json',
  '/server.js',
  '/config/',
  '/middleware/',
  '/models/',
  '/routes/',
  '/seed/',
  '/utils/',
  '/node_modules/'
];

app.use(function (req, res, next) {
  const reqPath = (req.path || '').toLowerCase();
  for (let i = 0; i < BLOCKED_PREFIXES.length; i++) {
    const prefix = BLOCKED_PREFIXES[i];
    if (reqPath === prefix || reqPath.indexOf(prefix) === 0) {
      return res.status(404).send('Not found');
    }
  }
  next();
});

// Serve existing RESQNET HTML/CSS/JS frontend from the project root
app.use(express.static(__dirname));

// Start server after connecting to MongoDB Atlas
connectDB()
  .then(function () {
    return seedIfEmpty();
  })
  .then(function () {
    app.listen(PORT, function () {
      console.log('RESQNET server running on port ' + PORT);
    });
  })
  .catch(function (err) {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });
