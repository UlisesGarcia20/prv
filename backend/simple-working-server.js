const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: './config.env' });

console.log('🔍 Starting simple working server...');

const app = express();
const PORT = 3001;

console.log(`📊 Environment: ${process.env.NODE_ENV}`);
console.log(`🔑 Port: ${PORT}`);

// Basic middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  console.log('📥 Health check request received');
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Simple Working Backend Server',
    port: PORT
  });
});

// Test endpoint
app.get('/test', (req, res) => {
  console.log('📥 Test request received');
  res.json({ 
    message: 'Simple working server is working!',
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// Mock API endpoints for testing
app.get('/api/document-types', (req, res) => {
  console.log('📥 Document types request received');
  res.json([
    {
      id: '1',
      name: 'Test Document Type',
      code: 'TEST_DOC',
      description: 'Test document type for debugging',
      is_active: true
    }
  ]);
});

app.get('/api/submissions', (req, res) => {
  console.log('📥 Submissions request received');
  const { organizationId, year } = req.query;
  res.json([
    {
      id: '1',
      title: 'Test Submission',
      organization_id: organizationId,
      year: year || '2025',
      status: 'pending'
    }
  ]);
});

app.get('/api/organizations', (req, res) => {
  console.log('📥 Organizations request received');
  res.json([
    {
      id: '1',
      name: 'Test Organization',
      code: 'TEST_ORG'
    }
  ]);
});

app.get('/api/contacts', (req, res) => {
  console.log('📥 Contacts request received');
  res.json([
    {
      id: '1',
      name: 'Test Contact',
      email: 'test@example.com'
    }
  ]);
});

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

console.log('🚀 Starting server...');

// Start server
const server = app.listen(PORT, '127.0.0.1', () => {
  console.log(`🚀 Simple working server running on port ${PORT}`);
  console.log(`📊 Health check: http://127.0.0.1:${PORT}/health`);
  console.log(`🧪 Test endpoint: http://127.0.0.1:${PORT}/test`);
  console.log(`📄 Document types: http://127.0.0.1:${PORT}/api/document-types`);
  console.log(`📋 Submissions: http://127.0.0.1:${PORT}/api/submissions`);
  console.log(`🏢 Organizations: http://127.0.0.1:${PORT}/api/organizations`);
  console.log(`👥 Contacts: http://127.0.0.1:${PORT}/api/contacts`);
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

console.log('⏳ Server initialization complete');

module.exports = app;
