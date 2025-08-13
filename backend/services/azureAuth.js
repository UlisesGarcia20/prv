const axios = require('axios');
const open = require('open');

class AzureAuthService {
  constructor() {
    this.accessToken = null;
    this.tokenExpiry = null;
    this.refreshToken = null;
    this.tenantId = process.env.AZURE_TENANT_ID;
    this.clientId = process.env.AZURE_CLIENT_ID;
    this.clientSecret = process.env.AZURE_CLIENT_SECRET;
    this.scope = process.env.AZURE_SCOPE;
    this.callbackUrl = process.env.AZURE_CALLBACK_URL;
    this.dataverseUrl = process.env.AZURE_DATAVERSE_URL;
  }

  // Get authorization URL for browser-based authentication
  getAuthorizationUrl() {
    const authUrl = `https://login.microsoftonline.com/${this.tenantId}/oauth2/v2.0/authorize`;
    const params = new URLSearchParams({
      client_id: this.clientId,
      response_type: 'code',
      redirect_uri: this.callbackUrl,
      scope: this.scope,
      response_mode: 'query',
      state: '12345' // Random state for security
    });
    
    return `${authUrl}?${params.toString()}`;
  }

  // Exchange authorization code for access token
  async exchangeCodeForToken(authorizationCode) {
    try {
      console.log('🔄 Exchanging authorization code for token...');
      
      const tokenUrl = `https://login.microsoftonline.com/${this.tenantId}/oauth2/v2.0/token`;
      
      const params = new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code: authorizationCode,
        redirect_uri: this.callbackUrl,
        scope: this.scope
      });

      const response = await axios.post(tokenUrl, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'OIS-Compliance-Backend/1.0'
        },
        timeout: 60000
      });

      this.accessToken = response.data.access_token;
      this.refreshToken = response.data.refresh_token;
      this.tokenExpiry = new Date(Date.now() + (response.data.expires_in * 1000));

      console.log('✅ Token obtained successfully via authorization code flow');
      console.log(`⏰ Token expires at: ${this.tokenExpiry.toISOString()}`);
      
      return this.accessToken;

    } catch (error) {
      console.error('❌ Error exchanging code for token:', error.response?.data || error.message);
      throw error;
    }
  }

  // Refresh access token using refresh token
  async refreshAccessToken() {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      console.log('🔄 Refreshing access token...');
      
      const tokenUrl = `https://login.microsoftonline.com/${this.tenantId}/oauth2/v2.0/token`;
      
      const params = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: this.refreshToken,
        scope: this.scope
      });

      const response = await axios.post(tokenUrl, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'OIS-Compliance-Backend/1.0'
        },
        timeout: 60000
      });

      this.accessToken = response.data.access_token;
      this.refreshToken = response.data.refresh_token;
      this.tokenExpiry = new Date(Date.now() + (response.data.expires_in * 1000));

      console.log('✅ Token refreshed successfully');
      return this.accessToken;

    } catch (error) {
      console.error('❌ Error refreshing token:', error.response?.data || error.message);
      // Clear tokens if refresh fails
      this.accessToken = null;
      this.refreshToken = null;
      this.tokenExpiry = null;
      throw error;
    }
  }

  // Get access token (with fallback to client credentials if no refresh token)
  async getAccessToken() {
    try {
      // Check if we have a valid token
      if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
        console.log('✅ Using cached access token');
        return this.accessToken;
      }

      // Try to refresh if we have a refresh token
      if (this.refreshToken) {
        try {
          return await this.refreshAccessToken();
        } catch (error) {
          console.log('⚠️ Refresh failed, falling back to client credentials...');
        }
      }

      // Fallback to client credentials flow
      console.log('🔐 Using client credentials flow as fallback...');
      return await this.getAccessTokenClientCredentials();

    } catch (error) {
      console.error('❌ Error getting access token:', error.message);
      throw error;
    }
  }

  // Client credentials flow (fallback method)
  async getAccessTokenClientCredentials() {
    try {
      console.log('🔐 Requesting token via client credentials...');
      
      const tokenUrl = `https://login.microsoftonline.com/${this.tenantId}/oauth2/v2.0/token`;
      
      const params = new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        scope: this.scope
      });

      const response = await axios.post(tokenUrl, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'OIS-Compliance-Backend/1.0'
        },
        timeout: 60000
      });

      this.accessToken = response.data.access_token;
      this.tokenExpiry = new Date(Date.now() + (response.data.expires_in * 1000));

      console.log('✅ Token obtained via client credentials');
      return this.accessToken;

    } catch (error) {
      console.error('❌ Client credentials flow failed:', error.response?.data || error.message);
      throw error;
    }
  }

  // Make authenticated request to Dataverse
  async makeDataverseRequest(method, endpoint, data = null) {
    try {
      const token = await this.getAccessToken();
      
      const config = {
        method,
        url: `${this.dataverseUrl}/api/data/v9.2/${endpoint}`,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'OData-MaxVersion': '4.0',
          'OData-Version': '4.0',
          'User-Agent': 'OIS-Compliance-Backend/1.0'
        },
        timeout: 60000
      };

      if (data) {
        config.data = data;
      }

      console.log(`🌐 Making ${method} request to Dataverse: ${endpoint}`);

      const response = await axios(config);
      return response.data;

    } catch (error) {
      console.error('❌ Dataverse API error:');
      
      if (error.response) {
        console.error('📊 Response status:', error.response.status);
        console.error('📊 Response data:', JSON.stringify(error.response.data, null, 2));
        
        // If token expired, try to refresh and retry once
        if (error.response.status === 401) {
          console.log('🔄 Token expired, refreshing...');
          this.accessToken = null;
          this.tokenExpiry = null;
          
          const token = await this.getAccessToken();
          const retryConfig = {
            method,
            url: `${this.dataverseUrl}/api/data/v9.2/${endpoint}`,
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'OData-MaxVersion': '4.0',
              'OData-Version': '4.0',
              'User-Agent': 'OIS-Compliance-Backend/1.0'
            },
            timeout: 60000
          };

          if (data) {
            retryConfig.data = data;
          }

          console.log('🔄 Retrying request with new token...');
          const retryResponse = await axios(retryConfig);
          return retryResponse.data;
        }
      } else if (error.request) {
        console.error('📊 No response received from Dataverse:', error.request);
        throw new Error('No response from Dataverse. Check network connectivity and Dataverse service status.');
      } else {
        console.error('📊 Request setup error:', error.message);
        throw new Error(`Dataverse request setup failed: ${error.message}`);
      }

      throw error;
    }
  }

  // Test connection to Dataverse
  async testConnection() {
    try {
      console.log('🔍 Testing Azure Dataverse connection...');
      console.log(`📋 Dataverse URL: ${this.dataverseUrl}`);
      
      const result = await this.makeDataverseRequest('GET', 'WhoAmI()');
      console.log('✅ Dataverse connection successful');
      console.log('📊 User ID:', result.UserId);
      console.log('📊 Business Unit ID:', result.BusinessUnitId);
      console.log('📊 Organization ID:', result.OrganizationId);
      
      return {
        success: true,
        userId: result.UserId,
        businessUnitId: result.BusinessUnitId,
        organizationId: result.OrganizationId
      };
    } catch (error) {
      console.error('❌ Dataverse connection failed:', error.message);
      return {
        success: false,
        error: error.message,
        details: error.response?.data || null
      };
    }
  }

  // Get current token information
  getTokenInfo() {
    return {
      hasToken: !!this.accessToken,
      hasRefreshToken: !!this.refreshToken,
      isExpired: this.tokenExpiry ? new Date() >= this.tokenExpiry : true,
      expiresAt: this.tokenExpiry,
      willExpireIn: this.tokenExpiry ? 
        Math.round((this.tokenExpiry - new Date()) / 1000 / 60) : null,
      tokenPreview: this.accessToken ? 
        `${this.accessToken.substring(0, 20)}...` : null,
      authMethod: this.refreshToken ? 'Authorization Code' : 'Client Credentials'
    };
  }

  // Set tokens manually (for testing)
  setTokens(accessToken, refreshToken = null, expiresIn = 3600) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    this.tokenExpiry = new Date(Date.now() + (expiresIn * 1000));
    console.log('✅ Tokens set manually');
  }
}

module.exports = new AzureAuthService();
