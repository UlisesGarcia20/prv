const dotenv = require('dotenv');
const axios = require('axios');

// Load environment variables
dotenv.config({ path: './config.env' });

console.log('🔍 Testing Submissions Endpoint with correct fields...\n');

let accessToken = null;

// Get access token
async function getAccessToken() {
  try {
    const tokenUrl = `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/oauth2/v2.0/token`;
    
    const params = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: process.env.AZURE_CLIENT_ID,
      client_secret: process.env.AZURE_CLIENT_SECRET,
      scope: process.env.AZURE_SCOPE
    });

    const response = await axios.post(tokenUrl, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'OIS-Compliance-Backend/1.0'
      },
      timeout: 60000
    });

    accessToken = response.data.access_token;
    console.log('✅ Access token obtained successfully');
    return accessToken;

  } catch (error) {
    console.error('❌ Failed to get access token:', error.message);
    throw error;
  }
}

// Test submissions endpoint with different field combinations
async function testSubmissionsEndpoint() {
  try {
    console.log('🔍 Testing Submissions endpoint...\n');
    
    // First, let's see what fields are available
    console.log('1️⃣ Testing basic submissions endpoint to see available fields...');
    
    const basicUrl = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/prvc_submissions?$top=1`;
    console.log(`   URL: ${basicUrl}`);
    
    const basicResponse = await axios.get(basicUrl, {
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

    if (basicResponse.data.value && basicResponse.data.value.length > 0) {
      const submission = basicResponse.data.value[0];
      console.log('✅ Basic submissions endpoint working');
      console.log('   Available fields:');
      Object.keys(submission).forEach(key => {
        if (!key.startsWith('@')) {
          console.log(`     - ${key}: ${submission[key]}`);
        }
      });
    }
    
    // Now test with specific fields that we know exist
    console.log('\n2️⃣ Testing submissions with specific fields...');
    
    const specificUrl = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/prvc_submissions?$select=prvc_submissionid,prvc_name,prvc_organizationid&$top=5`;
    console.log(`   URL: ${specificUrl}`);
    
    const specificResponse = await axios.get(specificUrl, {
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

    if (specificResponse.data.value) {
      console.log(`✅ Specific fields endpoint working`);
      console.log(`   Found ${specificResponse.data.value.length} submissions`);
      if (specificResponse.data.value.length > 0) {
        console.log('   Sample submissions:');
        specificResponse.data.value.forEach((submission, index) => {
          console.log(`     ${index + 1}. ID: ${submission.prvc_submissionid}, Name: ${submission.prvc_name || 'No name'}, Organization: ${submission.prvc_organizationid || 'No org'}`);
        });
      }
    }
    
    console.log('\n🎉 Submissions endpoint test completed!');
    console.log('✅ We now know the correct field names to use');
    
  } catch (error) {
    console.error('❌ Submissions endpoint test failed:');
    console.error(`   Error: ${error.response?.data?.error?.message || error.message}`);
    if (error.response?.status) {
      console.error(`   Status: ${error.response.status}`);
    }
    if (error.response?.data) {
      console.error('   Full Error Response:');
      console.error(JSON.stringify(error.response.data, null, 2));
    }
  }
}

// Run the test
async function runTest() {
  try {
    await getAccessToken();
    await testSubmissionsEndpoint();
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

console.log('⏳ Starting submissions endpoint test...\n');
runTest();
