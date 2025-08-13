// API Client for communicating with the backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Default organization ID for California Department of Transportation
const DEFAULT_ORGANIZATION_ID = '81ccf32b-615f-f011-bec3-0022480b413d';

// Status mapping functions for Dataverse
const mapSubmissionStatus = (statusCode: number): string => {
  switch (statusCode) {
    case 448150000: return 'draft';
    case 448150001: return 'submitted';
    case 448150002: return 'under_review';
    case 448150003: return 'approved';
    case 448150004: return 'rejected';
    default: return 'unknown';
  }
};

const mapContactStatus = (statusCode: number): string => {
  return statusCode === 1 ? 'active' : 'inactive';
};

const mapDocumentTypeStatus = (statusCode: number): string => {
  return statusCode === 1 ? 'active' : 'inactive';
};

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      console.log(`🌐 Making API request to: ${url}`);
      const response = await fetch(url, config);
      
      console.log(`📡 Response status: ${response.status} for ${endpoint}`);
      
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          // If we can't parse the error response, use the status text
          errorMessage = `${errorMessage} - ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      console.log(`✅ Success response for ${endpoint}:`, data);
      return data;
    } catch (error) {
      console.error(`❌ API request failed for ${endpoint}:`, error);
      console.error(`🔗 URL: ${url}`);
      console.error(`⚙️ Config:`, config);
      throw error;
    }
  }

  // Auth endpoints
  auth = {
    testConnection: () => this.request('/api/auth/test-connection'),
    getTokenStatus: () => this.request('/api/auth/token-status'),
    refreshToken: () => this.request('/api/auth/refresh-token', { method: 'POST' }),
  };

  // Submissions endpoints
  submissions = {
    getAll: (params?: { organizationId?: string; year?: number; documentTypeId?: string }) => {
      const searchParams = new URLSearchParams();
      if (params?.organizationId) searchParams.append('organizationId', params.organizationId);
      if (params?.year) searchParams.append('year', params.year.toString());
      if (params?.documentTypeId) searchParams.append('documentTypeId', params.documentTypeId);
      
      const query = searchParams.toString();
      return this.request(`/api/submissions${query ? `?${query}` : ''}`);
    },
    
    getById: (id: string) => this.request(`/api/submissions/${id}`),
    
    create: (data: any) => this.request('/api/submissions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
    update: (id: string, data: any) => this.request(`/api/submissions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
    delete: (id: string) => this.request(`/api/submissions/${id}`, {
      method: 'DELETE',
    }),
  };

  // Organizations endpoints
  organizations = {
    getAll: () => this.request('/api/organizations'),
    getById: (id: string) => this.request(`/api/organizations/${id}`),
    create: (data: any) => this.request('/api/organizations', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => this.request(`/api/organizations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => this.request(`/api/organizations/${id}`, {
      method: 'DELETE',
    }),
  };

  // Document types endpoints
  documentTypes = {
    getAll: () => this.request('/api/document-types'),
    getById: (id: string) => this.request(`/api/document-types/${id}`),
    create: (data: any) => this.request('/api/document-types', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => this.request(`/api/document-types/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => this.request(`/api/document-types/${id}`, {
      method: 'DELETE',
    }),
  };

  // Contacts endpoints
  contacts = {
    getAll: () => this.request('/api/contacts'),
    getById: (id: string) => this.request(`/api/contacts/${id}`),
    create: (data: any) => this.request('/api/contacts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: string, data: any) => this.request(`/api/contacts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => this.request(`/api/contacts/${id}`, {
      method: 'DELETE',
    }),
  };

  // Convenience methods for common operations
  getSubmissions = (params?: { organizationId?: string; year?: number; documentTypeId?: string }) => {
    return this.submissions.getAll({
      organizationId: params?.organizationId || DEFAULT_ORGANIZATION_ID,
      year: params?.year,
      documentTypeId: params?.documentTypeId,
    });
  };

  getOrganization = (id?: string) => {
    return this.organizations.getById(id || DEFAULT_ORGANIZATION_ID);
  };

  getDocumentTypes = () => {
    return this.documentTypes.getAll();
  };

  getContacts = () => {
    return this.contacts.getAll();
  };

  createContact = (data: any) => {
    return this.contacts.create(data);
  };

  updateSubmission = (id: string, data: any) => {
    return this.submissions.update(id, data);
  };
}

// Export the API client instance
export const apiClient = new ApiClient();

// Export utility functions
export { mapSubmissionStatus, mapContactStatus, mapDocumentTypeStatus, DEFAULT_ORGANIZATION_ID };
