require('dotenv').config({ path: './config.env' });
const azureAuth = require('./services/azureAuth');

async function testDataverseTables() {
  console.log('🔍 Testing Dataverse Tables Structure...');
  console.log('==========================================\n');

  const tables = [
    'contacts',
    'prvc_designees', // Note: corrected from prvc_designee
    'prvc_documenttypes', // Note: corrected from prvc_documenttype
    'annotations',
    'accounts',
    'prvc_submissions', // Note: corrected from prvc_submission
    'systemusers' // Note: corrected from systemuser
  ];

  for (const table of tables) {
    console.log(`\n📋 Testing table: ${table}`);
    console.log('─'.repeat(50));
    
    try {
      // Test 1: Get first record to see structure
      console.log(`1️⃣ Getting first record from ${table}...`);
      const firstRecord = await azureAuth.makeDataverseRequest('GET', `${table}?$top=1&$select=*`);
      
      if (firstRecord.value && firstRecord.value.length > 0) {
        console.log(`✅ Found ${firstRecord.value.length} record(s)`);
        console.log('📊 Sample record structure:');
        console.log(JSON.stringify(firstRecord.value[0], null, 2));
      } else {
        console.log('⚠️ No records found in table');
      }

      // Test 2: Get count of records
      console.log(`\n2️⃣ Getting count of ${table}...`);
      const countResult = await azureAuth.makeDataverseRequest('GET', `${table}?$count=true`);
      console.log(`📊 Total records: ${countResult['@odata.count'] || 'Unknown'}`);

      // Test 3: Get specific fields that might be relevant
      console.log(`\n3️⃣ Testing specific fields for ${table}...`);
      
      // Common fields to test based on table name
      let testFields = [];
      switch (table) {
        case 'contacts':
          testFields = ['contactid', 'firstname', 'lastname', 'emailaddress1', 'telephone1', 'jobtitle', 'statecode', 'statuscode'];
          break;
        case 'prvc_designees':
          testFields = ['prvc_designeeid', 'prvc_name', 'prvc_email', 'prvc_phone', 'statecode', 'statuscode'];
          break;
        case 'prvc_documenttypes':
          testFields = ['prvc_documenttypeid', 'prvc_name', 'prvc_description', 'prvc_code', 'statecode', 'statuscode'];
          break;
        case 'annotations':
          testFields = ['annotationid', 'subject', 'filename', 'filesize', 'statecode', 'statuscode'];
          break;
        case 'accounts':
          testFields = ['accountid', 'name', 'accountnumber', 'telephone1', 'emailaddress1', 'statecode', 'statuscode'];
          break;
        case 'prvc_submissions':
          testFields = ['prvc_submissionid', 'prvc_name', 'prvc_title', 'prvc_fiscalyear', 'prvc_status', 'statecode', 'statuscode'];
          break;
        case 'systemusers':
          testFields = ['systemuserid', 'firstname', 'lastname', 'internalemailaddress', 'statecode', 'statuscode'];
          break;
      }

      if (testFields.length > 0) {
        const fieldsQuery = testFields.join(',');
        const specificFieldsResult = await azureAuth.makeDataverseRequest('GET', `${table}?$top=1&$select=${fieldsQuery}`);
        
        if (specificFieldsResult.value && specificFieldsResult.value.length > 0) {
          console.log('📊 Available fields:');
          const record = specificFieldsResult.value[0];
          Object.keys(record).forEach(key => {
            console.log(`  - ${key}: ${record[key]}`);
          });
        }
      }

    } catch (error) {
      console.log(`❌ Error testing ${table}:`);
      if (error.response) {
        console.log(`  Status: ${error.response.status}`);
        console.log(`  Error: ${JSON.stringify(error.response.data, null, 2)}`);
      } else {
        console.log(`  Error: ${error.message}`);
      }
    }
  }

  console.log('\n🎉 Dataverse tables testing completed!');
  console.log('📝 Next steps:');
  console.log('  1. Review the field mappings above');
  console.log('  2. Update backend routes to use correct field names');
  console.log('  3. Update frontend to match Dataverse data structure');
}

// Run the tests
testDataverseTables();
