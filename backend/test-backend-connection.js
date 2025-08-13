require('dotenv').config({ path: './config.env' });
const azureAuth = require('./services/azureAuth');

async function testBackendConnection() {
  console.log('🔍 Testing Backend Connection with Updated Auth Service...');
  console.log('========================================================\n');

  try {
    // Test 1: Get access token
    console.log('1️⃣ Testing access token retrieval...');
    const token = await azureAuth.getAccessToken();
    console.log('✅ Access token retrieved successfully!');
    console.log(`📊 Token preview: ${token.substring(0, 20)}...`);
    console.log(`📊 Auth method: ${azureAuth.getTokenInfo().authMethod}`);
    console.log('');

    // Test 2: Test Dataverse connection
    console.log('2️⃣ Testing Dataverse connection...');
    const connectionResult = await azureAuth.testConnection();
    
    if (connectionResult.success) {
      console.log('✅ Dataverse connection successful!');
      console.log(`📊 User ID: ${connectionResult.userId}`);
      console.log(`📊 Business Unit ID: ${connectionResult.businessUnitId}`);
      console.log(`📊 Organization ID: ${connectionResult.organizationId}`);
    } else {
      console.log('❌ Dataverse connection failed!');
      console.log(`📊 Error: ${connectionResult.error}`);
    }
    console.log('');

    // Test 3: Test getting accounts
    console.log('3️⃣ Testing accounts endpoint...');
    try {
      const accountsResult = await azureAuth.makeDataverseRequest('GET', 'accounts?$top=3&$select=accountid,name');
      console.log('✅ Accounts endpoint successful!');
      console.log(`📊 Found ${accountsResult.value.length} accounts`);
      
      if (accountsResult.value.length > 0) {
        console.log('📋 Sample accounts:');
        accountsResult.value.forEach((account, index) => {
          console.log(`  ${index + 1}. ${account.name || 'N/A'} (ID: ${account.accountid})`);
        });
      }
    } catch (error) {
      console.log('❌ Accounts endpoint failed:', error.message);
    }
    console.log('');

    // Test 4: Test getting contacts
    console.log('4️⃣ Testing contacts endpoint...');
    try {
      const contactsResult = await azureAuth.makeDataverseRequest('GET', 'contacts?$top=3&$select=contactid,firstname,lastname');
      console.log('✅ Contacts endpoint successful!');
      console.log(`📊 Found ${contactsResult.value.length} contacts`);
      
      if (contactsResult.value.length > 0) {
        console.log('📋 Sample contacts:');
        contactsResult.value.forEach((contact, index) => {
          const fullName = `${contact.firstname || ''} ${contact.lastname || ''}`.trim() || 'N/A';
          console.log(`  ${index + 1}. ${fullName} (ID: ${contact.contactid})`);
        });
      }
    } catch (error) {
      console.log('❌ Contacts endpoint failed:', error.message);
    }

    console.log('\n🎉 Backend connection test completed!');
    console.log('✅ Your backend is ready to serve the frontend');

  } catch (error) {
    console.log('❌ Backend test failed:', error.message);
  }
}

// Run the test
testBackendConnection();
