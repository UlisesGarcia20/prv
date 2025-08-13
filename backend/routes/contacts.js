const express = require('express');
const router = express.Router();
const azureAuth = require('../services/azureAuth');

// GET /api/contacts - Get all contacts
router.get('/', async (req, res) => {
  try {
    const result = await azureAuth.makeDataverseRequest('GET', 'contacts?$select=contactid,firstname,lastname,emailaddress1,telephone1,jobtitle,statecode,statuscode,fullname,mobilephone,address1_city,address1_stateorprovince,address1_country');
    
    // Transform Dataverse data to frontend format
    const contacts = result.value.map(contact => ({
      id: contact.contactid,
      first_name: contact.firstname || '',
      last_name: contact.lastname || '',
      email: contact.emailaddress1 || '',
      phone: contact.telephone1 || contact.mobilephone || '',
      job_title: contact.jobtitle || '',
      city: contact.address1_city || '',
      state: contact.address1_stateorprovince || '',
      country: contact.address1_country || '',
      status: contact.statuscode === 1 ? 'active' : 'inactive', // 1=active, 2=inactive
      status_code: contact.statuscode,
      is_active: contact.statecode === 0 // 0=active, 1=inactive
    }));

    res.json(contacts);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

// GET /api/contacts/:id - Get contact by ID
router.get('/:id', async (req, res) => {
  try {
    const contactId = req.params.id;
    const result = await azureAuth.makeDataverseRequest('GET', `contacts(${contactId})?$select=contactid,firstname,lastname,emailaddress1,telephone1,jobtitle,statecode,statuscode,fullname,mobilephone,address1_city,address1_stateorprovince,address1_country`);
    
    const contact = result;
    const transformedContact = {
      id: contact.contactid,
      first_name: contact.firstname || '',
      last_name: contact.lastname || '',
      email: contact.emailaddress1 || '',
      phone: contact.telephone1 || contact.mobilephone || '',
      job_title: contact.jobtitle || '',
      city: contact.address1_city || '',
      state: contact.address1_stateorprovince || '',
      country: contact.address1_country || '',
      status: contact.statuscode === 1 ? 'active' : 'inactive',
      status_code: contact.statuscode,
      is_active: contact.statecode === 0
    };

    res.json(transformedContact);
  } catch (error) {
    console.error('Error fetching contact:', error);
    res.status(500).json({ error: 'Failed to fetch contact' });
  }
});

// POST /api/contacts - Create new contact
router.post('/', async (req, res) => {
  try {
    const contactData = {
      firstname: req.body.first_name,
      lastname: req.body.last_name,
      emailaddress1: req.body.email,
      telephone1: req.body.phone,
      jobtitle: req.body.job_title,
      address1_city: req.body.city,
      address1_stateorprovince: req.body.state,
      address1_country: req.body.country
    };

    const result = await azureAuth.makeDataverseRequest('POST', 'contacts', contactData);
    
    res.status(201).json({ 
      success: true, 
      message: 'Contact created successfully',
      id: result.contactid 
    });
  } catch (error) {
    console.error('Error creating contact:', error);
    res.status(500).json({ error: 'Failed to create contact' });
  }
});

// PUT /api/contacts/:id - Update contact
router.put('/:id', async (req, res) => {
  try {
    const contactId = req.params.id;
    const updateData = {};
    
    if (req.body.first_name) updateData.firstname = req.body.first_name;
    if (req.body.last_name) updateData.lastname = req.body.last_name;
    if (req.body.email) updateData.emailaddress1 = req.body.email;
    if (req.body.phone) updateData.telephone1 = req.body.phone;
    if (req.body.job_title) updateData.jobtitle = req.body.job_title;
    if (req.body.city) updateData.address1_city = req.body.city;
    if (req.body.state) updateData.address1_stateorprovince = req.body.state;
    if (req.body.country) updateData.address1_country = req.body.country;

    await azureAuth.makeDataverseRequest('PATCH', `contacts(${contactId})`, updateData);
    
    res.json({ success: true, message: 'Contact updated successfully' });
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(500).json({ error: 'Failed to update contact' });
  }
});

// DELETE /api/contacts/:id - Delete contact
router.delete('/:id', async (req, res) => {
  try {
    const contactId = req.params.id;
    await azureAuth.makeDataverseRequest('DELETE', `contacts(${contactId})`);
    
    res.json({ success: true, message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({ error: 'Failed to delete contact' });
  }
});

module.exports = router;
