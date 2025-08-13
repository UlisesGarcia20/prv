const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: './config.env' });

const app = express();
const PORT = 3001;

// Basic middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Debug Backend Server'
  });
});

// Test loading routes one by one
console.log('🔍 Loading routes one by one...');

try {
  console.log('1️⃣ Loading auth routes...');
  const authRoutes = require('./routes/auth');
  app.use('/api/auth', authRoutes);
  console.log('✅ Auth routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading auth routes:', error.message);
}

try {
  console.log('2️⃣ Loading submissions routes...');
  const submissionsRoutes = require('./routes/submissions');
  app.use('/api/submissions', submissionsRoutes);
  console.log('✅ Submissions routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading submissions routes:', error.message);
}

try {
  console.log('3️⃣ Loading organizations routes...');
  const organizationsRoutes = require('./routes/organizations');
  app.use('/api/organizations', organizationsRoutes);
  console.log('✅ Organizations routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading organizations routes:', error.message);
}

try {
  console.log('4️⃣ Loading document types routes...');
  const documentTypesRoutes = require('./routes/documentTypes');
  app.use('/api/document-types', documentTypesRoutes);
  console.log('✅ Document types routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading document types routes:', error.message);
}

try {
  console.log('5️⃣ Loading contacts routes...');
  const contactsRoutes = require('./routes/contacts');
  app.use('/api/contacts', contactsRoutes);
  console.log('✅ Contacts routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading contacts routes:', error.message);
}

try {
  console.log('6️⃣ Loading files routes...');
  const filesRoutes = require('./routes/files');
  app.use('/api/files', filesRoutes);
  console.log('✅ Files routes loaded successfully');
} catch (error) {
  console.error('❌ Error loading files routes:', error.message);
}

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Debug server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
