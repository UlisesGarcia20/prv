const http = require('http');

console.log('🔍 Testing server connectivity...');

// Test 1: Create a simple HTTP server
const server = http.createServer((req, res) => {
  console.log(`📥 Request received: ${req.method} ${req.url}`);
  
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      message: 'HTTP server is working!'
    }));
  } else if (req.url === '/test') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      message: 'Test endpoint is working!',
      url: req.url
    }));
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

const PORT = 3003;

server.listen(PORT, '127.0.0.1', () => {
  console.log(`🚀 HTTP server listening on http://127.0.0.1:${PORT}`);
  console.log(`📊 Health check: http://127.0.0.1:${PORT}/health`);
  console.log(`🧪 Test endpoint: http://127.0.0.1:${PORT}/test`);
  
  // Test the server from within the same process
  setTimeout(() => {
    console.log('\n🔍 Testing internal connectivity...');
    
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

server.on('error', (err) => {
  console.error(`❌ Server error: ${err.message}`);
});

console.log('⏳ Server starting...');
