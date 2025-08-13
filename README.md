# OIS Compliance Portal - Azure Dataverse Integration

A comprehensive compliance document management system built with Next.js frontend and Express.js backend, integrated with Azure Dataverse/Dynamics 365.

## 🚀 Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Azure         │
│   (Next.js)     │◄──►│   (Express.js)  │◄──►│   Dataverse     │
│   Port: 3000    │    │   Port: 3001    │    │   / Dynamics 365│
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📋 Features

### Frontend (Next.js)
- **Dashboard**: Document overview with year filtering
- **Document Management**: Upload, view, and edit submissions
- **Contact Management**: Add and manage team contacts
- **Responsive Design**: Modern UI with Tailwind CSS
- **Real-time Updates**: Dynamic data fetching from backend

### Backend (Express.js)
- **Azure Integration**: Seamless Dataverse/Dynamics 365 connectivity
- **Token Management**: Automatic Azure AD authentication
- **RESTful API**: Clean endpoints for all operations
- **Security**: CORS protection, rate limiting, helmet headers
- **Error Handling**: Comprehensive error management

### Azure Dataverse
- **Data Storage**: Secure cloud-based data management
- **User Management**: Integrated with Azure AD
- **Scalability**: Enterprise-grade infrastructure
- **Compliance**: Built-in security and compliance features

## 🛠️ Prerequisites

- **Node.js 18+**
- **Azure Dataverse/Dynamics 365 environment**
- **Azure App Registration** with proper permissions
- **Git** for version control

## 🔧 Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd government-portal

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 2. Azure App Registration Setup

1. **Create App Registration**:
   - Go to Azure Portal → Azure Active Directory → App registrations
   - Create new registration
   - Set redirect URI to `http://localhost:3001`

2. **Configure API Permissions**:
   - Add permissions for Dynamics CRM
   - Grant admin consent for:
     - `user_impersonation`
     - `Delegated permissions`

3. **Create Client Secret**:
   - Go to Certificates & secrets
   - Create new client secret
   - Copy the value

4. **Get Credentials**:
   - Copy Application (client) ID
   - Copy Directory (tenant) ID

### 3. Configure Environment Variables

#### Backend Configuration (`backend/config.env`)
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

#### Frontend Configuration (`frontend.env`)
```env
# Frontend Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001

# Development settings
NODE_ENV=development
```

### 4. Dataverse Table Setup

Ensure your Dataverse environment has these tables:

#### Submissions Table (`new_submissions`)
- `new_submissionid` (Primary Key)
- `new_title` (Text)
- `new_description` (Text)
- `new_version` (Text)
- `new_status` (Choice: draft, submitted, under_review, approved, rejected, pending_changes)
- `new_fiscalyear` (Number)
- `new_filepath` (Text)
- `new_filesize` (Number)
- `new_filetype` (Text)
- `new_comments` (Text)
- `_organizationid_value` (Lookup to accounts)
- `_documenttypeid_value` (Lookup to new_documenttypes)

#### Document Types Table (`new_documenttypes`)
- `new_documenttypeid` (Primary Key)
- `new_name` (Text)
- `new_code` (Text)
- `new_description` (Text)
- `new_instructions` (Text)
- `new_duedatemonth` (Number)
- `new_duedateday` (Number)

#### Organizations Table (`accounts`)
- Standard Dynamics 365 accounts table
- Uses existing fields: `accountid`, `name`, `accountnumber`, etc.

#### Contacts Table (`contacts`)
- Standard Dynamics 365 contacts table
- Uses existing fields: `contactid`, `firstname`, `lastname`, etc.

## 🏃‍♂️ Running the Application

### Development Mode

1. **Start Backend Server**:
   ```bash
   cd backend
   npm run dev
   ```
   Backend will start on `http://localhost:3001`

2. **Start Frontend Server**:
   ```bash
   npm run dev
   ```
   Frontend will start on `http://localhost:3000`

3. **Test Connection**:
   ```bash
   curl http://localhost:3001/api/auth/test-connection
   ```

### Production Mode

1. **Build Frontend**:
   ```bash
   npm run build
   npm start
   ```

2. **Start Backend**:
   ```bash
   cd backend
   npm start
   ```

## 📡 API Endpoints

### Authentication
- `GET /api/auth/test-connection` - Test Azure connection
- `GET /api/auth/token-status` - Get current token status
- `POST /api/auth/refresh-token` - Force token refresh

### Submissions
- `GET /api/submissions` - Get all submissions (with filters)
- `GET /api/submissions/:id` - Get submission by ID
- `POST /api/submissions` - Create new submission
- `PUT /api/submissions/:id` - Update submission
- `DELETE /api/submissions/:id` - Delete submission

### Organizations
- `GET /api/organizations` - Get all organizations
- `GET /api/organizations/:id` - Get organization by ID
- `POST /api/organizations` - Create new organization
- `PUT /api/organizations/:id` - Update organization
- `DELETE /api/organizations/:id` - Deactivate organization

### Document Types
- `GET /api/document-types` - Get all document types
- `GET /api/document-types/:id` - Get document type by ID
- `POST /api/document-types` - Create new document type
- `PUT /api/document-types/:id` - Update document type
- `DELETE /api/document-types/:id` - Deactivate document type

### Contacts
- `GET /api/contacts` - Get all contacts
- `GET /api/contacts/:id` - Get contact by ID
- `POST /api/contacts` - Create new contact
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Deactivate contact

## 🔍 Testing

### Backend Testing
```bash
cd backend
npm run dev

# Test Azure connection
curl http://localhost:3001/api/auth/test-connection

# Check token status
curl http://localhost:3001/api/auth/token-status
```

### Frontend Testing
1. Open `http://localhost:3000`
2. Navigate through different sections
3. Test document upload functionality
4. Verify contact management features

## 🛠️ Troubleshooting

### Common Issues

1. **"AADSTS700016: Application with identifier was not found"**
   - Check `AZURE_CLIENT_ID` is correct
   - Verify app registration exists in the correct tenant

2. **"AADSTS7000215: Invalid client secret"**
   - Check `AZURE_CLIENT_SECRET` is correct
   - Ensure secret hasn't expired

3. **"AADSTS50020: User account from a different tenant"**
   - Check `AZURE_TENANT_ID` matches your organization

4. **CORS errors**
   - Verify `FRONTEND_URL` in backend config
   - Check CORS configuration in server.js

5. **"Resource not found" errors**
   - Verify `AZURE_DATAVERSE_URL` is correct
   - Check table names match your Dataverse environment

6. **Frontend can't connect to backend**
   - Ensure backend is running on port 3001
   - Check `NEXT_PUBLIC_API_URL` in frontend.env
   - Verify CORS settings

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
```

## 🔒 Security Considerations

- Store sensitive credentials in environment variables
- Use HTTPS in production
- Implement proper authentication for production use
- Consider implementing API key authentication
- Monitor and log all API access
- Regular token refresh and management

## 📁 Project Structure

```
government-portal/
├── app/                    # Next.js frontend pages
│   ├── dashboard/         # Dashboard views
│   ├── submissions/       # Submissions management
│   ├── contacts/          # Contact management
│   └── upload/           # Document upload
├── backend/               # Express.js backend
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   └── server.js         # Main server file
├── components/           # React components
├── lib/                  # Utilities and API client
├── public/              # Static assets
└── styles/              # CSS styles
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 📞 Support

For support and questions:
- Check the troubleshooting section
- Review Azure Dataverse documentation
- Contact the development team

## 🔄 Migration from MySQL

This project has been migrated from MySQL to Azure Dataverse. The migration includes:

- **Removed**: MySQL database files and configuration
- **Added**: Azure Dataverse integration
- **Updated**: All API calls to use the new backend
- **Enhanced**: Security and scalability

For migration details, see the commit history and documentation.
