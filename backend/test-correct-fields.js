require('dotenv').config({ path: './config.env' });
const azureAuth = require('./services/azureAuth');

async function testCorrectFields() {
  console.log('🔍 Testing Correct Field Names for Dataverse Tables...');
  console.log('=====================================================\n');

  // Define the correct field mappings based on our discovery
  const tableFields = {
    'contacts': [
      'contactid', 'firstname', 'lastname', 'emailaddress1', 'telephone1', 
      'jobtitle', 'statecode', 'statuscode', 'fullname', 'mobilephone',
      'address1_city', 'address1_stateorprovince', 'address1_country'
    ],
    'prvc_designees': [
      'prvc_designeeid', 'prvc_name', 'statecode', 'statuscode',
      '_prvc_organization_value', '_prvc_documenttype_value', '_prvc_contact_value'
    ],
    'prvc_documenttypes': [
      'prvc_documenttypeid', 'prvc_name', 'statecode', 'statuscode'
    ],
    'annotations': [
      'annotationid', 'subject', 'filename', 'filesize', 'mimetype',
      'objecttypecode', '_objectid_value', 'notetext', 'isdocument'
    ],
    'accounts': [
      'accountid', 'name', 'accountnumber', 'telephone1', 'emailaddress1',
      'statecode', 'statuscode', 'address1_city', 'address1_stateorprovince',
      'address1_country', 'websiteurl', 'description'
    ],
    'prvc_submissions': [
      'prvc_submissionid', 'prvc_name', 'statuscode', 'statecode',
      '_prvc_account_value', '_prvc_documenttype_value', '_prvc_primarycontact_value',
      'prvc_signeddate', 'prvc_submissionsource', 'prvc_designeesauthorized',
      'prvc_aianalysis', 'prvc_aiauditsupport', 'prvc_aiqualityreview',
      'prvc_aiexecution', 'createdon', 'modifiedon'
    ],
    'systemusers': [
      'systemuserid', 'firstname', 'lastname', 'fullname', 'internalemailaddress',
      'jobtitle', 'mobilephone', 'telephone1', 'isdisabled', 'islicensed',
      'accessmode', 'domainname', 'windowsliveid'
    ]
  };

  const results = {};

  for (const [table, fields] of Object.entries(tableFields)) {
    console.log(`\n📋 Testing table: ${table}`);
    console.log('─'.repeat(50));
    
    try {
      // Test with correct fields
      const fieldsQuery = fields.join(',');
      const result = await azureAuth.makeDataverseRequest('GET', `${table}?$top=3&$select=${fieldsQuery}`);
      
      if (result.value && result.value.length > 0) {
        console.log(`✅ Found ${result.value.length} record(s)`);
        console.log('📊 Available fields:');
        
        const sampleRecord = result.value[0];
        const availableFields = {};
        
        fields.forEach(field => {
          if (sampleRecord.hasOwnProperty(field)) {
            availableFields[field] = sampleRecord[field];
            console.log(`  ✅ ${field}: ${sampleRecord[field]}`);
          } else {
            console.log(`  ❌ ${field}: NOT FOUND`);
          }
        });
        
        results[table] = {
          success: true,
          recordCount: result.value.length,
          availableFields: availableFields,
          sampleRecord: sampleRecord
        };
      } else {
        console.log('⚠️ No records found');
        results[table] = { success: false, error: 'No records found' };
      }

    } catch (error) {
      console.log(`❌ Error testing ${table}:`);
      if (error.response) {
        console.log(`  Status: ${error.response.status}`);
        console.log(`  Error: ${JSON.stringify(error.response.data, null, 2)}`);
      } else {
        console.log(`  Error: ${error.message}`);
      }
      results[table] = { success: false, error: error.message };
    }
  }

  // Summary and mapping recommendations
  console.log('\n🎯 FIELD MAPPING SUMMARY');
  console.log('========================');
  
  for (const [table, result] of Object.entries(results)) {
    if (result.success) {
      console.log(`\n📋 ${table.toUpperCase()}:`);
      console.log(`  Records: ${result.recordCount}`);
      console.log(`  Available fields: ${Object.keys(result.availableFields).length}/${Object.keys(tableFields[table]).length}`);
      
      // Show key mappings for frontend
      switch (table) {
        case 'contacts':
          console.log('  🔗 Frontend mapping:');
          console.log('    - id: contactid');
          console.log('    - firstName: firstname');
          console.log('    - lastName: lastname');
          console.log('    - email: emailaddress1');
          console.log('    - phone: telephone1');
          console.log('    - jobTitle: jobtitle');
          console.log('    - status: statuscode (1=active, 2=inactive)');
          break;
          
        case 'prvc_submissions':
          console.log('  🔗 Frontend mapping:');
          console.log('    - id: prvc_submissionid');
          console.log('    - title: prvc_name');
          console.log('    - status: statuscode');
          console.log('    - organizationId: _prvc_account_value');
          console.log('    - documentTypeId: _prvc_documenttype_value');
          console.log('    - signedDate: prvc_signeddate');
          console.log('    - createdDate: createdon');
          break;
          
        case 'prvc_documenttypes':
          console.log('  🔗 Frontend mapping:');
          console.log('    - id: prvc_documenttypeid');
          console.log('    - name: prvc_name');
          console.log('    - status: statuscode');
          break;
          
        case 'accounts':
          console.log('  🔗 Frontend mapping:');
          console.log('    - id: accountid');
          console.log('    - name: name');
          console.log('    - code: accountnumber');
          console.log('    - phone: telephone1');
          console.log('    - email: emailaddress1');
          console.log('    - status: statuscode');
          break;
      }
    }
  }

  console.log('\n📝 RECOMMENDATIONS:');
  console.log('1. Update backend routes to use correct field names');
  console.log('2. Map statuscode values (1=active, 2=inactive)');
  console.log('3. Handle relationship fields (_prvc_account_value, etc.)');
  console.log('4. Use annotations table for file attachments');
  console.log('5. Consider using systemusers for user management');
}

// Run the tests
testCorrectFields();
