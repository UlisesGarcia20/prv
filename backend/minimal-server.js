const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: './config.env' });

const app = express();
const PORT = 3003; // Puerto diferente para evitar conflictos

// Basic middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Minimal Backend Server'
  });
});

// Test endpoint
app.get('/test', (req, res) => {
  res.json({ message: 'Minimal server is working!' });
});

// Mock document types endpoint
app.get('/api/document-types', (req, res) => {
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

// Mock submissions endpoint
app.get('/api/submissions', (req, res) => {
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

// Mock organizations endpoint
app.get('/api/organizations', (req, res) => {
  res.json([
    {
      id: '1',
      name: 'Test Organization',
      code: 'TEST_ORG'
    }
  ]);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Minimal server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🧪 Test endpoint: http://localhost:${PORT}/test`);
  console.log(`📄 Document types: http://localhost:${PORT}/api/document-types`);
  console.log(`📋 Submissions: http://localhost:${PORT}/api/submissions`);
  console.log(`🏢 Organizations: http://localhost:${PORT}/api/organizations`);
});

module.exports = app;
