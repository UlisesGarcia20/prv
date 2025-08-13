const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');

// Load environment variables
dotenv.config({ path: './config.env' });

const app = express();
const PORT = 8080; // Use port 8080 which we know works

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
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
    message: 'Simple Dataverse Backend Server is running',
    timestamp: new Date().toISOString(),
    port: PORT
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

// Get submissions for CALTRANS (hardcoded organization)
app.get('/api/submissions', async (req, res) => {
  try {
    console.log('📋 Fetching submissions for CALTRANS...');
    
    // Use the hardcoded organization ID from frontend
    const caltransOrgId = '81ccf32b-615f-f011-bec3-0022480b413d';
    
    const endpoint = `prvc_submissions?$select=prvc_submissionid,prvc_name,statuscode,statecode,_prvc_account_value,_prvc_documenttype_value,prvc_aianalysis,createdon,modifiedon&$filter=_prvc_account_value eq ${caltransOrgId}&$orderby=createdon desc`;
    
    const result = await makeDataverseRequest(endpoint);
    
    // Transform submissions to match frontend expectations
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

    console.log(`✅ Found ${submissions.length} submissions for CALTRANS`);
    res.json(submissions);
  } catch (error) {
    console.error('❌ Error fetching submissions:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch submissions',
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

// Start server
app.listen(PORT, 'localhost', () => {
  console.log('🚀 Simple Dataverse Backend Server started successfully!');
  console.log(`   🌐 Server running on: http://localhost:${PORT}`);
  console.log(`   🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`   📊 API endpoints:`);
  console.log(`      - GET /api/test-connection`);
  console.log(`      - GET /api/document-types`);
  console.log(`      - GET /api/submissions (CALTRANS only)`);
  console.log(`      - GET /api/organizations`);
  console.log(`      - GET /api/contacts`);
  console.log(`   🎯 Organization: California Department of Transportation (CALTRANS)`);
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
