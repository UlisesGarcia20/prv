const express = require('express');
const router = express.Router();
const azureAuth = require('../services/azureAuth');

// Test Azure Dataverse connection
router.get('/test-connection', async (req, res) => {
  try {
    console.log('🔍 Testing Azure Dataverse connection...');
    const result = await azureAuth.testConnection();
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Azure Dataverse connection successful',
        data: result,
        tokenInfo: azureAuth.getTokenInfo()
      });
    } else {
      res.json({
        success: false,
        message: 'Azure Dataverse connection failed',
        error: result.error,
        details: result.details,
        tokenInfo: azureAuth.getTokenInfo(),
        troubleshooting: {
          checkCredentials: 'Verify AZURE_CLIENT_ID, AZURE_CLIENT_SECRET, and AZURE_TENANT_ID',
          checkIP: 'Ensure your server IP is registered in Azure App Registration',
          checkPermissions: 'Verify the app has proper permissions in Azure AD',
          checkScope: 'Ensure AZURE_SCOPE is correctly configured'
        }
      });
    }
  } catch (error) {
    console.error('❌ Auth test error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
      tokenInfo: azureAuth.getTokenInfo()
    });
  }
});

// Get authorization URL for browser-based authentication
router.get('/auth-url', (req, res) => {
  try {
    const authUrl = azureAuth.getAuthorizationUrl();
    res.json({
      success: true,
      authUrl: authUrl,
      instructions: [
        '1. Copy the authUrl and open it in your browser',
        '2. Sign in with your Azure credentials',
        '3. Copy the authorization code from the URL',
        '4. Use the /exchange-code endpoint to get tokens'
      ]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating authorization URL',
      error: error.message
    });
  }
});

// Exchange authorization code for tokens
router.post('/exchange-code', async (req, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Authorization code is required'
      });
    }

    console.log('🔄 Exchanging authorization code for tokens...');
    const token = await azureAuth.exchangeCodeForToken(code);
    
    res.json({
      success: true,
      message: 'Authorization code exchanged successfully',
      tokenInfo: azureAuth.getTokenInfo()
    });
  } catch (error) {
    console.error('❌ Code exchange error:', error);
    res.status(500).json({
      success: false,
      message: 'Error exchanging authorization code',
      error: error.message
    });
  }
});

// Set tokens manually (for testing with Postman token)
router.post('/set-tokens', async (req, res) => {
  try {
    const { accessToken, refreshToken, expiresIn } = req.body;
    
    if (!accessToken) {
      return res.status(400).json({
        success: false,
        message: 'Access token is required'
      });
    }

    azureAuth.setTokens(accessToken, refreshToken, expiresIn || 3600);
    
    res.json({
      success: true,
      message: 'Tokens set successfully',
      tokenInfo: azureAuth.getTokenInfo()
    });
  } catch (error) {
    console.error('❌ Set tokens error:', error);
    res.status(500).json({
      success: false,
      message: 'Error setting tokens',
      error: error.message
    });
  }
});

// Get current token status
router.get('/token-status', async (req, res) => {
  try {
    const tokenInfo = azureAuth.getTokenInfo();
    
    res.json({
      success: true,
      ...tokenInfo,
      configuration: {
        tenantId: process.env.AZURE_TENANT_ID ? 'Configured' : 'Missing',
        clientId: process.env.AZURE_CLIENT_ID ? 'Configured' : 'Missing',
        clientSecret: process.env.AZURE_CLIENT_SECRET ? 'Configured' : 'Missing',
        scope: process.env.AZURE_SCOPE ? 'Configured' : 'Missing',
        dataverseUrl: process.env.AZURE_DATAVERSE_URL ? 'Configured' : 'Missing',
        callbackUrl: process.env.AZURE_CALLBACK_URL ? 'Configured' : 'Missing'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting token status',
      error: error.message
    });
  }
});

// Force token refresh
router.post('/refresh-token', async (req, res) => {
  try {
    console.log('🔄 Forcing token refresh...');
    azureAuth.accessToken = null;
    azureAuth.tokenExpiry = null;
    
    const token = await azureAuth.getAccessToken();
    
    res.json({
      success: true,
      message: 'Token refreshed successfully',
      expiresAt: azureAuth.tokenExpiry,
      tokenInfo: azureAuth.getTokenInfo()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error refreshing token',
      error: error.message,
      tokenInfo: azureAuth.getTokenInfo()
    });
  }
});

// Get configuration status (without sensitive data)
router.get('/config-status', (req, res) => {
  try {
    res.json({
      success: true,
      configuration: {
        tenantId: process.env.AZURE_TENANT_ID ? 'Configured' : 'Missing',
        clientId: process.env.AZURE_CLIENT_ID ? 'Configured' : 'Missing',
        clientSecret: process.env.AZURE_CLIENT_SECRET ? 'Configured' : 'Missing',
        scope: process.env.AZURE_SCOPE ? 'Configured' : 'Missing',
        dataverseUrl: process.env.AZURE_DATAVERSE_URL ? 'Configured' : 'Missing',
        callbackUrl: process.env.AZURE_CALLBACK_URL ? 'Configured' : 'Missing'
      },
      environment: {
        nodeEnv: process.env.NODE_ENV || 'Not set',
        port: process.env.PORT || '3001 (default)',
        frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000 (default)'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting configuration status',
      error: error.message
    });
  }
});

module.exports = router;
