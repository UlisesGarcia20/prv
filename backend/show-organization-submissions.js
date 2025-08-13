const dotenv = require('dotenv');
const axios = require('axios');

// Load environment variables
dotenv.config({ path: './config.env' });

console.log('🔍 Showing Submissions by Organization...\n');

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

// Get all organizations
async function getOrganizations() {
  try {
    console.log('1️⃣ Getting all organizations...');
    
    const url = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/accounts?$select=accountid,name,statecode&$filter=statecode eq 0&$orderby=name`;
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
      console.log(`✅ Found ${response.data.value.length} organizations:`);
      response.data.value.forEach((org, index) => {
        console.log(`   ${index + 1}. ${org.name} (ID: ${org.accountid})`);
      });
      return response.data.value;
    }
    
    return [];
  } catch (error) {
    console.error('❌ Failed to get organizations:', error.message);
    return [];
  }
}

// Get submissions for a specific organization
async function getSubmissionsByOrganization(organizationId, organizationName) {
  try {
    console.log(`\n2️⃣ Getting submissions for organization: ${organizationName}`);
    console.log(`   Organization ID: ${organizationId}`);
    
    // First, let's get the organization details
    const orgUrl = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/accounts(${organizationId})?$select=accountid,name,address1_city,address1_stateorprovince`;
    const orgResponse = await axios.get(orgUrl, {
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

    if (orgResponse.data) {
      const org = orgResponse.data;
      console.log(`   Organization Details:`);
      console.log(`     Name: ${org.name}`);
      console.log(`     City: ${org.address1_city || 'N/A'}`);
      console.log(`     State: ${org.address1_stateorprovince || 'N/A'}`);
    }
    
    // Now get submissions for this organization
    const submissionsUrl = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/prvc_submissions?$select=prvc_submissionid,prvc_name,statuscode,statecode,_prvc_account_value,_prvc_documenttype_value,prvc_aianalysis,createdon,modifiedon&$filter=_prvc_account_value eq ${organizationId}&$orderby=createdon desc`;
    console.log(`   Submissions URL: ${submissionsUrl}`);
    
    const submissionsResponse = await axios.get(submissionsUrl, {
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

    if (submissionsResponse.data.value) {
      console.log(`   ✅ Found ${submissionsResponse.data.value.length} submissions:`);
      
      if (submissionsResponse.data.value.length === 0) {
        console.log('   📝 No submissions found for this organization');
        return [];
      }
      
      // Get document types for better display
      const documentTypes = await getDocumentTypes();
      
      submissionsResponse.data.value.forEach((submission, index) => {
        const docType = documentTypes.find(dt => dt.prvc_documenttypeid === submission._prvc_documenttype_value);
        const docTypeName = docType ? docType.prvc_name : 'Unknown Document Type';
        
        console.log(`\n     ${index + 1}. Submission Details:`);
        console.log(`        ID: ${submission.prvc_submissionid}`);
        console.log(`        Name: ${submission.prvc_name || 'No name'}`);
        console.log(`        Document Type: ${docTypeName}`);
        console.log(`        Status Code: ${submission.statuscode}`);
        console.log(`        State: ${submission.statecode === 0 ? 'Active' : 'Inactive'}`);
        console.log(`        AI Analysis: ${submission.prvc_aianalysis ? 'Yes' : 'No'}`);
        console.log(`        Created: ${submission.createdon}`);
        console.log(`        Modified: ${submission.modifiedon}`);
        
        // Get file information for this submission
        getFileInfoForSubmission(submission.prvc_submissionid);
      });
      
      return submissionsResponse.data.value;
    }
    
    return [];
  } catch (error) {
    console.error(`❌ Failed to get submissions for organization ${organizationName}:`, error.message);
    return [];
  }
}

// Get file information for a submission
async function getFileInfoForSubmission(submissionId) {
  try {
    const annotationsUrl = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/annotations?$filter=_objectid_value eq ${submissionId} and isdocument eq true&$select=annotationid,subject,filename,filesize,isdocument,createdon&$orderby=createdon desc&$top=1`;
    
    const response = await axios.get(annotationsUrl, {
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

    if (response.data.value && response.data.value.length > 0) {
      const annotation = response.data.value[0];
      console.log(`        📎 File: ${annotation.filename || 'No filename'} (${annotation.filesize || 0} bytes)`);
      console.log(`        📅 File Created: ${annotation.createdon}`);
    } else {
      console.log(`        📎 File: No file attached`);
    }
  } catch (error) {
    console.log(`        📎 File: Error getting file info`);
  }
}

// Get document types
async function getDocumentTypes() {
  try {
    const url = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/prvc_documenttypes?$select=prvc_documenttypeid,prvc_name&$filter=statecode eq 0`;
    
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

    return response.data.value || [];
  } catch (error) {
    console.error('❌ Failed to get document types:', error.message);
    return [];
  }
}

// Show submissions for a specific organization ID (hardcoded in frontend)
async function showHardcodedOrganizationSubmissions() {
  try {
    console.log('3️⃣ Checking hardcoded organization ID from frontend...');
    
    // This is the ID hardcoded in the frontend
    const hardcodedOrgId = '81ccf32b-615f-f011-bec3-0022480b413d';
    console.log(`   Hardcoded Organization ID: ${hardcodedOrgId}`);
    
    // Try to get this specific organization
    try {
      const orgUrl = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/accounts(${hardcodedOrgId})?$select=accountid,name`;
      const orgResponse = await axios.get(orgUrl, {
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

      if (orgResponse.data) {
        console.log(`   ✅ Found hardcoded organization: ${orgResponse.data.name}`);
        await getSubmissionsByOrganization(hardcodedOrgId, orgResponse.data.name);
      }
    } catch (error) {
      console.log(`   ❌ Hardcoded organization not found: ${error.message}`);
      console.log(`   🔍 This might be why the frontend shows no submissions`);
    }
    
  } catch (error) {
    console.error('❌ Error checking hardcoded organization:', error.message);
  }
}

// Run the analysis
async function runAnalysis() {
  try {
    await getAccessToken();
    
    // Get all organizations first
    const organizations = await getOrganizations();
    
    if (organizations.length > 0) {
      // Show submissions for the first organization as an example
      const firstOrg = organizations[0];
      await getSubmissionsByOrganization(firstOrg.accountid, firstOrg.name);
      
      // Also check the hardcoded organization from frontend
      await showHardcodedOrganizationSubmissions();
    }
    
    console.log('\n🎉 Organization submissions analysis completed!');
    console.log('✅ You now have a complete view of submissions by organization');
    
  } catch (error) {
    console.error('❌ Analysis failed:', error.message);
  }
}

console.log('⏳ Starting organization submissions analysis...\n');
runAnalysis();
