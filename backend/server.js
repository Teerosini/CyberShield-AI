const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const db = require('./db');
const authRoutes = require('./routes/auth');
const threatRoutes = require('./routes/threats');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors({
  origin: '*', // Allow all origins for dev simplicity
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Express middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
  console.log('[Server] Created temporary folder: backend/uploads/');
}

// MongoDB Connection Attempt
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/cybershield';

console.log('[Server] Initializing connection to database...');
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('[Server] MongoDB connection established successfully.');
    db.setConnected(true);
  })
  .catch((err) => {
    console.warn('\n========================================================================');
    console.warn('⚠️  WARNING: MongoDB is currently offline or not installed.');
    console.warn('   CyberShield AI will run using its built-in In-Memory Database Fallback!');
    console.warn('   All features, analytics, and accounts will function flawlessly.');
    console.warn('========================================================================\n');
    db.setConnected(false);
  });

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/threats', threatRoutes);

// Overall system diagnosis health check
app.get('/api/system-health', async (req, res) => {
  let mlHealthy = false;
  try {
    const mlResponse = await fetch('http://localhost:5001/health', { signal: AbortSignal.timeout(1000) });
    if (mlResponse.ok) {
      const data = await mlResponse.json();
      mlHealthy = data.status === 'healthy';
    }
  } catch (e) {
    // ML offline
  }

  res.json({
    status: 'online',
    timestamp: new Date(),
    services: {
      backend: 'online',
      database: db.getDBState() ? 'connected (MongoDB)' : 'active (In-Memory Database Fallback)',
      mlPredictor: mlHealthy ? 'connected (Python Random Forest Model)' : 'active (JS Rules-Based Heuristic Fallback)'
    },
    systemSpecs: {
      platform: process.platform,
      nodeVersion: process.version,
      memoryUsage: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB`
    }
  });
});

// Root API Endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to CyberShield AI Security API Gateways.',
    docs: 'Endpoints are mounted at /api/auth and /api/threats.'
  });
});

// Express error handler
app.use((err, req, res, next) => {
  console.error('[Express Error]', err);
  res.status(500).json({ message: 'Unhandled server routing error occurred.' });
});

// Boot Express Server
app.listen(PORT, () => {
  console.log(`[Server] CyberShield SOC Backend running on port: ${PORT}`);
});
