const express = require('express');
const router = express.Router();
const azureAuth = require('../services/azureAuth');

// GET /api/document-types - Get all document types
router.get('/', async (req, res) => {
  try {
    const result = await azureAuth.makeDataverseRequest('GET', 'prvc_documenttypes?$select=prvc_documenttypeid,prvc_name,statecode,statuscode&$filter=statecode eq 0&$orderby=prvc_name');
    
    // Transform Dataverse data to frontend format
    const documentTypes = result.value.map(docType => ({
      id: docType.prvc_documenttypeid,
      name: docType.prvc_name || '',
      code: docType.prvc_name ? docType.prvc_name.replace(/\s+/g, '_').toUpperCase() : '',
      description: docType.prvc_name || '',
      status: docType.statuscode === 1 ? 'active' : 'inactive',
      status_code: docType.statuscode,
      is_active: docType.statecode === 0
    }));

    res.json(documentTypes);
  } catch (error) {
    console.error('Error fetching document types:', error);
    res.status(500).json({ error: 'Failed to fetch document types' });
  }
});

// GET /api/document-types/:id - Get document type by ID
router.get('/:id', async (req, res) => {
  try {
    const docTypeId = req.params.id;
    const result = await azureAuth.makeDataverseRequest('GET', `prvc_documenttypes(${docTypeId})?$select=prvc_documenttypeid,prvc_name,statecode,statuscode`);
    
    const docType = result;
    const transformedDocType = {
      id: docType.prvc_documenttypeid,
      name: docType.prvc_name || '',
      code: docType.prvc_name ? docType.prvc_name.replace(/\s+/g, '_').toUpperCase() : '',
      description: docType.prvc_name || '',
      status: docType.statuscode === 1 ? 'active' : 'inactive',
      status_code: docType.statuscode,
      is_active: docType.statecode === 0
    };

    res.json(transformedDocType);
  } catch (error) {
    console.error('Error fetching document type:', error);
    res.status(500).json({ error: 'Failed to fetch document type' });
  }
});

// POST /api/document-types - Create new document type
router.post('/', async (req, res) => {
  try {
    const docTypeData = {
      prvc_name: req.body.name
    };

    const result = await azureAuth.makeDataverseRequest('POST', 'prvc_documenttypes', docTypeData);
    
    res.status(201).json({ 
      success: true, 
      message: 'Document type created successfully',
      id: result.prvc_documenttypeid 
    });
  } catch (error) {
    console.error('Error creating document type:', error);
    res.status(500).json({ error: 'Failed to create document type' });
  }
});

// PUT /api/document-types/:id - Update document type
router.put('/:id', async (req, res) => {
  try {
    const docTypeId = req.params.id;
    const updateData = {};
    
    if (req.body.name) updateData.prvc_name = req.body.name;

    await azureAuth.makeDataverseRequest('PATCH', `prvc_documenttypes(${docTypeId})`, updateData);
    
    res.json({ success: true, message: 'Document type updated successfully' });
  } catch (error) {
    console.error('Error updating document type:', error);
    res.status(500).json({ error: 'Failed to update document type' });
  }
});

// DELETE /api/document-types/:id - Delete document type
router.delete('/:id', async (req, res) => {
  try {
    const docTypeId = req.params.id;
    await azureAuth.makeDataverseRequest('DELETE', `prvc_documenttypes(${docTypeId})`);
    
    res.json({ success: true, message: 'Document type deleted successfully' });
  } catch (error) {
    console.error('Error deleting document type:', error);
    res.status(500).json({ error: 'Failed to delete document type' });
  }
});

module.exports = router;
