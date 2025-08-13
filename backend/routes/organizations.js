const express = require('express');
const router = express.Router();
const azureAuth = require('../services/azureAuth');

// GET /api/organizations - Get all organizations
router.get('/', async (req, res) => {
  try {
    const result = await azureAuth.makeDataverseRequest('GET', 'accounts?$select=accountid,name,accountnumber,telephone1,emailaddress1,statecode,statuscode,address1_city,address1_stateorprovince,address1_country,websiteurl,description&$filter=statecode eq 0&$orderby=name');
    
    // Transform Dataverse data to frontend format
    const organizations = result.value.map(account => ({
      id: account.accountid,
      name: account.name || '',
      code: account.accountnumber || '',
      phone: account.telephone1 || '',
      email: account.emailaddress1 || '',
      city: account.address1_city || '',
      state: account.address1_stateorprovince || '',
      country: account.address1_country || '',
      website: account.websiteurl || '',
      description: account.description || '',
      status: account.statuscode === 1 ? 'active' : 'inactive',
      status_code: account.statuscode,
      is_active: account.statecode === 0
    }));

    res.json(organizations);
  } catch (error) {
    console.error('Error fetching organizations:', error);
    res.status(500).json({ error: 'Failed to fetch organizations' });
  }
});

// GET /api/organizations/:id - Get organization by ID
router.get('/:id', async (req, res) => {
  try {
    const orgId = req.params.id;
    const result = await azureAuth.makeDataverseRequest('GET', `accounts(${orgId})?$select=accountid,name,accountnumber,telephone1,emailaddress1,statecode,statuscode,address1_city,address1_stateorprovince,address1_country,websiteurl,description`);
    
    const account = result;
    const transformedOrg = {
      id: account.accountid,
      name: account.name || '',
      code: account.accountnumber || '',
      phone: account.telephone1 || '',
      email: account.emailaddress1 || '',
      city: account.address1_city || '',
      state: account.address1_stateorprovince || '',
      country: account.address1_country || '',
      website: account.websiteurl || '',
      description: account.description || '',
      status: account.statuscode === 1 ? 'active' : 'inactive',
      status_code: account.statuscode,
      is_active: account.statecode === 0
    };

    res.json(transformedOrg);
  } catch (error) {
    console.error('Error fetching organization:', error);
    res.status(500).json({ error: 'Failed to fetch organization' });
  }
});

// POST /api/organizations - Create new organization
router.post('/', async (req, res) => {
  try {
    const orgData = {
      name: req.body.name,
      accountnumber: req.body.code,
      telephone1: req.body.phone,
      emailaddress1: req.body.email,
      address1_city: req.body.city,
      address1_stateorprovince: req.body.state,
      address1_country: req.body.country,
      websiteurl: req.body.website,
      description: req.body.description
    };

    const result = await azureAuth.makeDataverseRequest('POST', 'accounts', orgData);
    
    res.status(201).json({ 
      success: true, 
      message: 'Organization created successfully',
      id: result.accountid 
    });
  } catch (error) {
    console.error('Error creating organization:', error);
    res.status(500).json({ error: 'Failed to create organization' });
  }
});

// PUT /api/organizations/:id - Update organization
router.put('/:id', async (req, res) => {
  try {
    const orgId = req.params.id;
    const updateData = {};
    
    if (req.body.name) updateData.name = req.body.name;
    if (req.body.code) updateData.accountnumber = req.body.code;
    if (req.body.phone) updateData.telephone1 = req.body.phone;
    if (req.body.email) updateData.emailaddress1 = req.body.email;
    if (req.body.city) updateData.address1_city = req.body.city;
    if (req.body.state) updateData.address1_stateorprovince = req.body.state;
    if (req.body.country) updateData.address1_country = req.body.country;
    if (req.body.website) updateData.websiteurl = req.body.website;
    if (req.body.description) updateData.description = req.body.description;

    await azureAuth.makeDataverseRequest('PATCH', `accounts(${orgId})`, updateData);
    
    res.json({ success: true, message: 'Organization updated successfully' });
  } catch (error) {
    console.error('Error updating organization:', error);
    res.status(500).json({ error: 'Failed to update organization' });
  }
});

// DELETE /api/organizations/:id - Delete organization
router.delete('/:id', async (req, res) => {
  try {
    const orgId = req.params.id;
    await azureAuth.makeDataverseRequest('DELETE', `accounts(${orgId})`);
    
    res.json({ success: true, message: 'Organization deleted successfully' });
  } catch (error) {
    console.error('Error deleting organization:', error);
    res.status(500).json({ error: 'Failed to delete organization' });
  }
});

module.exports = router;
