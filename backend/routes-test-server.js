const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: './config.env' });

console.log('🔍 Testing routes one by one...');

const app = express();
const PORT = 3003;

// Basic middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Routes Test Server'
  });
});

// Test loading routes one by one
console.log('1️⃣ Testing auth routes...');
try {
  const authRoutes = require('./routes/auth');
  app.use('/api/auth', authRoutes);
  console.log('✅ Auth routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading auth routes:', error.message);
}

console.log('2️⃣ Testing submissions routes...');
try {
  const submissionsRoutes = require('./routes/submissions');
  app.use('/api/submissions', submissionsRoutes);
  console.log('✅ Submissions routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading submissions routes:', error.message);
}

console.log('3️⃣ Testing organizations routes...');
try {
  const organizationsRoutes = require('./routes/organizations');
  app.use('/api/organizations', organizationsRoutes);
  console.log('✅ Organizations routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading organizations routes:', error.message);
}

console.log('4️⃣ Testing document types routes...');
try {
  const documentTypesRoutes = require('./routes/documentTypes');
  app.use('/api/document-types', documentTypesRoutes);
  console.log('✅ Document types routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading document types routes:', error.message);
}

console.log('5️⃣ Testing contacts routes...');
try {
  const contactsRoutes = require('./routes/contacts');
  app.use('/api/contacts', contactsRoutes);
  console.log('✅ Contacts routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading contacts routes:', error.message);
}

console.log('6️⃣ Testing files routes...');
try {
  const filesRoutes = require('./routes/files');
  app.use('/api/files', filesRoutes);
  console.log('✅ Files routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading files routes:', error.message);
}

// Start server
app.listen(PORT, '127.0.0.1', () => {
  console.log(`🚀 Routes test server running on port ${PORT}`);
  console.log(`📊 Health check: http://127.0.0.1:${PORT}/health`);
  console.log(`📄 Document types: http://127.0.0.1:${PORT}/api/document-types`);
  console.log(`📋 Submissions: http://127.0.0.1:${PORT}/api/submissions`);
  console.log(`🏢 Organizations: http://127.0.0.1:${PORT}/api/organizations`);
  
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

module.exports = app;
