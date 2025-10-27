require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const countryRoutes = require('./routes/countryRoutes');
const { sequelize } = require('./config/database');
const errorHandler = require('./middlewares/errorHandler');
const { logger } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100, // Limit each IP to 100 requests per windowMs
  message: JSON.stringify({ error: 'Too many requests, please try again later.' }),
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api', limiter);

// Serve static files from the public directory
app.use('/public', express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api', countryRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Welcome to the Country Currency API',
    documentation: 'https://documenter.getpostman.com/view/12345678/2s93JtQz',
    endpoints: {
      refresh: 'POST /api/countries/refresh',
      countries: {
        list: 'GET /api/countries',
        byName: 'GET /api/countries/:name',
        delete: 'DELETE /api/countries/:name',
        image: 'GET /api/countries/image'
      },
      status: 'GET /api/status'
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    status: 'error',
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
  // Moved server startup messages to the server.listen callback
});

// Start the server
const server = app.listen(PORT, () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log('\n=== Available Routes ===');
  console.log('POST /api/countries/refresh - Refresh countries data');
  console.log('GET  /api/countries        - List all countries');
  console.log('GET  /api/countries/:name  - Get country by name');
  console.log('\n=== Debug Info ===');
  console.log(`Node.js: ${process.version}`);
  console.log(`NODE_ENV: ${process.env.NODE_ENV || 'development'}`);
  console.log('\nUse Ctrl+C to stop the server\n');
});

// Handle server errors
server.on('error', (error) => {
  console.error('\n❌ Server Error:', error.message);
  
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use.`);
    console.log('\n💡 Solutions:');
    console.log(`1. Stop the other process using port ${PORT}`);
    console.log('2. Use a different port:');
    console.log('   $env:PORT=3001; npm run dev');
  } else if (error.code === 'EACCES') {
    console.error(`Permission denied to use port ${PORT}`);
    console.log('\n💡 Try using a port number above 1024:');
    console.log('   $env:PORT=3001; npm run dev');
  } else {
    console.error('Error details:', error);
  }
  
  console.log('\n🔍 Check for running Node processes:');
  console.log('   tasklist /FI "IMAGENAME eq node.exe"');
  console.log('\n🛑 To force stop all Node processes:');
  console.log('   taskkill /F /IM node.exe');
  
  process.exit(1);
});
