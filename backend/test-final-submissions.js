const dotenv = require('dotenv');
const axios = require('axios');

// Load environment variables
dotenv.config({ path: './config.env' });

console.log('🔍 Testing Final Submissions Endpoint with Correct Fields...\n');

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

// Test submissions endpoint with correct fields
async function testFinalSubmissionsEndpoint() {
  try {
    console.log('🔍 Testing Submissions endpoint with correct fields...\n');
    
    // Based on our previous test, we know these fields exist:
    const correctFields = [
      'prvc_submissionid',
      'prvc_documenttypeid',
      'statecode',
      'versionnumber',
      'modifiedon',
      'prvc_aianalysis',
      'prvc_aiexecution'
    ];
    
    console.log('1️⃣ Testing submissions with known correct fields...');
    
    const selectClause = correctFields.join(',');
    const url = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/prvc_submissions?$select=${selectClause}&$top=5`;
    console.log(`   URL: ${url}`);
    
    const response = await axios.get(url, {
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

    if (response.data.value) {
      console.log(`✅ Submissions endpoint working with correct fields!`);
      console.log(`   Found ${response.data.value.length} submissions`);
      
      if (response.data.value.length > 0) {
        console.log('\n   Sample submissions:');
        response.data.value.forEach((submission, index) => {
          console.log(`\n     ${index + 1}. Submission Details:`);
          console.log(`        ID: ${submission.prvc_submissionid}`);
          console.log(`        Document Type ID: ${submission.prvc_documenttypeid}`);
          console.log(`        State: ${submission.statecode === 0 ? 'Active' : 'Inactive'}`);
          console.log(`        Version: ${submission.versionnumber}`);
          console.log(`        Modified: ${submission.modifiedon}`);
          console.log(`        AI Analysis: ${submission.prvc_aianalysis ? 'Yes' : 'No'}`);
          if (submission.prvc_aiexecution) {
            console.log(`        AI Execution: ${submission.prvc_aiexecution}`);
          }
        });
      }
    }
    
    console.log('\n🎉 Final submissions test completed!');
    console.log('✅ We now have the working endpoint configuration');
    console.log('🚀 This can be used in your backend server');
    
  } catch (error) {
    console.error('❌ Final submissions test failed:');
    console.error(`   Error: ${error.response?.data?.error?.message || error.message}`);
    if (error.response?.status) {
      console.error(`   Status: ${error.response.status}`);
    }
  }
}

// Run the test
async function runTest() {
  try {
    await getAccessToken();
    await testFinalSubmissionsEndpoint();
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

console.log('⏳ Starting final submissions test...\n');
runTest();
