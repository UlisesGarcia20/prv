# OIS Compliance Backend API

A Node.js/Express.js backend service that provides a RESTful API for the OIS Compliance Submission Portal, integrating with Azure Dataverse/Dynamics 365.

## Architecture

This backend serves as a middleware between the Next.js frontend and Azure Dataverse, handling:
- Azure AD authentication and token management
- Data transformation between frontend and Dataverse formats
- CORS handling for frontend communication
- Rate limiting and security headers

## Features

- 🔐 **Azure AD Authentication**: Client credentials flow with automatic token refresh
- 🌐 **CORS Support**: Configured for frontend communication
- 🛡️ **Security**: Helmet.js for security headers, rate limiting
- 🔄 **Token Management**: Automatic token refresh every 50 minutes
- 📊 **Health Checks**: Built-in health monitoring endpoints
- 🐛 **Debugging**: Comprehensive error logging and troubleshooting endpoints

## Prerequisites

- Node.js 18+ 
- Azure subscription with Dataverse environment
- Azure App Registration with proper permissions
- Your server's IP address registered in Azure

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Configuration

Create `config.env` file in the backend directory:

```env
# Azure Dataverse Configuration
AZURE_TENANT_ID=your_tenant_id
AZURE_CLIENT_ID=your_client_id
AZURE_CLIENT_SECRET=your_client_secret
AZURE_DATAVERSE_URL=https://your-org.crm.dynamics.com
AZURE_SCOPE=https://your-org.crm.dynamics.com/.default

# Server Configuration
PORT=3001
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:3000

# Security
JWT_SECRET=your_jwt_secret_here
```

### 3. Azure App Registration Setup

#### Step 1: Create App Registration
1. Go to Azure Portal → Azure Active Directory → App registrations
2. Click "New registration"
3. Name: "OIS Compliance Backend"
4. Supported account types: "Accounts in this organizational directory only"
5. Redirect URI: Leave empty (not needed for client credentials flow)

#### Step 2: Configure API Permissions
1. Go to "API permissions"
2. Click "Add a permission"
3. Select "Dynamics CRM"
4. Choose "Delegated permissions"
5. Select these permissions:
   - `user_impersonation`
   - `access_as_user`
6. Click "Grant admin consent"

#### Step 3: Create Client Secret
1. Go to "Certificates & secrets"
2. Click "New client secret"
3. Add description and set expiration
4. **Copy the secret value immediately** (you won't see it again)

#### Step 4: IP Address Registration (CRITICAL)
1. Go to "Authentication"
2. Under "Platform configurations" → "Web"
3. Add your backend server's IP address to "Redirect URIs"
4. **Alternative**: Add to "Implicit grant and hybrid flows" → "Access tokens"

**Important**: If you're running locally, you may need to:
- Add `http://localhost:3001` to redirect URIs
- Or configure Azure to allow requests from any IP (not recommended for production)

### 4. Dataverse Table Requirements

Ensure your Dataverse environment has these tables with proper permissions:

- `new_submissions` (or equivalent)
- `accounts` (for organizations)
- `new_documenttypes` (or equivalent)
- `contacts`

## Running the Backend

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on port 3001 (or the port specified in config.env).

## API Endpoints

### Authentication & Health
- `GET /health` - Health check
- `GET /api/auth/test-connection` - Test Azure Dataverse connection
- `GET /api/auth/token-status` - Get current token status
- `GET /api/auth/config-status` - Get configuration status
- `POST /api/auth/refresh-token` - Force token refresh

### Submissions
- `GET /api/submissions` - Get all submissions
- `GET /api/submissions/:id` - Get submission by ID
- `POST /api/submissions` - Create new submission
- `PUT /api/submissions/:id` - Update submission
- `DELETE /api/submissions/:id` - Delete submission

### Organizations
- `GET /api/organizations` - Get all organizations
- `GET /api/organizations/:id` - Get organization by ID

### Document Types
- `GET /api/document-types` - Get all document types

### Contacts
- `GET /api/contacts` - Get all contacts
- `POST /api/contacts` - Create new contact
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact

## Troubleshooting

### Common Issues

#### 1. "Invalid client credentials" Error
**Symptoms**: 400 error with "invalid_client"
**Solution**: 
- Verify `AZURE_CLIENT_ID` and `AZURE_CLIENT_SECRET` in config.env
- Ensure client secret hasn't expired
- Check that app registration exists in correct tenant

#### 2. "Forbidden" or "Unauthorized" Error
**Symptoms**: 401/403 errors
**Solution**:
- Verify IP address is registered in Azure App Registration
- Check API permissions are granted
- Ensure admin consent is given for permissions

#### 3. "Invalid scope" Error
**Symptoms**: 400 error with "invalid_scope"
**Solution**:
- Verify `AZURE_SCOPE` format: `https://your-org.crm.dynamics.com/.default`
- Ensure scope matches your Dataverse environment URL

#### 4. Connection Timeout
**Symptoms**: Request timeout errors
**Solution**:
- Check network connectivity
- Verify Dataverse environment is accessible
- Check firewall settings

#### 5. CORS Errors (Frontend)
**Symptoms**: Frontend can't connect to backend
**Solution**:
- Verify `FRONTEND_URL` in config.env matches frontend URL
- Check CORS configuration in server.js
- Ensure backend is running on correct port

### Debugging Steps

1. **Check Configuration**:
   ```bash
   curl http://localhost:3001/api/auth/config-status
   ```

2. **Check Token Status**:
   ```bash
   curl http://localhost:3001/api/auth/token-status
   ```

3. **Test Connection**:
   ```bash
   curl http://localhost:3001/api/auth/test-connection
   ```

4. **Check Backend Logs**:
   Look for detailed error messages in the console output.

### IP Registration Troubleshooting

If you're getting IP-related errors:

1. **Find Your IP Address**:
   ```bash
   # Windows
   ipconfig
   
   # Linux/Mac
   curl ifconfig.me
   ```

2. **Register IP in Azure**:
   - Go to Azure App Registration → Authentication
   - Add your IP to redirect URIs or allowed origins
   - For development, you might need to add multiple IPs

3. **Alternative Solutions**:
   - Use Azure Application Gateway
   - Configure Azure Front Door
   - Use Azure API Management

## Security Considerations

- **Environment Variables**: Never commit sensitive data to version control
- **Client Secrets**: Rotate secrets regularly
- **IP Restrictions**: Use IP whitelisting in production
- **Rate Limiting**: Configure appropriate rate limits
- **HTTPS**: Use HTTPS in production environments

## Development vs Production

### Development
- Uses HTTP
- Less restrictive CORS
- Detailed error logging
- Local IP registration

### Production
- Use HTTPS
- Strict CORS policies
- Minimal error logging
- Proper IP whitelisting
- Environment-specific configurations

## Monitoring

The backend includes several monitoring endpoints:
- Health checks for load balancers
- Token status monitoring
- Configuration validation
- Detailed error logging

## Support

For issues related to:
- **Azure Configuration**: Check Azure documentation
- **Dataverse Permissions**: Contact your Azure admin
- **Backend Issues**: Check logs and troubleshooting guide
- **Frontend Integration**: Verify CORS and API endpoints
