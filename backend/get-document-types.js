require('dotenv').config({ path: './config.env' });
const azureAuth = require('./services/azureAuth');

async function getDocumentTypes() {
  console.log('🔍 Getting All Document Types from Dataverse...');
  console.log('==============================================\n');

  try {
    const result = await azureAuth.makeDataverseRequest('GET', 'prvc_documenttypes?$select=prvc_documenttypeid,prvc_name,statecode,statuscode&$filter=statecode eq 0&$orderby=prvc_name');
    
    if (result.value && result.value.length > 0) {
      console.log(`✅ Found ${result.value.length} document types:\n`);
      
      result.value.forEach((docType, index) => {
        console.log(`${index + 1}. ${docType.prvc_name}`);
        console.log(`   ID: ${docType.prvc_documenttypeid}`);
        console.log(`   Status: ${docType.statuscode === 1 ? 'Active' : 'Inactive'}`);
        console.log('');
      });
      
      return result.value;
    } else {
      console.log('❌ No document types found');
      return [];
    }
  } catch (error) {
    console.error('❌ Error getting document types:', error);
    return [];
  }
}

// Run the script
getDocumentTypes();
