const express = require('express');
const cors = require('cors');

console.log('🔍 Testing server step by step...');

const app = express();
const PORT = 3003;

// Step 1: Basic Express
console.log('1️⃣ Basic Express loaded');

// Step 2: CORS
console.log('2️⃣ Loading CORS...');
try {
  app.use(cors());
  console.log('✅ CORS loaded successfully');
} catch (error) {
  console.error('❌ CORS error:', error.message);
}

// Step 3: Body parsing
console.log('3️⃣ Loading body parsing...');
try {
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  console.log('✅ Body parsing loaded successfully');
} catch (error) {
  console.error('❌ Body parsing error:', error.message);
}

// Step 4: Helmet
console.log('4️⃣ Loading Helmet...');
try {
  const helmet = require('helmet');
  app.use(helmet());
  console.log('✅ Helmet loaded successfully');
} catch (error) {
  console.error('❌ Helmet error:', error.message);
}

// Step 5: Rate limiting
console.log('5️⃣ Loading rate limiting...');
try {
  const rateLimit = require('express-rate-limit');
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
  });
  app.use(limiter);
  console.log('✅ Rate limiting loaded successfully');
} catch (error) {
  console.error('❌ Rate limiting error:', error.message);
}

// Step 6: Node-cron
console.log('6️⃣ Loading node-cron...');
try {
  const cron = require('node-cron');
  console.log('✅ Node-cron loaded successfully');
} catch (error) {
  console.error('❌ Node-cron error:', error.message);
}

// Basic endpoints
app.get('/health', (req, res) => {
  console.log('📥 Health check request received');
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Step-by-step server is working!'
  });
});

app.get('/test', (req, res) => {
  console.log('📥 Test request received');
  res.json({ message: 'Step-by-step test endpoint is working!' });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err);
  res.status(500).json({ error: 'Server error occurred' });
});

// Start server
app.listen(PORT, '127.0.0.1', () => {
  console.log(`🚀 Step-by-step server listening on http://127.0.0.1:${PORT}`);
  console.log(`📊 Health check: http://127.0.0.1:${PORT}/health`);
  console.log(`🧪 Test endpoint: http://127.0.0.1:${PORT}/test`);
  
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

app.on('error', (err) => {
  console.error(`❌ Server error: ${err.message}`);
});

console.log('⏳ Step-by-step server starting...');
