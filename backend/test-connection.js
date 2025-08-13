const http = require('http');

// Test server connection
function testServerConnection() {
  const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/health',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    console.log(`✅ Server responded with status: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        console.log('📡 Response:', response);
        console.log('🎉 Backend connection successful!');
      } catch (error) {
        console.log('📡 Raw response:', data);
      }
    });
  });

  req.on('error', (error) => {
    console.error('❌ Connection failed:', error.message);
    console.log('💡 Make sure the server is running on port 3001');
  });

  req.end();
}

// Test Dataverse connection through backend
function testDataverseConnection() {
  const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/auth/test-connection',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    console.log(`\n🔍 Testing Dataverse connection...`);
    console.log(`📡 Dataverse test response status: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        console.log('📊 Dataverse test response:', response);
        
        if (response.success) {
          console.log('🎉 Dataverse connection successful!');
        } else {
          console.log('⚠️ Dataverse connection failed:', response.message);
        }
      } catch (error) {
        console.log('📡 Raw Dataverse response:', data);
      }
    });
  });

  req.on('error', (error) => {
    console.error('❌ Dataverse test failed:', error.message);
  });

  req.end();
}

console.log('🧪 Testing backend connectivity...');
testServerConnection();

// Wait a bit before testing Dataverse
setTimeout(() => {
  testDataverseConnection();
}, 1000);
