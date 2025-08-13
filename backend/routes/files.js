const express = require('express');
const router = express.Router();
const azureAuth = require('../services/azureAuth');

// GET /api/files/:annotationId
router.get('/:annotationId', async (req, res) => {
  try {
    const { annotationId } = req.params;
    
    console.log(`🔍 Fetching file for annotation: ${annotationId}`);
    
    // Get annotation details
    const annotationEndpoint = `annotations(${annotationId})?$select=annotationid,subject,filename,filesize,isdocument,documentbody,mimetype`;
    const annotationResult = await azureAuth.makeDataverseRequest('GET', annotationEndpoint);
    
    if (!annotationResult || !annotationResult.isdocument) {
      return res.status(404).json({ error: 'File not found or not a document' });
    }
    
    console.log(`✅ Found file: ${annotationResult.filename}`);
    
    // Get the file content
    const contentEndpoint = `annotations(${annotationId})/documentbody`;
    const fileContent = await azureAuth.makeDataverseRequest('GET', contentEndpoint);
    
    if (!fileContent) {
      return res.status(404).json({ error: 'File content not found' });
    }
    
    console.log(`📊 File content type: ${typeof fileContent}`);
    console.log(`📊 File content length: ${fileContent ? fileContent.length : 'undefined'}`);
    
    // Handle different response formats from Dataverse
    let base64Content;
    if (typeof fileContent === 'string') {
      // Direct string response
      base64Content = fileContent;
    } else if (fileContent && typeof fileContent === 'object') {
      // Object response - try to extract the content
      if (fileContent.value !== undefined) {
        base64Content = fileContent.value;
      } else if (fileContent.documentbody !== undefined) {
        base64Content = fileContent.documentbody;
      } else {
        // Try to find any string property that might contain the content
        const stringProps = Object.values(fileContent).filter(val => typeof val === 'string');
        if (stringProps.length > 0) {
          base64Content = stringProps[0];
        } else {
          console.error('❌ Could not extract file content from response:', fileContent);
          return res.status(500).json({ error: 'Invalid file content format' });
        }
      }
    } else {
      console.error('❌ Unexpected file content type:', typeof fileContent);
      return res.status(500).json({ error: 'Invalid file content type' });
    }
    
    if (!base64Content) {
      return res.status(404).json({ error: 'No file content found' });
    }
    
    console.log(`✅ Extracted base64 content, length: ${base64Content.length}`);
    
    // Convert base64 to buffer
    const buffer = Buffer.from(base64Content, 'base64');
    
    console.log(`✅ Converted to buffer, size: ${buffer.length} bytes`);
    
    // Set appropriate headers
    res.setHeader('Content-Type', annotationResult.mimetype || 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${annotationResult.filename}"`);
    res.setHeader('Content-Length', buffer.length);
    
    // Send the file
    res.send(buffer);
    
  } catch (error) {
    console.error('Error serving file:', error);
    res.status(500).json({ 
      error: 'Failed to serve file',
      details: error.message 
    });
  }
});

// GET /api/files/:annotationId/download
router.get('/:annotationId/download', async (req, res) => {
  try {
    const { annotationId } = req.params;
    
    console.log(`🔍 Downloading file for annotation: ${annotationId}`);
    
    // Get annotation details
    const annotationEndpoint = `annotations(${annotationId})?$select=annotationid,subject,filename,filesize,isdocument,documentbody,mimetype`;
    const annotationResult = await azureAuth.makeDataverseRequest('GET', annotationEndpoint);
    
    if (!annotationResult || !annotationResult.isdocument) {
      return res.status(404).json({ error: 'File not found or not a document' });
    }
    
    console.log(`✅ Found file: ${annotationResult.filename}`);
    
    // Get the file content
    const contentEndpoint = `annotations(${annotationId})/documentbody`;
    const fileContent = await azureAuth.makeDataverseRequest('GET', contentEndpoint);
    
    if (!fileContent) {
      return res.status(404).json({ error: 'File content not found' });
    }
    
    // Handle different response formats from Dataverse
    let base64Content;
    if (typeof fileContent === 'string') {
      base64Content = fileContent;
    } else if (fileContent && typeof fileContent === 'object') {
      if (fileContent.value !== undefined) {
        base64Content = fileContent.value;
      } else if (fileContent.documentbody !== undefined) {
        base64Content = fileContent.documentbody;
      } else {
        const stringProps = Object.values(fileContent).filter(val => typeof val === 'string');
        if (stringProps.length > 0) {
          base64Content = stringProps[0];
        } else {
          return res.status(500).json({ error: 'Invalid file content format' });
        }
      }
    } else {
      return res.status(500).json({ error: 'Invalid file content type' });
    }
    
    if (!base64Content) {
      return res.status(404).json({ error: 'No file content found' });
    }
    
    // Convert base64 to buffer
    const buffer = Buffer.from(base64Content, 'base64');
    
    // Set appropriate headers for download
    res.setHeader('Content-Type', annotationResult.mimetype || 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${annotationResult.filename}"`);
    res.setHeader('Content-Length', buffer.length);
    
    // Send the file
    res.send(buffer);
    
  } catch (error) {
    console.error('Error downloading file:', error);
    res.status(500).json({ 
      error: 'Failed to download file',
      details: error.message 
    });
  }
});

module.exports = router;
