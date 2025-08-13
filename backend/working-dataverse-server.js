const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');

// Load environment variables
dotenv.config({ path: './config.env' });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Global variables for token management
let accessToken = null;
let tokenExpiry = null;

// Get access token from Azure
async function getAccessToken() {
  try {
    // Check if we have a valid token
    if (accessToken && tokenExpiry && new Date() < tokenExpiry) {
      console.log('✅ Using cached access token');
      return accessToken;
    }

    console.log('🔄 Getting new access token from Azure...');
    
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
    tokenExpiry = new Date(Date.now() + (response.data.expires_in * 1000));

    console.log('✅ New access token obtained successfully');
    console.log(`   Token expires at: ${tokenExpiry.toISOString()}`);
    
    return accessToken;
  } catch (error) {
    console.error('❌ Failed to get access token:', error.message);
    throw error;
  }
}

// Make authenticated request to Dataverse
async function makeDataverseRequest(endpoint) {
  try {
    const token = await getAccessToken();
    
    const url = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/${endpoint}`;
    
    const response = await axios.get(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0',
        'User-Agent': 'OIS-Compliance-Backend/1.0'
      },
      timeout: 60000
    });

    return response.data;
  } catch (error) {
    console.error(`❌ Dataverse request failed for ${endpoint}:`, error.message);
    throw error;
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Dataverse Backend Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Test Dataverse connection
app.get('/api/test-connection', async (req, res) => {
  try {
    console.log('🔍 Testing Dataverse connection...');
    
    const result = await makeDataverseRequest('WhoAmI()');
    
    res.json({
      success: true,
      message: 'Dataverse connection successful',
      data: result
    });
  } catch (error) {
    console.error('❌ Dataverse connection test failed:', error.message);
    res.status(500).json({
      success: false,
      error: 'Dataverse connection failed',
      details: error.message
    });
  }
});

// Get document types
app.get('/api/document-types', async (req, res) => {
  try {
    console.log('📄 Fetching document types...');
    
    const result = await makeDataverseRequest('prvc_documenttypes?$select=prvc_documenttypeid,prvc_name,statecode,statuscode&$filter=statecode eq 0&$orderby=prvc_name');
    
    const documentTypes = result.value.map(docType => ({
      id: docType.prvc_documenttypeid,
      name: docType.prvc_name || '',
      code: docType.prvc_name ? docType.prvc_name.replace(/\s+/g, '_').toUpperCase() : '',
      description: docType.prvc_name || '',
      status: docType.statuscode === 1 ? 1 : 0,
      status_code: docType.statuscode,
      is_active: docType.statecode === 0
    }));

    console.log(`✅ Found ${documentTypes.length} document types`);
    res.json(documentTypes);
  } catch (error) {
    console.error('❌ Error fetching document types:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch document types',
      details: error.message
    });
  }
});

// Get submissions
app.get('/api/submissions', async (req, res) => {
  try {
    const { organizationId, year, documentTypeId } = req.query;
    
    console.log('📋 Fetching submissions...');
    console.log(`   Organization ID: ${organizationId || 'Not specified'}`);
    console.log(`   Year: ${year || 'Not specified'}`);
    console.log(`   Document Type ID: ${documentTypeId || 'Not specified'}`);
    
    let filter = '';
    if (organizationId) {
      filter += `_prvc_account_value eq ${organizationId}`;
    }
    if (documentTypeId) {
      if (filter) filter += ' and ';
      filter += `_prvc_documenttype_value eq ${documentTypeId}`;
    }

    const endpoint = `prvc_submissions?$select=prvc_submissionid,prvc_name,statuscode,statecode,_prvc_account_value,_prvc_documenttype_value,prvc_aianalysis,createdon,modifiedon${filter ? `&$filter=${filter}` : ''}&$orderby=createdon desc`;
    
    const result = await makeDataverseRequest(endpoint);
    
    // Transform submissions
    const submissions = result.value.map(submission => ({
      id: submission.prvc_submissionid,
      title: submission.prvc_name || 'No Title',
      status_code: submission.statuscode,
      state_code: submission.statecode,
      organization_id: submission._prvc_account_value,
      document_type_id: submission._prvc_documenttype_value,
      ai_analysis: submission.prvc_aianalysis,
      created_at: submission.createdon,
      updated_at: submission.modifiedon,
      fiscal_year: new Date(submission.createdon).getFullYear()
    }));

    console.log(`✅ Found ${submissions.length} submissions`);
    res.json(submissions);
  } catch (error) {
    console.error('❌ Error fetching submissions:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch submissions',
      details: error.message
    });
  }
});

// Get organizations
app.get('/api/organizations', async (req, res) => {
  try {
    console.log('🏢 Fetching organizations...');
    
    const result = await makeDataverseRequest('accounts?$select=accountid,name,statecode&$filter=statecode eq 0&$orderby=name');
    
    const organizations = result.value.map(org => ({
      id: org.accountid,
      name: org.name,
      is_active: org.statecode === 0
    }));

    console.log(`✅ Found ${organizations.length} organizations`);
    res.json(organizations);
  } catch (error) {
    console.error('❌ Error fetching organizations:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch organizations',
      details: error.message
    });
  }
});

// Get contacts
app.get('/api/contacts', async (req, res) => {
  try {
    console.log('👥 Fetching contacts...');
    
    const result = await makeDataverseRequest('contacts?$select=contactid,firstname,lastname,emailaddress1,statecode&$filter=statecode eq 0&$orderby=lastname,firstname');
    
    const contacts = result.value.map(contact => ({
      id: contact.contactid,
      first_name: contact.firstname || '',
      last_name: contact.lastname || '',
      email: contact.emailaddress1 || '',
      is_active: contact.statecode === 0
    }));

    console.log(`✅ Found ${contacts.length} contacts`);
    res.json(contacts);
  } catch (error) {
    console.error('❌ Error fetching contacts:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch contacts',
      details: error.message
    });
  }
});

// Get submission by ID
app.get('/api/submissions/:id', async (req, res) => {
  try {
    const submissionId = req.params.id;
    console.log(`📋 Fetching submission: ${submissionId}`);
    
    const result = await makeDataverseRequest(`prvc_submissions(${submissionId})?$select=prvc_submissionid,prvc_name,statuscode,statecode,_prvc_account_value,_prvc_documenttype_value,prvc_aianalysis,createdon,modifiedon`);
    
    const submission = {
      id: result.prvc_submissionid,
      title: result.prvc_name || 'No Title',
      status_code: result.statuscode,
      state_code: result.statecode,
      organization_id: result._prvc_account_value,
      document_type_id: result._prvc_documenttype_value,
      ai_analysis: result.prvc_aianalysis,
      created_at: result.createdon,
      updated_at: result.modifiedon,
      fiscal_year: new Date(result.createdon).getFullYear()
    };

    console.log(`✅ Found submission: ${submission.title}`);
    res.json(submission);
  } catch (error) {
    console.error('❌ Error fetching submission:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch submission',
      details: error.message
    });
  }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log('🚀 Dataverse Backend Server started successfully!');
  console.log(`   🌐 Server running on: http://localhost:${PORT}`);
  console.log(`   🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`   📊 API endpoints:`);
  console.log(`      - GET /api/test-connection`);
  console.log(`      - GET /api/document-types`);
  console.log(`      - GET /api/submissions`);
  console.log(`      - GET /api/submissions/:id`);
  console.log(`      - GET /api/organizations`);
  console.log(`      - GET /api/contacts`);
  console.log(`   ⏰ Started at: ${new Date().toISOString()}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down server gracefully...');
  process.exit(0);
});
