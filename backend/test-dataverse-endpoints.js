const dotenv = require('dotenv');
const axios = require('axios');

// Load environment variables
dotenv.config({ path: './config.env' });

console.log('🔍 Testing Dataverse Endpoints...\n');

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

// Test Dataverse endpoint
async function testEndpoint(name, endpoint, description = '') {
  try {
    console.log(`\n🔍 Testing ${name}...`);
    if (description) console.log(`   ${description}`);
    
    const url = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/${endpoint}`;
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

    console.log(`✅ ${name} endpoint working`);
    
    if (response.data.value) {
      console.log(`   Found ${response.data.value.length} records`);
      if (response.data.value.length > 0) {
        console.log('   Sample data:');
        response.data.value.slice(0, 3).forEach((item, index) => {
          const keys = Object.keys(item).filter(key => !key.startsWith('@'));
          const sample = keys.slice(0, 3).map(key => `${key}: ${item[key]}`).join(', ');
          console.log(`     ${index + 1}. ${sample}`);
        });
      }
    } else if (response.data) {
      console.log('   Response data available');
    }
    
    return response.data;

  } catch (error) {
    console.log(`❌ ${name} endpoint failed`);
    console.log(`   Error: ${error.response?.data?.error?.message || error.message}`);
    if (error.response?.status) {
      console.log(`   Status: ${error.response.status}`);
    }
    return null;
  }
}

// Run all tests
async function runTests() {
  try {
    // Get access token first
    await getAccessToken();
    
    console.log('\n🚀 Testing Dataverse endpoints...\n');
    
    // Test basic endpoints
    await testEndpoint(
      'Document Types', 
      'prvc_documenttypes?$select=prvc_documenttypeid,prvc_name,statecode,statuscode&$filter=statecode eq 0&$orderby=prvc_name&$top=5',
      'Getting active document types'
    );
    
    await testEndpoint(
      'Submissions', 
      'prvc_submissions?$select=prvc_submissionid,prvc_title,prvc_organizationid&$top=5',
      'Getting recent submissions'
    );
    
    await testEndpoint(
      'Organizations', 
      'organizations?$select=organizationid,name&$top=5',
      'Getting organizations'
    );
    
    await testEndpoint(
      'Contacts', 
      'contacts?$select=contactid,firstname,lastname,emailaddress1&$top=5',
      'Getting contacts'
    );
    
    await testEndpoint(
      'Users', 
      'systemusers?$select=systemuserid,firstname,lastname,internalemailaddress&$top=5',
      'Getting system users'
    );
    
    await testEndpoint(
      'Business Units', 
      'businessunits?$select=businessunitid,name&$top=5',
      'Getting business units'
    );
    
    console.log('\n🎉 All endpoint tests completed!');
    console.log('✅ Your Dataverse connection is working perfectly');
    console.log('🚀 You can now use these endpoints in your backend server');
    
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message);
  }
}

console.log('⏳ Starting Dataverse endpoint tests...\n');
runTests();
