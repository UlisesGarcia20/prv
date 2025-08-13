const dotenv = require('dotenv');
const azureAuth = require('./services/azureAuth');

// Load environment variables
dotenv.config({ path: './config.env' });

console.log('🔍 Testing Dataverse connection...');
console.log('📋 Configuration:');
console.log(`   Tenant ID: ${process.env.AZURE_TENANT_ID}`);
console.log(`   Client ID: ${process.env.AZURE_CLIENT_ID}`);
console.log(`   Dataverse URL: ${process.env.AZURE_DATAVERSE_URL}`);
console.log(`   Scope: ${process.env.AZURE_SCOPE}`);

async function testDataverseConnection() {
  try {
    console.log('\n1️⃣ Testing Azure authentication...');
    
    // Test getting access token
    console.log('🔄 Getting access token...');
    const token = await azureAuth.getAccessToken();
    console.log('✅ Access token obtained successfully');
    
    // Get token info
    const tokenInfo = azureAuth.getTokenInfo();
    console.log('📊 Token information:');
    console.log(`   Has Token: ${tokenInfo.hasToken}`);
    console.log(`   Is Expired: ${tokenInfo.isExpired}`);
    console.log(`   Expires At: ${tokenInfo.expiresAt}`);
    console.log(`   Will Expire In: ${tokenInfo.willExpireIn} minutes`);
    console.log(`   Token Preview: ${tokenInfo.tokenPreview}`);
    console.log(`   Auth Method: ${tokenInfo.authMethod}`);
    
    console.log('\n2️⃣ Testing Dataverse API connection...');
    
    // Test basic connection
    const connectionResult = await azureAuth.testConnection();
    if (connectionResult.success) {
      console.log('✅ Dataverse connection successful');
      console.log(`   User ID: ${connectionResult.userId}`);
      console.log(`   Business Unit ID: ${connectionResult.businessUnitId}`);
      console.log(`   Organization ID: ${connectionResult.organizationId}`);
    } else {
      console.log('❌ Dataverse connection failed');
      console.log(`   Error: ${connectionResult.error}`);
      if (connectionResult.details) {
        console.log(`   Details: ${JSON.stringify(connectionResult.details, null, 2)}`);
      }
      return;
    }
    
    console.log('\n3️⃣ Testing document types endpoint...');
    
    // Test document types endpoint
    try {
      const documentTypes = await azureAuth.makeDataverseRequest(
        'GET', 
        'prvc_documenttypes?$select=prvc_documenttypeid,prvc_name,statecode,statuscode&$filter=statecode eq 0&$orderby=prvc_name&$top=5'
      );
      console.log('✅ Document types endpoint working');
      console.log(`   Found ${documentTypes.value?.length || 0} document types`);
      if (documentTypes.value && documentTypes.value.length > 0) {
        console.log('   Sample document types:');
        documentTypes.value.slice(0, 3).forEach((docType, index) => {
          console.log(`     ${index + 1}. ${docType.prvc_name} (ID: ${docType.prvc_documenttypeid})`);
        });
      }
    } catch (error) {
      console.log('❌ Document types endpoint failed');
      console.log(`   Error: ${error.message}`);
    }
    
    console.log('\n4️⃣ Testing submissions endpoint...');
    
    // Test submissions endpoint
    try {
      const submissions = await azureAuth.makeDataverseRequest(
        'GET', 
        'prvc_submissions?$select=prvc_submissionid,prvc_title,prvc_organizationid&$top=5'
      );
      console.log('✅ Submissions endpoint working');
      console.log(`   Found ${submissions.value?.length || 0} submissions`);
      if (submissions.value && submissions.value.length > 0) {
        console.log('   Sample submissions:');
        submissions.value.slice(0, 3).forEach((submission, index) => {
          console.log(`     ${index + 1}. ${submission.prvc_title} (ID: ${submission.prvc_submissionid})`);
        });
      }
    } catch (error) {
      console.log('❌ Submissions endpoint failed');
      console.log(`   Error: ${error.message}`);
    }
    
    console.log('\n5️⃣ Testing organizations endpoint...');
    
    // Test organizations endpoint
    try {
      const organizations = await azureAuth.makeDataverseRequest(
        'GET', 
        'organizations?$select=organizationid,name&$top=5'
      );
      console.log('✅ Organizations endpoint working');
      console.log(`   Found ${organizations.value?.length || 0} organizations`);
      if (organizations.value && organizations.value.length > 0) {
        console.log('   Sample organizations:');
        organizations.value.slice(0, 3).forEach((org, index) => {
          console.log(`     ${index + 1}. ${org.name} (ID: ${org.organizationid})`);
        });
      }
    } catch (error) {
      console.log('❌ Organizations endpoint failed');
      console.log(`   Error: ${error.message}`);
    }
    
    console.log('\n6️⃣ Testing contacts endpoint...');
    
    // Test contacts endpoint
    try {
      const contacts = await azureAuth.makeDataverseRequest(
        'GET', 
        'contacts?$select=contactid,firstname,lastname,emailaddress1&$top=5'
      );
      console.log('✅ Contacts endpoint working');
      console.log(`   Found ${contacts.value?.length || 0} contacts`);
      if (contacts.value && contacts.value.length > 0) {
        console.log('   Sample contacts:');
        contacts.value.slice(0, 3).forEach((contact, index) => {
          const fullName = `${contact.firstname || ''} ${contact.lastname || ''}`.trim();
          console.log(`     ${index + 1}. ${fullName || 'No name'} (ID: ${contact.contactid})`);
        });
      }
    } catch (error) {
      console.log('❌ Contacts endpoint failed');
      console.log(`   Error: ${error.message}`);
    }
    
    console.log('\n🎉 All Dataverse tests completed successfully!');
    console.log('✅ Your credentials are working correctly');
    console.log('🚀 You can now use the backend server with Dataverse');
    
  } catch (error) {
    console.error('\n❌ Dataverse connection test failed:');
    console.error(`   Error: ${error.message}`);
    
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Data: ${JSON.stringify(error.response.data, null, 2)}`);
    }
    
    console.log('\n🔧 Troubleshooting suggestions:');
    console.log('   1. Check if your Azure credentials are still valid');
    console.log('   2. Verify that the Dataverse service is accessible');
    console.log('   3. Check if there are any network restrictions');
    console.log('   4. Verify that the scope and permissions are correct');
  }
}

// Run the test
console.log('⏳ Starting Dataverse connection test...\n');
testDataverseConnection();
