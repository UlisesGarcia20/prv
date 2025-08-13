require('dotenv').config({ path: './config.env' });
const axios = require('axios');

const ORGANIZATION_ID = '81ccf32b-615f-f011-bec3-0022480b413d';

async function getAccessToken() {
  try {
    const tokenResponse = await axios.post(
      `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/oauth2/v2.0/token`,
      new URLSearchParams({
        client_id: process.env.AZURE_CLIENT_ID,
        client_secret: process.env.AZURE_CLIENT_SECRET,
        scope: process.env.AZURE_SCOPE,
        grant_type: 'client_credentials'
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    return tokenResponse.data.access_token;
  } catch (error) {
    console.error('❌ Error getting access token:', error.response?.data || error.message);
    throw error;
  }
}

async function findOrganization() {
  try {
    console.log('🔍 Searching for organization with ID:', ORGANIZATION_ID);
    
    const accessToken = await getAccessToken();
    console.log('✅ Access token obtained');

    const dataverseUrl = process.env.AZURE_DATAVERSE_URL;
    const query = `accounts?$filter=accountid eq ${ORGANIZATION_ID}&$select=accountid,name,accountnumber,telephone1,emailaddress1,address1_city,address1_stateorprovince,address1_country,statuscode,statecode,createdon,modifiedon`;

    const response = await axios.get(`${dataverseUrl}/api/data/v9.2/${query}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 30000
    });

    console.log('📊 Response status:', response.status);
    console.log('📋 Response headers:', response.headers);

    if (response.data && response.data.value && response.data.value.length > 0) {
      const org = response.data.value[0];
      console.log('\n✅ Organization found:');
      console.log('📋 Organization Details:');
      console.log('  ID:', org.accountid);
      console.log('  Name:', org.name);
      console.log('  Account Number:', org.accountnumber);
      console.log('  Phone:', org.telephone1);
      console.log('  Email:', org.emailaddress1);
      console.log('  City:', org.address1_city);
      console.log('  State:', org.address1_stateorprovince);
      console.log('  Country:', org.address1_country);
      console.log('  Status Code:', org.statuscode);
      console.log('  State Code:', org.statecode);
      console.log('  Created:', org.createdon);
      console.log('  Modified:', org.modifiedon);
    } else {
      console.log('\n❌ Organization not found');
      console.log('📋 Full response:', JSON.stringify(response.data, null, 2));
    }

  } catch (error) {
    console.error('❌ Error finding organization:', error.response?.data || error.message);
    if (error.response) {
      console.error('📡 Response status:', error.response.status);
      console.error('📋 Response headers:', error.response.headers);
    }
  }
}

// Run the search
findOrganization();
