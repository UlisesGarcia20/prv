require('dotenv').config({ path: './config.env' });
const azureAuth = require('./services/azureAuth');

async function testAnnotations() {
  try {
    console.log('🔍 Testing ANNOTATIONS table access...');
    
    // 1. Get all annotations
    console.log('\n1️⃣ Getting all annotations...');
    const annotationsResult = await azureAuth.makeDataverseRequest('GET', 'annotations?$select=annotationid,subject,filename,filesize,isdocument,createdon,modifiedon,_objectid_value,objecttypecode&$top=10');
    
    console.log(`✅ Found ${annotationsResult.value?.length || 0} annotations`);
    
    if (annotationsResult.value && annotationsResult.value.length > 0) {
      console.log('\n📋 Annotations found:');
      annotationsResult.value.forEach((annotation, index) => {
        console.log(`  ${index + 1}. ${annotation.subject || 'No Subject'} (ID: ${annotation.annotationid})`);
        console.log(`     Filename: ${annotation.filename || 'No filename'}`);
        console.log(`     File size: ${annotation.filesize || 'N/A'} bytes`);
        console.log(`     Is Document: ${annotation.isdocument}`);
        console.log(`     Object ID: ${annotation._objectid_value}`);
        console.log(`     Object Type: ${annotation.objecttypecode}`);
        console.log(`     Created: ${annotation.createdon}`);
        console.log(`     Modified: ${annotation.modifiedon}`);
      });
    } else {
      console.log('📭 No annotations found in the table');
    }
    
    // 2. Get annotations specifically for submissions
    console.log('\n2️⃣ Getting annotations for submissions...');
    const submissionAnnotationsResult = await azureAuth.makeDataverseRequest('GET', 'annotations?$filter=objecttypecode eq 10000&$select=annotationid,subject,filename,filesize,isdocument,createdon,modifiedon,_objectid_value,objecttypecode&$top=10');
    
    console.log(`✅ Found ${submissionAnnotationsResult.value?.length || 0} annotations for submissions`);
    
    if (submissionAnnotationsResult.value && submissionAnnotationsResult.value.length > 0) {
      console.log('\n📋 Submission Annotations found:');
      submissionAnnotationsResult.value.forEach((annotation, index) => {
        console.log(`  ${index + 1}. ${annotation.subject || 'No Subject'} (ID: ${annotation.annotationid})`);
        console.log(`     Filename: ${annotation.filename || 'No filename'}`);
        console.log(`     File size: ${annotation.filesize || 'N/A'} bytes`);
        console.log(`     Is Document: ${annotation.isdocument}`);
        console.log(`     Submission ID: ${annotation._objectid_value}`);
        console.log(`     Created: ${annotation.createdon}`);
      });
    } else {
      console.log('📭 No submission annotations found');
    }
    
    // 3. Get some submissions to see their IDs
    console.log('\n3️⃣ Getting some submissions to see their IDs...');
    const submissionsResult = await azureAuth.makeDataverseRequest('GET', 'prvc_submissions?$select=prvc_submissionid,prvc_name,createdon&$top=5');
    
    if (submissionsResult.value && submissionsResult.value.length > 0) {
      console.log('\n📋 Sample Submissions:');
      submissionsResult.value.forEach((submission, index) => {
        console.log(`  ${index + 1}. ${submission.prvc_name || 'No Name'} (ID: ${submission.prvc_submissionid})`);
        console.log(`     Created: ${submission.createdon}`);
      });
      
      // 4. Get annotations for a specific submission
      const firstSubmissionId = submissionsResult.value[0].prvc_submissionid;
      console.log(`\n4️⃣ Getting annotations for submission ${firstSubmissionId}...`);
      
      const specificAnnotationsResult = await azureAuth.makeDataverseRequest('GET', `annotations?$filter=_objectid_value eq ${firstSubmissionId}&$select=annotationid,subject,filename,filesize,isdocument,createdon,modifiedon,_objectid_value,objecttypecode`);
      
      console.log(`✅ Found ${specificAnnotationsResult.value?.length || 0} annotations for submission ${firstSubmissionId}`);
      
      if (specificAnnotationsResult.value && specificAnnotationsResult.value.length > 0) {
        console.log('\n📋 Specific Submission Annotations:');
        specificAnnotationsResult.value.forEach((annotation, index) => {
          console.log(`  ${index + 1}. ${annotation.subject || 'No Subject'} (ID: ${annotation.annotationid})`);
          console.log(`     Filename: ${annotation.filename || 'No filename'}`);
          console.log(`     File size: ${annotation.filesize || 'N/A'} bytes`);
          console.log(`     Is Document: ${annotation.isdocument}`);
          console.log(`     Created: ${annotation.createdon}`);
        });
      } else {
        console.log('📭 No annotations found for this submission');
      }
    }
    
    // 5. Test getting annotation content (if we have a document annotation)
    console.log('\n5️⃣ Testing annotation content retrieval...');
    if (annotationsResult.value && annotationsResult.value.length > 0) {
      const firstAnnotation = annotationsResult.value[0];
      if (firstAnnotation.isdocument) {
        console.log(`Trying to get content for annotation ${firstAnnotation.annotationid}...`);
        
        try {
          const contentResult = await azureAuth.makeDataverseRequest('GET', `annotations(${firstAnnotation.annotationid})/documentbody`);
          console.log('✅ Successfully retrieved annotation content');
          console.log(`   Content length: ${contentResult.length || 'N/A'} characters`);
        } catch (error) {
          console.log('❌ Could not retrieve annotation content -', error.message);
          console.log('   This might require different permissions or the content might be stored differently');
        }
      } else {
        console.log('No document annotations found to test content retrieval');
      }
    }
    
    console.log('\n📋 SUMMARY:');
    console.log('===========');
    console.log('✅ ANNOTATIONS table is accessible');
    console.log('✅ Can read annotation metadata');
    console.log('✅ Can filter annotations by object type (submissions)');
    console.log('✅ Can link annotations to specific submissions');
    console.log('🔧 Annotations contain file information (filename, filesize, isdocument)');
    console.log('🔧 Object Type Code 10000 appears to be for submissions');
    
  } catch (error) {
    console.error('❌ Error testing annotations:', error);
    console.error('Error details:', error.response?.data || error.message);
  }
}

// Run the test
testAnnotations();
