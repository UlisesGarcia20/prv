const dotenv = require('dotenv');
const axios = require('axios');

// Load environment variables
dotenv.config({ path: './config.env' });

console.log('🔍 Testing Azure Authentication Step by Step...\n');

// Step 1: Check environment variables
console.log('1️⃣ Environment Variables:');
console.log(`   Tenant ID: ${process.env.AZURE_TENANT_ID}`);
console.log(`   Client ID: ${process.env.AZURE_CLIENT_ID}`);
console.log(`   Client Secret: ${process.env.AZURE_CLIENT_SECRET ? 'SET' : 'UNDEFINED'}`);
console.log(`   Scope: ${process.env.AZURE_SCOPE}`);
console.log(`   Dataverse URL: ${process.env.AZURE_DATAVERSE_URL}`);

// Step 2: Test direct token request
async function testDirectTokenRequest() {
  try {
    console.log('\n2️⃣ Testing direct token request...');
    
    const tokenUrl = `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/oauth2/v2.0/token`;
    
    const params = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: process.env.AZURE_CLIENT_ID,
      client_secret: process.env.AZURE_CLIENT_SECRET,
      scope: process.env.AZURE_SCOPE
    });

    console.log('   Token URL:', tokenUrl);
    console.log('   Params:', {
      grant_type: 'client_credentials',
      client_id: process.env.AZURE_CLIENT_ID,
      client_secret: '***HIDDEN***',
      scope: process.env.AZURE_SCOPE
    });

    const response = await axios.post(tokenUrl, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'OIS-Compliance-Backend/1.0'
      },
      timeout: 60000
    });

    console.log('✅ Token request successful!');
    console.log(`   Access Token: ${response.data.access_token ? 'RECEIVED' : 'MISSING'}`);
    console.log(`   Token Type: ${response.data.token_type}`);
    console.log(`   Expires In: ${response.data.expires_in} seconds`);
    
    return response.data.access_token;

  } catch (error) {
    console.error('❌ Token request failed:');
    console.error(`   Status: ${error.response?.status}`);
    console.error(`   Error: ${error.response?.data?.error}`);
    console.error(`   Description: ${error.response?.data?.error_description}`);
    
    if (error.response?.data) {
      console.error('   Full Error Response:');
      console.error(JSON.stringify(error.response.data, null, 2));
    }
    
    throw error;
  }
}

// Step 3: Test Dataverse connection with token
async function testDataverseConnection(accessToken) {
  try {
    console.log('\n3️⃣ Testing Dataverse connection...');
    
    const dataverseUrl = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/WhoAmI()`;
    
    console.log('   Dataverse URL:', dataverseUrl);
    
    const response = await axios.get(dataverseUrl, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0',
        'User-Agent': 'OIS-Compliance-Backend/1.0'
      },
      timeout: 60000
    });

    console.log('✅ Dataverse connection successful!');
    console.log('   Response:', response.data);
    
    return response.data;

  } catch (error) {
    console.error('❌ Dataverse connection failed:');
    console.error(`   Status: ${error.response?.status}`);
    console.error(`   Error: ${error.response?.data?.error?.message || error.message}`);
    
    if (error.response?.data) {
      console.error('   Full Error Response:');
      console.error(JSON.stringify(error.response.data, null, 2));
    }
    
    throw error;
  }
}

// Run the test
async function runTest() {
  try {
    const accessToken = await testDirectTokenRequest();
    await testDataverseConnection(accessToken);
    
    console.log('\n🎉 All tests passed!');
    console.log('✅ Your Azure credentials are working correctly');
    console.log('✅ You can connect to Dataverse successfully');
    
  } catch (error) {
    console.log('\n❌ Test failed');
    console.log('🔧 Please check the error details above');
  }
}

console.log('⏳ Starting Azure authentication test...\n');
runTest();
