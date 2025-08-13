require('dotenv').config({ path: './config.env' });
const azureAuth = require('./services/azureAuth');

async function findBestOrganization() {
  console.log('🔍 Finding Best Organization with Data...');
  console.log('=========================================\n');

  try {
    // 1. Get all organizations
    console.log('1️⃣ Getting all organizations...');
    const orgsResult = await azureAuth.makeDataverseRequest('GET', 'accounts?$select=accountid,name,accountnumber,statecode,statuscode&$filter=statecode eq 0&$orderby=name');
    
    if (!orgsResult.value || orgsResult.value.length === 0) {
      console.log('❌ No organizations found');
      return;
    }

    console.log(`✅ Found ${orgsResult.value.length} organizations`);
    
    // 2. Analyze each organization
    const orgAnalysis = [];
    
    for (const org of orgsResult.value) {
      console.log(`\n📋 Analyzing organization: ${org.name} (${org.accountnumber})`);
      
      const analysis = {
        id: org.accountid,
        name: org.name,
        code: org.accountnumber,
        submissions: 0,
        contacts: 0,
        documentTypes: 0,
        totalScore: 0
      };

      // Check submissions for this organization
      try {
        const submissionsResult = await azureAuth.makeDataverseRequest('GET', `prvc_submissions?$filter=_prvc_account_value eq ${org.accountid}&$count=true`);
        analysis.submissions = submissionsResult['@odata.count'] || 0;
        console.log(`  📄 Submissions: ${analysis.submissions}`);
      } catch (error) {
        console.log(`  ❌ Error checking submissions: ${error.message}`);
      }

      // Check contacts (we'll use all contacts since they might not be directly linked)
      try {
        const contactsResult = await azureAuth.makeDataverseRequest('GET', 'contacts?$count=true');
        analysis.contacts = contactsResult['@odata.count'] || 0;
        console.log(`  👥 Contacts: ${analysis.contacts}`);
      } catch (error) {
        console.log(`  ❌ Error checking contacts: ${error.message}`);
      }

      // Check document types (global, not per organization)
      try {
        const docTypesResult = await azureAuth.makeDataverseRequest('GET', 'prvc_documenttypes?$count=true');
        analysis.documentTypes = docTypesResult['@odata.count'] || 0;
        console.log(`  📋 Document Types: ${analysis.documentTypes}`);
      } catch (error) {
        console.log(`  ❌ Error checking document types: ${error.message}`);
      }

      // Calculate score (prioritize submissions, then contacts, then document types)
      analysis.totalScore = (analysis.submissions * 10) + (analysis.contacts * 2) + analysis.documentTypes;
      
      orgAnalysis.push(analysis);
    }

    // 3. Sort by score and find the best organization
    orgAnalysis.sort((a, b) => b.totalScore - a.totalScore);
    
    console.log('\n🎯 ORGANIZATION ANALYSIS RESULTS');
    console.log('===============================');
    
    orgAnalysis.forEach((org, index) => {
      console.log(`\n${index + 1}. ${org.name} (${org.code})`);
      console.log(`   ID: ${org.id}`);
      console.log(`   Submissions: ${org.submissions}`);
      console.log(`   Contacts: ${org.contacts}`);
      console.log(`   Document Types: ${org.documentTypes}`);
      console.log(`   Total Score: ${org.totalScore}`);
    });

    // 4. Get detailed info about the best organization
    const bestOrg = orgAnalysis[0];
    console.log(`\n🏆 BEST ORGANIZATION: ${bestOrg.name}`);
    console.log('=====================================');
    console.log(`ID: ${bestOrg.id}`);
    console.log(`Name: ${bestOrg.name}`);
    console.log(`Code: ${bestOrg.code}`);
    
    // 5. Get sample submissions for this organization
    console.log('\n📄 Sample Submissions:');
    try {
      const submissionsResult = await azureAuth.makeDataverseRequest('GET', `prvc_submissions?$filter=_prvc_account_value eq ${bestOrg.id}&$select=prvc_submissionid,prvc_name,statuscode,createdon&$top=5`);
      
      if (submissionsResult.value && submissionsResult.value.length > 0) {
        submissionsResult.value.forEach((sub, index) => {
          console.log(`  ${index + 1}. ${sub.prvc_name} (Status: ${sub.statuscode}, Created: ${sub.createdon})`);
        });
      } else {
        console.log('  No submissions found for this organization');
      }
    } catch (error) {
      console.log(`  ❌ Error getting submissions: ${error.message}`);
    }

    // 6. Get sample contacts
    console.log('\n👥 Sample Contacts:');
    try {
      const contactsResult = await azureAuth.makeDataverseRequest('GET', 'contacts?$select=contactid,firstname,lastname,emailaddress1,statuscode&$top=5');
      
      if (contactsResult.value && contactsResult.value.length > 0) {
        contactsResult.value.forEach((contact, index) => {
          const fullName = `${contact.firstname || ''} ${contact.lastname || ''}`.trim() || 'No Name';
          console.log(`  ${index + 1}. ${fullName} (${contact.emailaddress1 || 'No Email'})`);
        });
      } else {
        console.log('  No contacts found');
      }
    } catch (error) {
      console.log(`  ❌ Error getting contacts: ${error.message}`);
    }

    // 7. Get document types
    console.log('\n📋 Document Types:');
    try {
      const docTypesResult = await azureAuth.makeDataverseRequest('GET', 'prvc_documenttypes?$select=prvc_documenttypeid,prvc_name,statuscode&$top=5');
      
      if (docTypesResult.value && docTypesResult.value.length > 0) {
        docTypesResult.value.forEach((docType, index) => {
          console.log(`  ${index + 1}. ${docType.prvc_name} (Status: ${docType.statuscode})`);
        });
      } else {
        console.log('  No document types found');
      }
    } catch (error) {
      console.log(`  ❌ Error getting document types: ${error.message}`);
    }

    console.log('\n📝 RECOMMENDATION:');
    console.log(`Use organization ID: ${bestOrg.id}`);
    console.log(`Organization Name: ${bestOrg.name}`);
    console.log(`Organization Code: ${bestOrg.code}`);
    
    return bestOrg;

  } catch (error) {
    console.error('❌ Error in analysis:', error);
    return null;
  }
}

// Run the analysis
findBestOrganization();
