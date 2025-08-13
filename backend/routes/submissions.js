const express = require('express');
const router = express.Router();
const azureAuth = require('../services/azureAuth');

// GET /api/submissions
router.get('/', async (req, res) => {
  try {
    const { organizationId, year, documentTypeId } = req.query;
    
    let filter = '';
    if (organizationId) {
      filter += `_prvc_account_value eq ${organizationId}`;
    }
    // Removed year filter from Dataverse query
    if (documentTypeId) {
      if (filter) filter += ' and ';
      filter += `_prvc_documenttype_value eq ${documentTypeId}`;
    }

    const endpoint = `prvc_submissions?$select=prvc_submissionid,prvc_name,statuscode,statecode,_prvc_account_value,_prvc_documenttype_value,_prvc_primarycontact_value,prvc_signeddate,prvc_submissionsource,prvc_designeesauthorized,prvc_aianalysis,createdon,modifiedon${filter ? `&$filter=${filter}` : ''}&$orderby=createdon desc`; // Added orderby
    
    const result = await azureAuth.makeDataverseRequest('GET', endpoint);
    
    // Transform submissions
    const submissions = result.value.map(submission => ({
      id: submission.prvc_submissionid,
      title: submission.prvc_name,
      status_code: submission.statuscode,
      state_code: submission.statecode,
      organization_id: submission._prvc_account_value,
      document_type_id: submission._prvc_documenttype_value,
      primary_contact_id: submission._prvc_primarycontact_value,
      signed_date: submission.prvc_signeddate,
      submission_source: submission.prvc_submissionsource,
      designees_authorized: submission.prvc_designeesauthorized,
      ai_analysis: submission.prvc_aianalysis,
      created_at: submission.createdon,
      updated_at: submission.modifiedon,
      fiscal_year: new Date(submission.createdon).getFullYear()
    }));

    // Get file information from annotations for each submission
    const submissionsWithFiles = await Promise.all(submissions.map(async (submission) => {
      try {
        // Get annotations for this submission
        const annotationsEndpoint = `annotations?$filter=_objectid_value eq ${submission.id} and isdocument eq true&$select=annotationid,subject,filename,filesize,isdocument,createdon&$orderby=createdon desc&$top=1`;
        const annotationsResult = await azureAuth.makeDataverseRequest('GET', annotationsEndpoint);
        
        if (annotationsResult.value && annotationsResult.value.length > 0) {
          const latestAnnotation = annotationsResult.value[0];
          return {
            ...submission,
            file_path: `http://localhost:3001/api/files/${latestAnnotation.annotationid}`,
            file_name: latestAnnotation.filename,
            file_size: latestAnnotation.filesize,
            file_created: latestAnnotation.createdon,
            has_file: true
          };
        } else {
          return {
            ...submission,
            file_path: null,
            file_name: null,
            file_size: null,
            file_created: null,
            has_file: false
          };
        }
      } catch (error) {
        console.error(`Error getting file for submission ${submission.id}:`, error.message);
        return {
          ...submission,
          file_path: null,
          file_name: null,
          file_size: null,
          file_created: null,
          has_file: false
        };
      }
    }));

    res.json(submissionsWithFiles);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    console.error('Query parameters:', { organizationId, year, documentTypeId }); // Added logging
    console.error('Filter string:', filter); // Added logging
    res.status(500).json({ 
      error: 'Failed to fetch submissions',
      details: error.message, // Added details
      filter: filter // Added filter
    });
  }
});

// GET /api/submissions/:id - Get submission by ID
router.get('/:id', async (req, res) => {
  try {
    const submissionId = req.params.id;
    const result = await azureAuth.makeDataverseRequest('GET', `prvc_submissions(${submissionId})?$select=prvc_submissionid,prvc_name,statuscode,statecode,_prvc_account_value,_prvc_documenttype_value,_prvc_primarycontact_value,prvc_signeddate,prvc_submissionsource,prvc_designeesauthorized,prvc_aianalysis,prvc_aiauditsupport,prvc_aiqualityreview,prvc_aiexecution,createdon,modifiedon`);
    
    const submission = result;
    const transformedSubmission = {
      id: submission.prvc_submissionid,
      title: submission.prvc_name || '',
      status: mapSubmissionStatus(submission.statuscode),
      status_code: submission.statuscode,
      organization_id: submission._prvc_account_value,
      document_type_id: submission._prvc_documenttype_value,
      primary_contact_id: submission._prvc_primarycontact_value,
      signed_date: submission.prvc_signeddate,
      submission_source: submission.prvc_submissionsource,
      designees_authorized: submission.prvc_designeesauthorized,
      ai_analysis: submission.prvc_aianalysis,
      ai_audit_support: submission.prvc_aiauditsupport,
      ai_quality_review: submission.prvc_aiqualityreview,
      ai_execution: submission.prvc_aiexecution,
      created_at: submission.createdon,
      updated_at: submission.modifiedon,
      fiscal_year: new Date(submission.createdon).getFullYear()
    };

    res.json(transformedSubmission);
  } catch (error) {
    console.error('Error fetching submission:', error);
    res.status(500).json({ error: 'Failed to fetch submission' });
  }
});

// POST /api/submissions
router.post('/', async (req, res) => {
  try {
    const {
      title,
      description,
      document_type_id,
      organization_id,
      status_code,
      fiscal_year,
      file_path,
      file_size,
      file_type,
      version,
      comments
    } = req.body;

    // Create submission data for Dataverse
    const submissionData = {
      prvc_name: title,
      _prvc_documenttype_value: document_type_id,
      _prvc_account_value: organization_id,
      statuscode: status_code || 448150000, // Draft status
      prvc_signeddate: new Date().toISOString(),
      prvc_submissionsource: 'Portal Upload',
      prvc_designeesauthorized: false,
      prvc_aianalysis: false
    };

    console.log('Creating submission in Dataverse:', submissionData);

    // Create the submission
    const result = await azureAuth.makeDataverseRequest('POST', 'prvc_submissions', submissionData);
    
    console.log('Submission created successfully:', result);

    res.status(201).json({
      id: result.prvc_submissionid,
      message: 'Submission created successfully'
    });

  } catch (error) {
    console.error('Error creating submission:', error);
    res.status(500).json({ 
      error: 'Failed to create submission',
      details: error.message 
    });
  }
});

// PUT /api/submissions/:id - Update submission
router.put('/:id', async (req, res) => {
  try {
    const submissionId = req.params.id;
    const updateData = {};
    
    if (req.body.title) updateData.prvc_name = req.body.title;
    if (req.body.organization_id) updateData._prvc_account_value = req.body.organization_id;
    if (req.body.document_type_id) updateData._prvc_documenttype_value = req.body.document_type_id;
    if (req.body.primary_contact_id) updateData._prvc_primarycontact_value = req.body.primary_contact_id;
    if (req.body.signed_date) updateData.prvc_signeddate = req.body.signed_date;
    if (req.body.submission_source) updateData.prvc_submissionsource = req.body.submission_source;
    if (req.body.designees_authorized !== undefined) updateData.prvc_designeesauthorized = req.body.designees_authorized;
    if (req.body.ai_analysis !== undefined) updateData.prvc_aianalysis = req.body.ai_analysis;

    await azureAuth.makeDataverseRequest('PATCH', `prvc_submissions(${submissionId})`, updateData);
    
    res.json({ success: true, message: 'Submission updated successfully' });
  } catch (error) {
    console.error('Error updating submission:', error);
    res.status(500).json({ error: 'Failed to update submission' });
  }
});

// DELETE /api/submissions/:id - Delete submission
router.delete('/:id', async (req, res) => {
  try {
    const submissionId = req.params.id;
    await azureAuth.makeDataverseRequest('DELETE', `prvc_submissions(${submissionId})`);
    
    res.json({ success: true, message: 'Submission deleted successfully' });
  } catch (error) {
    console.error('Error deleting submission:', error);
    res.status(500).json({ error: 'Failed to delete submission' });
  }
});

// Helper function to map submission status codes
function mapSubmissionStatus(statusCode) {
  switch (statusCode) {
    case 448150000: return 'draft';
    case 448150001: return 'submitted';
    case 448150002: return 'under_review';
    case 448150003: return 'approved';
    case 448150004: return 'rejected';
    default: return 'unknown';
  }
}

module.exports = router;
