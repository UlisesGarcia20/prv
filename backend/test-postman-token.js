const axios = require('axios');

// New token from Postman (updated)
const postmanToken = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6IkpZaEFjVFBNWl9MWDZEQmxPV1E3SG4wTmVYRSIsImtpZCI6IkpZaEFjVFBNWl9MWDZEQmxPV1E3SG4wTmVYRSJ9.eyJhdWQiOiJodHRwczovL29yZ2QyMWZmODAyLmNybS5keW5hbWljcy5jb20iLCJpc3MiOiJodHRwczovL3N0cy53aW5kb3dzLm5ldC84NDQ4MjhhMi0zNTMxLTRjOTgtYWQyMS02ZWY2MGY4YTNlZjkvIiwiaWF0IjoxNzU0NjAyMjYzLCJuYmYiOjE3NTQ2MDIyNjMsImV4cCI6MTc1NDYwNjY5MSwiYWNjdCI6MCwiYWNyIjoiMSIsImFpbyI6IkFhUUFXLzhaQUFBQThDd2VISEtrb1p3bHlrNnVWd0tESnpWa2g0UTFEYXM4Mk9Yb1lRT2x6QndCSDJmekZRTXQ2T2hUcFBBWk1kNG1VSUsvTUhvYzYrTERjeW9KNEdBS051VldISFp5eEJPQXpBckZvMmhNeUJXbzJNWWJxMDdkT1J6ZmNOS1B6ZzlTMUc2SG8yMGdBclZvbE1UYzRPT2ZqUkE1cnJ5K1doMGhndUttUUJDODVaK0tmcEdJRlpNbi9zemYzaXFreGs3UHc5TUkvUy9HQnROdzN4L1dkbzdwUFE9PSIsImFtciI6WyJwd2QiLCJyc2EiLCJtZmEiXSwiYXBwaWQiOiJmZWFmM2UzNy1lZjVmLTQzZTUtODRlNy1mZTIwZTgyODU1ZDYiLCJhcHBpZGFjciI6IjEiLCJkZXZpY2VpZCI6Ijg2YTdmMzg4LWMzZGQtNDY3MS04MDMzLWViMDVkYzIwYWQxZSIsImZhbWlseV9uYW1lIjoiR2FsdmFuIiwiZ2l2ZW5fbmFtZSI6Ikphc3NpZWwiLCJpZHR5cCI6InVzZXIiLCJpcGFkZHIiOiIyODA2OjJmMDphNTAxOmYxMWI6MTVlYzpmZTY4Ojk5MDo1ZTdlIiwibG9naW5faGludCI6Ik8uQ2lRM1pUaGlZekkzTlMwMll6SXlMVFJoWVRrdE9HVXdNQzA0Tm1Zd01UTTRaVGM1T1RZU0pEZzBORGd5T0dFeUxUTTFNekV0TkdNNU9DMWhaREl4TFRabFpqWXdaamhoTTJWbU9Sb2VhbUZ6YzJsbGJDNW5ZV3gyWVc1QWFXNXVZV1IyYVhOdmNua3VZMjl0SUhrPSIsIm5hbWUiOiJKYXNzaWVsIEdhbHZhbiIsIm9pZCI6IjdlOGJjMjc1LTZjMjItNGFhOS04ZTAwLTg2ZjAxMzhlNzk5NiIsInB1aWQiOiIxMDAzMjAwMkVCNzgwRDM2IiwicHdkX2V4cCI6IjAiLCJwd2RfdXJsIjoiaHR0cHM6Ly9wb3J0YWwubWljcm9zb2Z0b25saW5lLmNvbS9DaGFuZ2VQYXNzd29yZC5hc3B4IiwicmgiOiIxLkFVWUFvaWhJaERFMW1FeXRJVzcyRDRvLS1RY0FBQUFBQUFBQXdBQUFBQUFBQUFCR0FFQkdBQS4iLCJzY3AiOiJ1c2VyX2ltcGVyc29uYXRpb24iLCJzaWQiOiIwMDRkMTY3OS1lNWRkLTQ3NDQtNzMxNi0xMzY2YTEwNWM5OWYiLCJzdWIiOiJpeWFvSUZIT3otYlhFWEhsX2tDby1kNExsT1l1aEozcUcwRHNPN0VISUNjIiwidGVuYW50X3JlZ2lvbl9zY29wZSI6Ik5BIiwidGlkIjoiODQ0ODI4YTItMzUzMS00Yzk4LWFkMjEtNmVmNjBmOGEzZWY5IiwidW5pcXVlX25hbWUiOiJqYXNzaWVsLmdhbHZhbkBpbm5hZHZpc29yeS5jb20iLCJ1cG4iOiJqYXNzaWVsLmdhbHZhbkBpbm5hZHZpc29yeS5jb20iLCJ1dGkiOiIwS210QVFEeTdVQ09xNUlWeDM4Y0FBIiwidmVyIjoiMS4wIiwid2lkcyI6WyJiNzlmYmY0ZC0zZWY5LTQ2ODktODE0My03NmIxOTRlODU1MDkiXSwieG1zX2Z0ZCI6InFfU2phb0wzeUJ1LWV5RkYxSVBXejJrbXF4eVpZT183N3ItbnJqZTFoMjRCZFhOM1pYTjBNeTFrYzIxeiIsInhtc19pZHJlbCI6IjEgMjQifQ.KmBAr-kHEmw0WYG9jIdaVRQRNZOiG49ylro-5czy_inRmrl8tWQAI_XN0VqJfVjKtDIZLUqFMq91p_Zv1T0zHfR6RMii4mxeygRQXfeJkD3p8HYwjtZ0y2d305xxoKcgYXU1dz66lC6ftN-TDVzgbtyv8IlpV0z1F35MaLcUvXHcIFfGts8kavNky2iY9QhAs3OeLVgLahKhTs00o4A9nBj2s0CPDiR8QAOG2WITySwGMja0ZYcUJnsv2GyY5Wkb8csKK5Q97WFWnBQtv6flACayiMwcGP3ZZPka2X1Juc2RdNvF5w4gS02m8bgoAneQJXJ8WTeXy0hawhp2H7oxbg';

const baseUrl = 'https://orgd21ff802.crm.dynamics.com/api/data/v9.2';

// Common headers for all requests
const headers = {
  'Authorization': `Bearer ${postmanToken}`,
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'OData-MaxVersion': '4.0',
  'OData-Version': '4.0',
  'User-Agent': 'OIS-Compliance-Test/1.0'
};

async function testPostmanToken() {
  console.log('🔍 Testing New Postman Token with Dataverse...');
  console.log('================================================\n');

  try {
    // Test 1: WhoAmI endpoint
    console.log('1️⃣ Testing WhoAmI endpoint...');
    const whoAmIResponse = await axios.get(`${baseUrl}/WhoAmI()`, { headers, timeout: 60000 });
    console.log('✅ WhoAmI successful!');
    console.log(`📊 User ID: ${whoAmIResponse.data.UserId}`);
    console.log(`📊 Business Unit ID: ${whoAmIResponse.data.BusinessUnitId}`);
    console.log(`📊 Organization ID: ${whoAmIResponse.data.OrganizationId}`);
    console.log('');

    // Test 2: Get accounts
    console.log('2️⃣ Testing accounts endpoint...');
    const accountsResponse = await axios.get(`${baseUrl}/accounts?$top=5&$select=accountid,name,accountnumber,telephone1`, { 
      headers, 
      timeout: 60000 
    });
    console.log('✅ Accounts endpoint successful!');
    console.log(`📊 Found ${accountsResponse.data.value.length} accounts`);
    
    if (accountsResponse.data.value.length > 0) {
      console.log('📋 Sample accounts:');
      accountsResponse.data.value.forEach((account, index) => {
        console.log(`  ${index + 1}. Name: ${account.name || 'N/A'}`);
        console.log(`     ID: ${account.accountid}`);
        console.log(`     Number: ${account.accountnumber || 'N/A'}`);
        console.log(`     Phone: ${account.telephone1 || 'N/A'}`);
      });
    }
    console.log('');

    // Test 3: Get contacts
    console.log('3️⃣ Testing contacts endpoint...');
    const contactsResponse = await axios.get(`${baseUrl}/contacts?$top=5&$select=contactid,firstname,lastname,emailaddress1,telephone1`, { 
      headers, 
      timeout: 60000 
    });
    console.log('✅ Contacts endpoint successful!');
    console.log(`📊 Found ${contactsResponse.data.value.length} contacts`);
    
    if (contactsResponse.data.value.length > 0) {
      console.log('📋 Sample contacts:');
      contactsResponse.data.value.forEach((contact, index) => {
        console.log(`  ${index + 1}. Name: ${contact.firstname || ''} ${contact.lastname || ''}`);
        console.log(`     ID: ${contact.contactid}`);
        console.log(`     Email: ${contact.emailaddress1 || 'N/A'}`);
        console.log(`     Phone: ${contact.telephone1 || 'N/A'}`);
      });
    }
    console.log('');

    // Test 4: Look for custom tables (submissions, document types)
    console.log('4️⃣ Testing for custom tables...');
    
    // Try to find submissions table
    try {
      const submissionsResponse = await axios.get(`${baseUrl}/new_submissions?$top=3`, { 
        headers, 
        timeout: 60000 
      });
      console.log('✅ Submissions table found!');
      console.log(`📊 Found ${submissionsResponse.data.value.length} submissions`);
    } catch (error) {
      console.log('⚠️ Submissions table not found or no access');
    }

    // Try to find document types table
    try {
      const docTypesResponse = await axios.get(`${baseUrl}/new_documenttypes?$top=3`, { 
        headers, 
        timeout: 60000 
      });
      console.log('✅ Document types table found!');
      console.log(`📊 Found ${docTypesResponse.data.value.length} document types`);
    } catch (error) {
      console.log('⚠️ Document types table not found or no access');
    }

    // Test 5: Get table metadata
    console.log('\n5️⃣ Testing table metadata...');
    try {
      const metadataResponse = await axios.get(`${baseUrl}/$metadata`, { 
        headers: { ...headers, 'Accept': 'application/xml' }, 
        timeout: 60000 
      });
      console.log('✅ Metadata endpoint successful!');
      console.log('📊 Metadata retrieved successfully');
    } catch (error) {
      console.log('⚠️ Metadata endpoint not accessible');
    }

    console.log('\n🎉 All tests completed successfully!');
    console.log('✅ The token is working perfectly with Dataverse');
    console.log('✅ Your backend should be able to connect using this token');

  } catch (error) {
    console.log('❌ Test failed!');
    
    if (error.response) {
      console.log(`📊 Response status: ${error.response.status}`);
      console.log(`📊 Response data:`, JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.log('📊 No response received:', error.request);
    } else {
      console.log('📊 Request setup error:', error.message);
    }
  }
}

// Run the tests
testPostmanToken();
