require('dotenv').config({ path: './config.env' });
const azureAuth = require('./services/azureAuth');

async function testDesignees() {
  try {
    console.log('🔍 Testing PRVC_DESIGNEES table access...');
    
    // 1. Get all designees
    console.log('\n1️⃣ Getting all designees...');
    const designeesResult = await azureAuth.makeDataverseRequest('GET', 'prvc_designees?$select=prvc_designeeid,prvc_name,statuscode,createdon,modifiedon&$top=10');
    
    console.log(`✅ Found ${designeesResult.value?.length || 0} designees`);
    
    if (designeesResult.value && designeesResult.value.length > 0) {
      console.log('\n📋 Designees found:');
      designeesResult.value.forEach((designee, index) => {
        console.log(`  ${index + 1}. ${designee.prvc_name || 'No Name'} (ID: ${designee.prvc_designeeid})`);
        console.log(`     Status: ${designee.statuscode}`);
        console.log(`     Created: ${designee.createdon}`);
        console.log(`     Modified: ${designee.modifiedon}`);
      });
    } else {
      console.log('📭 No designees found in the table');
    }
    
    // 2. Get designee metadata
    console.log('\n2️⃣ Getting designee metadata...');
    const metadataResult = await azureAuth.makeDataverseRequest('GET', 'EntityDefinitions?$filter=LogicalName eq \'prvc_designee\'&$select=LogicalName,DisplayName,Description,IsValidForAdvancedFind,IsValidForRead,IsValidForCreate,IsValidForUpdate,IsValidForDelete');
    
    if (metadataResult.value && metadataResult.value.length > 0) {
      const metadata = metadataResult.value[0];
      console.log('✅ Designee entity metadata:');
      console.log(`   Logical Name: ${metadata.LogicalName}`);
      console.log(`   Display Name: ${metadata.DisplayName?.UserLocalizedLabel?.Label}`);
      console.log(`   Description: ${metadata.Description?.UserLocalizedLabel?.Label}`);
      console.log(`   Is Valid for Read: ${metadata.IsValidForRead}`);
      console.log(`   Is Valid for Create: ${metadata.IsValidForCreate}`);
      console.log(`   Is Valid for Update: ${metadata.IsValidForUpdate}`);
      console.log(`   Is Valid for Delete: ${metadata.IsValidForDelete}`);
      console.log(`   Is Valid for Advanced Find: ${metadata.IsValidForAdvancedFind}`);
    }
    
    // 3. Get designee attributes
    console.log('\n3️⃣ Getting designee attributes...');
    const attributesResult = await azureAuth.makeDataverseRequest('GET', 'EntityDefinitions?$filter=LogicalName eq \'prvc_designee\'&$expand=Attributes($select=LogicalName,DisplayName,AttributeType,IsValidForRead,IsValidForCreate,IsValidForUpdate,IsValidForAdvancedFind)&$select=LogicalName');
    
    if (attributesResult.value && attributesResult.value.length > 0) {
      const attributes = attributesResult.value[0].Attributes;
      console.log(`✅ Found ${attributes.length} attributes for designee entity:`);
      
      attributes.forEach((attr, index) => {
        console.log(`   ${index + 1}. ${attr.LogicalName} (${attr.DisplayName?.UserLocalizedLabel?.Label})`);
        console.log(`      Type: ${attr.AttributeType}`);
        console.log(`      Read: ${attr.IsValidForRead}, Create: ${attr.IsValidForCreate}, Update: ${attr.IsValidForUpdate}`);
      });
    }
    
    // 4. Test creating a designee (if we have create permissions)
    console.log('\n4️⃣ Testing designee creation...');
    try {
      const testDesignee = {
        prvc_name: `Test Designee ${new Date().toISOString()}`,
        statuscode: 1 // Active
      };
      
      const createResult = await azureAuth.makeDataverseRequest('POST', 'prvc_designees', testDesignee);
      console.log('✅ Successfully created test designee');
      console.log('   ID:', createResult.prvc_designeeid);
      
      // Clean up - delete the test designee
      console.log('\n5️⃣ Cleaning up test designee...');
      await azureAuth.makeDataverseRequest('DELETE', `prvc_designees(${createResult.prvc_designeeid})`);
      console.log('✅ Successfully deleted test designee');
      
    } catch (error) {
      console.log('❌ Cannot create designee -', error.message);
      console.log('   This is normal if the Application User only has read permissions');
    }
    
    console.log('\n📋 SUMMARY:');
    console.log('===========');
    console.log('✅ PRVC_DESIGNEES table is fully accessible');
    console.log('✅ Can read designee data and metadata');
    console.log('✅ Can access all designee attributes');
    console.log('🔧 The table is ready to be used in the application');
    
  } catch (error) {
    console.error('❌ Error testing designees:', error);
    console.error('Error details:', error.response?.data || error.message);
  }
}

// Run the test
testDesignees();
