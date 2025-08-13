const http = require('http');

console.log('🔍 Testing frontend connection to backend...');

// Test the backend server
const testBackend = () => {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 8080,
      path: '/health',
      method: 'GET',
      timeout: 5000
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log(`✅ Backend connection successful: ${res.statusCode}`);
        console.log(`📄 Response: ${data}`);
        resolve(data);
      });
    });
    
    req.on('error', (err) => {
      console.error(`❌ Backend connection failed: ${err.message}`);
      reject(err);
    });
    
    req.on('timeout', () => {
      console.error('❌ Backend connection timeout');
      req.destroy();
      reject(new Error('Connection timeout'));
    });
    
    req.end();
  });
};

// Test the document types endpoint
const testDocumentTypes = () => {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 8080,
      path: '/api/document-types',
      method: 'GET',
      timeout: 5000
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log(`✅ Document types endpoint successful: ${res.statusCode}`);
        console.log(`📄 Response: ${data}`);
        resolve(data);
      });
    });
    
    req.on('error', (err) => {
      console.error(`❌ Document types endpoint failed: ${err.message}`);
      reject(err);
    });
    
    req.on('timeout', () => {
      console.error('❌ Document types endpoint timeout');
      req.destroy();
      reject(new Error('Connection timeout'));
    });
    
    req.end();
  });
};

// Test the submissions endpoint
const testSubmissions = () => {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 8080,
      path: '/api/submissions',
      method: 'GET',
      timeout: 5000
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log(`✅ Submissions endpoint successful: ${res.statusCode}`);
        console.log(`📄 Response: ${data}`);
        resolve(data);
      });
    });
    
    req.on('error', (err) => {
      console.error(`❌ Submissions endpoint failed: ${err.message}`);
      reject(err);
    });
    
    req.on('timeout', () => {
      console.error('❌ Submissions endpoint timeout');
      req.destroy();
      reject(new Error('Connection timeout'));
    });
    
    req.end();
  });
};

// Run all tests
const runTests = async () => {
  try {
    console.log('1️⃣ Testing backend health...');
    await testBackend();
    
    console.log('\n2️⃣ Testing document types endpoint...');
    await testDocumentTypes();
    
    console.log('\n3️⃣ Testing submissions endpoint...');
    await testSubmissions();
    
    console.log('\n✅ All tests passed! Backend is working correctly.');
    console.log('🚀 Frontend should now be able to connect to the backend.');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.log('🔧 Please check if the backend server is running on port 8080');
  }
};

// Run tests after a short delay to ensure server is ready
setTimeout(runTests, 2000);

console.log('⏳ Waiting for server to be ready...');
