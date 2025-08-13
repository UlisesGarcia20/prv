const express = require('express');
const cors = require('cors');

console.log('🔍 Starting working server...');

const app = express();
const PORT = 8080; // Puerto completamente diferente

console.log(`🔑 Port: ${PORT}`);

// Basic middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  console.log('📥 Health check request received');
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Working Backend Server',
    port: PORT
  });
});

// Test endpoint
app.get('/test', (req, res) => {
  console.log('📥 Test request received');
  res.json({ 
    message: 'Working server is working!',
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// Mock API endpoints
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

// Error handling
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err);
  res.status(500).json({ error: 'Server error occurred' });
});

// 404 handler
app.use('*', (req, res) => {
  console.log(`❌ Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: 'Route not found' });
});

console.log('🚀 Starting server...');

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Working server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🧪 Test endpoint: http://localhost:${PORT}/test`);
  console.log(`📄 Document types: http://localhost:${PORT}/api/document-types`);
  console.log(`📋 Submissions: http://localhost:${PORT}/api/submissions`);
  console.log(`🏢 Organizations: http://localhost:${PORT}/api/organizations`);
  console.log(`👥 Contacts: http://localhost:${PORT}/api/contacts`);
  
  // Test internal connectivity
  setTimeout(() => {
    console.log('\n🔍 Testing internal connectivity...');
    
    const http = require('http');
    const req = http.request({
      hostname: 'localhost',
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

console.log('⏳ Server initialization complete');

module.exports = app;
