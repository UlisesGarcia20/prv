const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const cron = require('node-cron');

// Load environment variables
dotenv.config({ path: './config.env' });

console.log('🔍 Starting fixed server...');

const app = express();
const PORT = process.env.PORT || 3001;

console.log(`📊 Environment: ${process.env.NODE_ENV}`);
console.log(`🔑 Port: ${PORT}`);

// Import routes with error handling
console.log('1️⃣ Loading routes...');

let authRoutes, submissionsRoutes, organizationsRoutes, documentTypesRoutes, contactsRoutes, filesRoutes;

try {
  authRoutes = require('./routes/auth');
  console.log('✅ Auth routes loaded');
} catch (error) {
  console.error('❌ Error loading auth routes:', error.message);
  authRoutes = express.Router();
}

try {
  submissionsRoutes = require('./routes/submissions');
  console.log('✅ Submissions routes loaded');
} catch (error) {
  console.error('❌ Error loading submissions routes:', error.message);
  submissionsRoutes = express.Router();
}

try {
  organizationsRoutes = require('./routes/organizations');
  console.log('✅ Organizations routes loaded');
} catch (error) {
  console.error('❌ Error loading organizations routes:', error.message);
  organizationsRoutes = express.Router();
}

try {
  documentTypesRoutes = require('./routes/documentTypes');
  console.log('✅ Document types routes loaded');
} catch (error) {
  console.error('❌ Error loading document types routes:', error.message);
  documentTypesRoutes = express.Router();
}

try {
  contactsRoutes = require('./routes/contacts');
  console.log('✅ Contacts routes loaded');
} catch (error) {
  console.error('❌ Error loading contacts routes:', error.message);
  contactsRoutes = express.Router();
}

try {
  filesRoutes = require('./routes/files');
  console.log('✅ Files routes loaded');
} catch (error) {
  console.error('❌ Error loading files routes:', error.message);
  filesRoutes = express.Router();
}

console.log('2️⃣ Loading middleware...');

// Security middleware
try {
  app.use(helmet());
  console.log('✅ Helmet loaded');
} catch (error) {
  console.error('❌ Error loading helmet:', error.message);
}

// Rate limiting
try {
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
  });
  app.use(limiter);
  console.log('✅ Rate limiting loaded');
} catch (error) {
  console.error('❌ Error loading rate limiting:', error.message);
}

// CORS configuration
try {
  app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  console.log('✅ CORS loaded');
} catch (error) {
  console.error('❌ Error loading CORS:', error.message);
}

// Body parsing middleware
try {
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  console.log('✅ Body parsing loaded');
} catch (error) {
  console.error('❌ Error loading body parsing:', error.message);
}

console.log('3️⃣ Setting up endpoints...');

// Health check endpoint
app.get('/health', (req, res) => {
  console.log('📥 Health check request received');
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'OIS Compliance Backend API (Fixed)',
    port: PORT
  });
});

// Test endpoint
app.get('/test', (req, res) => {
  console.log('📥 Test request received');
  res.json({ 
    message: 'Fixed server is working!',
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// API routes
console.log('4️⃣ Registering API routes...');

try {
  app.use('/api/auth', authRoutes);
  console.log('✅ Auth routes registered');
} catch (error) {
  console.error('❌ Error registering auth routes:', error.message);
}

try {
  app.use('/api/submissions', submissionsRoutes);
  console.log('✅ Submissions routes registered');
} catch (error) {
  console.error('❌ Error registering submissions routes:', error.message);
}

try {
  app.use('/api/organizations', organizationsRoutes);
  console.log('✅ Organizations routes registered');
} catch (error) {
  console.error('❌ Error registering organizations routes:', error.message);
}

try {
  app.use('/api/document-types', documentTypesRoutes);
  console.log('✅ Document types routes registered');
} catch (error) {
  console.error('❌ Error registering document types routes:', error.message);
}

try {
  app.use('/api/contacts', contactsRoutes);
  console.log('✅ Contacts routes registered');
} catch (error) {
  console.error('❌ Error registering contacts routes:', error.message);
}

try {
  app.use('/api/files', filesRoutes);
  console.log('✅ Files routes registered');
} catch (error) {
  console.error('❌ Error registering files routes:', error.message);
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  console.log(`❌ Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: 'Route not found' });
});

console.log('5️⃣ Starting server...');

// Start server
const server = app.listen(PORT, '127.0.0.1', () => {
  console.log(`🚀 Fixed backend server running on port ${PORT}`);
  console.log(`📊 Health check: http://127.0.0.1:${PORT}/health`);
  console.log(`🧪 Test endpoint: http://127.0.0.1:${PORT}/test`);
  console.log(`🔗 Frontend URL: ${process.env.FRONTEND_URL}`);
  
  // Test internal connectivity
  setTimeout(() => {
    console.log('\n🔍 Testing internal connectivity...');
    
    const http = require('http');
    const req = http.request({
      hostname: '127.0.0.1',
      port: PORT,
      path: '/health',
      method: 'GET'
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log(`✅ Internal test successful: ${res.statusCode}`);
        console.log(`📄 Response: ${data}`);
      });
    });
    
    req.on('error', (err) => {
      console.error(`❌ Internal test failed: ${err.message}`);
    });
    
    req.end();
  }, 1000);
});

// Handle server errors
server.on('error', (err) => {
  console.error(`❌ Server error: ${err.message}`);
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use`);
  }
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down server...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

// Schedule token refresh every 50 minutes (tokens expire in 1 hour)
try {
  cron.schedule('*/50 * * * *', () => {
    console.log('🔄 Refreshing Azure access token...');
    // Token refresh logic will be implemented in auth service
  });
  console.log('✅ Cron jobs scheduled');
} catch (error) {
  console.error('❌ Error scheduling cron jobs:', error.message);
}

console.log('⏳ Server initialization complete');

module.exports = app;
