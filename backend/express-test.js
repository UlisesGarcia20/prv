const express = require('express');

console.log('🔍 Testing Express server...');

const app = express();
const PORT = 3003;

// Basic endpoint
app.get('/health', (req, res) => {
  console.log('📥 Health check request received');
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Express server is working!'
  });
});

app.get('/test', (req, res) => {
  console.log('📥 Test request received');
  res.json({ message: 'Express test endpoint is working!' });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('❌ Express error:', err);
  res.status(500).json({ error: 'Express error occurred' });
});

// Start server
app.listen(PORT, '127.0.0.1', () => {
  console.log(`🚀 Express server listening on http://127.0.0.1:${PORT}`);
  console.log(`📊 Health check: http://127.0.0.1:${PORT}/health`);
  console.log(`🧪 Test endpoint: http://127.0.0.1:${PORT}/test`);
  
  // Test internal connectivity
  setTimeout(() => {
    console.log('\n🔍 Testing Express internal connectivity...');
    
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
        console.log(`✅ Express internal test successful: ${res.statusCode}`);
        console.log(`📄 Response: ${data}`);
      });
    });
    
    req.on('error', (err) => {
      console.error(`❌ Express internal test failed: ${err.message}`);
    });
    
    req.end();
  }, 1000);
});

app.on('error', (err) => {
  console.error(`❌ Express server error: ${err.message}`);
});

console.log('⏳ Express server starting...');
