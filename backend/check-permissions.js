require('dotenv').config({ path: './config.env' });
const azureAuth = require('./services/azureAuth');

async function checkPermissions() {
  try {
    console.log('🔍 Checking Application User permissions...');
    
    // 1. Test WhoAmI to get current user info
    console.log('\n1️⃣ Testing WhoAmI...');
    const whoAmI = await azureAuth.makeDataverseRequest('GET', 'WhoAmI()');
    console.log('✅ WhoAmI successful');
    console.log('   User ID:', whoAmI.UserId);
    console.log('   Business Unit ID:', whoAmI.BusinessUnitId);
    console.log('   Organization ID:', whoAmI.OrganizationId);
    
    // 2. Test access to standard entities
    console.log('\n2️⃣ Testing standard entities...');
    
    try {
      const accounts = await azureAuth.makeDataverseRequest('GET', 'accounts?$top=1');
      console.log('✅ ACCOUNTS: Accessible');
    } catch (error) {
      console.log('❌ ACCOUNTS: Not accessible -', error.message);
    }
    
    try {
      const contacts = await azureAuth.makeDataverseRequest('GET', 'contacts?$top=1');
      console.log('✅ CONTACTS: Accessible');
    } catch (error) {
      console.log('❌ CONTACTS: Not accessible -', error.message);
    }
    
    try {
      const submissions = await azureAuth.makeDataverseRequest('GET', 'prvc_submissions?$top=1');
      console.log('✅ PRVC_SUBMISSIONS: Accessible');
    } catch (error) {
      console.log('❌ PRVC_SUBMISSIONS: Not accessible -', error.message);
    }
    
    // 3. Test access to custom entities
    console.log('\n3️⃣ Testing custom entities...');
    
    try {
      const designees = await azureAuth.makeDataverseRequest('GET', 'prvc_designees?$top=1');
      console.log('✅ PRVC_DESIGNEES: Accessible');
    } catch (error) {
      console.log('❌ PRVC_DESIGNEES: Not accessible -', error.message);
      console.log('   Error details:', error.response?.data || error.message);
    }
    
    try {
      const annotations = await azureAuth.makeDataverseRequest('GET', 'annotations?$top=1');
      console.log('✅ ANNOTATIONS: Accessible');
    } catch (error) {
      console.log('❌ ANNOTATIONS: Not accessible -', error.message);
      console.log('   Error details:', error.response?.data || error.message);
    }
    
    // 4. Test metadata access
    console.log('\n4️⃣ Testing metadata access...');
    
    try {
      const entityMetadata = await azureAuth.makeDataverseRequest('GET', 'EntityDefinitions?$filter=LogicalName eq \'prvc_designee\'&$select=LogicalName,DisplayName,IsValidForAdvancedFind');
      console.log('✅ PRVC_DESIGNEE Metadata: Accessible');
      if (entityMetadata.value && entityMetadata.value.length > 0) {
        console.log('   Display Name:', entityMetadata.value[0].DisplayName?.UserLocalizedLabel?.Label);
        console.log('   Is Valid for Advanced Find:', entityMetadata.value[0].IsValidForAdvancedFind);
      }
    } catch (error) {
      console.log('❌ PRVC_DESIGNEE Metadata: Not accessible -', error.message);
    }
    
    // 5. Test security roles
    console.log('\n5️⃣ Testing security roles...');
    
    try {
      const securityRoles = await azureAuth.makeDataverseRequest('GET', 'roles?$select=name,roleid&$top=10');
      console.log('✅ Security Roles: Accessible');
      console.log('   Available roles:');
      securityRoles.value.forEach((role, index) => {
        console.log(`   ${index + 1}. ${role.name} (ID: ${role.roleid})`);
      });
    } catch (error) {
      console.log('❌ Security Roles: Not accessible -', error.message);
    }
    
    // 6. Test current user roles
    console.log('\n6️⃣ Testing current user roles...');
    
    try {
      const userRoles = await azureAuth.makeDataverseRequest('GET', `systemusers(${whoAmI.UserId})/systemuserroles_association?$select=roleid,name&$expand=roleid($select=name,roleid)`);
      console.log('✅ Current User Roles: Accessible');
      if (userRoles.value && userRoles.value.length > 0) {
        console.log('   User has roles:');
        userRoles.value.forEach((userRole, index) => {
          console.log(`   ${index + 1}. ${userRole.roleid?.name} (ID: ${userRole.roleid?.roleid})`);
        });
      } else {
        console.log('   User has no roles assigned');
      }
    } catch (error) {
      console.log('❌ Current User Roles: Not accessible -', error.message);
    }
    
    console.log('\n📋 SUMMARY:');
    console.log('===========');
    console.log('✅ Standard entities (accounts, contacts) should be accessible');
    console.log('❌ Custom entities (prvc_designees, annotations) may require additional permissions');
    console.log('🔧 Solution: Assign appropriate security roles to the Application User');
    
  } catch (error) {
    console.error('❌ Error checking permissions:', error);
  }
}

// Run the check
checkPermissions();
