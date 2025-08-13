'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { 
  FileText, 
  Upload, 
  Users, 
  Building, 
  FolderOpen, 
  Calendar,
  ArrowLeft,
  File,
  AlertCircle,
  CheckCircle,
  X,
  Info
} from "lucide-react"
import Link from "next/link"
import { useRouter } from 'next/navigation'
import Swal from 'sweetalert2'
import { apiClient } from '@/lib/api'

interface DocumentType {
  id: string
  name: string
  code: string
  description: string
  status: string
  status_code: number
}

export default function UploadPage() {
  const router = useRouter()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    documentType: '',
    title: '',
    description: '',
    version: '1.0',
    fiscalYear: new Date().getFullYear().toString(),
    comments: ''
  })

  // Obtener el tipo de documento preseleccionado de la URL
  const getPreselectedDocumentType = () => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      return urlParams.get('documentType')
    }
    return null
  }

  // Datos de ejemplo de tipos de documentos (fallback si la API falla)
  const fallbackDocumentTypes: DocumentType[] = [
    {
      id: "696cf76c-4a5f-f011-bec3-0022480b413d",
      name: "Designation Letter (SIMM 5330-A)",
      code: "TRP-DL",
      description: "Designation Letter for Technology Recovery Plan",
      status: "active",
      status_code: 1
    },
    {
      id: "197bc7d9-4a5f-f011-bec3-0022480b413d",
      name: "Technology Recovery Plan (TRP)",
      code: "TRP",
      description: "Technology Recovery Plan document",
      status: "active",
      status_code: 1
    },
    {
      id: "92e72f79-4a5f-f011-bec3-0022480b413d",
      name: "Technology Recovery Program Compliance Certification (SIMM 5325-B)",
      code: "TRP-CERT",
      description: "Technology Recovery Program Compliance Certification",
      status: "active",
      status_code: 1
    },
    {
      id: "8371bf92-4a5f-f011-bec3-0022480b413d",
      name: "System Security Plan (SSP)",
      code: "SSP",
      description: "System Security Plan document",
      status: "active",
      status_code: 1
    }
  ]

  // Obtener tipos de documentos desde la API
  useEffect(() => {
    const fetchDocumentTypes = async () => {
      try {
        setLoading(true)
        const data = await apiClient.getDocumentTypes()
        setDocumentTypes(data as DocumentType[])
        
        // Preseleccionar tipo de documento si viene de "Upload New Version"
        const preselectedType = getPreselectedDocumentType()
        if (preselectedType) {
          setFormData(prev => ({
            ...prev,
            documentType: preselectedType
          }))
        }
      } catch (error) {
        console.error('Error fetching document types:', error)
        // En caso de error, usar los datos de fallback
        setDocumentTypes(fallbackDocumentTypes)
      } finally {
        setLoading(false)
      }
    }

    fetchDocumentTypes()
  }, [])

  // Usar datos dinámicos de la API o fallback si no están disponibles
  const availableDocumentTypes = documentTypes.length > 0 ? documentTypes : fallbackDocumentTypes

  const selectedDocType = availableDocumentTypes.find(doc => doc.id === formData.documentType)

  // Función para obtener la fecha de vencimiento basada en el tipo de documento
  const getDueDate = (docTypeId: string) => {
    const dueDates: { [key: string]: { month: number; day: number } } = {
      "696cf76c-4a5f-f011-bec3-0022480b413d": { month: 3, day: 15 }, // Designation Letter
      "197bc7d9-4a5f-f011-bec3-0022480b413d": { month: 2, day: 28 }, // TRP
      "92e72f79-4a5f-f011-bec3-0022480b413d": { month: 4, day: 30 }, // TRP Certification
      "8371bf92-4a5f-f011-bec3-0022480b413d": { month: 3, day: 31 }  // SSP
    }
    
    const dueDate = dueDates[docTypeId]
    return dueDate ? `${dueDate.month}/${dueDate.day}` : 'TBD'
  }

  // Función para obtener la frecuencia basada en el tipo de documento
  const getFrequency = (docTypeId: string) => {
    const frequencies: { [key: string]: string } = {
      "696cf76c-4a5f-f011-bec3-0022480b413d": "Annual",
      "197bc7d9-4a5f-f011-bec3-0022480b413d": "Annual", 
      "92e72f79-4a5f-f011-bec3-0022480b413d": "Annual",
      "8371bf92-4a5f-f011-bec3-0022480b413d": "Annual"
    }
    
    return frequencies[docTypeId] || "Annual"
  }

  // Función para obtener las instrucciones basadas en el tipo de documento
  const getInstructions = (docTypeId: string) => {
    const instructions: { [key: string]: string } = {
      "696cf76c-4a5f-f011-bec3-0022480b413d": "Complete the designation letter template and upload the signed document.",
      "197bc7d9-4a5f-f011-bec3-0022480b413d": "Complete the Technology Recovery Plan template with your organization's specific details.",
      "92e72f79-4a5f-f011-bec3-0022480b413d": "Complete the certification form and upload the signed document.",
      "8371bf92-4a5f-f011-bec3-0022480b413d": "Complete the System Security Plan template with your security requirements and controls."
    }
    
    return instructions[docTypeId] || "Please complete the document according to the template and upload the signed version."
  }

     const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
     const file = event.target.files?.[0]
     if (file) {
       // Validate file type
       if (!file.type.includes('pdf')) {
         Swal.fire({
           icon: 'warning',
           title: 'Invalid File Type',
           text: 'Only PDF files are allowed',
           confirmButtonColor: '#2563eb'
         })
         return
       }
       
       // Validate file size (10MB maximum)
       if (file.size > 10 * 1024 * 1024) {
         Swal.fire({
           icon: 'warning',
           title: 'File Too Large',
           text: 'The file is too large. Maximum 10MB',
           confirmButtonColor: '#2563eb'
         })
         return
       }
       
       setSelectedFile(file)
     }
   }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    
         if (!selectedFile) {
       Swal.fire({
         icon: 'warning',
         title: 'File Required',
         text: 'Please select a file',
         confirmButtonColor: '#2563eb'
       })
       return
     }
     
     if (!formData.documentType) {
       Swal.fire({
         icon: 'warning',
         title: 'Document Type Required',
         text: 'Please select a document type',
         confirmButtonColor: '#2563eb'
       })
       return
     }
     
     if (!formData.title.trim()) {
       Swal.fire({
         icon: 'warning',
         title: 'Title Required',
         text: 'Please enter a title',
         confirmButtonColor: '#2563eb'
       })
       return
     }

    setIsUploading(true)
    setUploadProgress(0)

    try {
      // Crear FormData para enviar al API
      const uploadFormData = new FormData()
      uploadFormData.append('documentType', formData.documentType)
      uploadFormData.append('title', formData.title)
      uploadFormData.append('description', formData.description)
      uploadFormData.append('version', formData.version)
      uploadFormData.append('fiscalYear', formData.fiscalYear)
      uploadFormData.append('comments', formData.comments)
      uploadFormData.append('file', selectedFile)

      // Simular progreso de upload
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      // Enviar al API
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error uploading document')
      }

      const result = await response.json()
      
      setUploadProgress(100)
      
             // Success
       setTimeout(() => {
         Swal.fire({
           icon: 'success',
           title: 'Document Uploaded Successfully!',
           text: `The document has been registered with ID: ${result.submissionId}`,
           confirmButtonColor: '#2563eb',
           confirmButtonText: 'Go to Dashboard'
         }).then((result) => {
           if (result.isConfirmed) {
             router.push('/dashboard')
           }
         })
       }, 500)
      
         } catch (error) {
       console.error('Error uploading document:', error)
       Swal.fire({
         icon: 'error',
         title: 'Error Uploading Document',
         text: error instanceof Error ? error.message : 'Unknown error',
         confirmButtonColor: '#2563eb'
       })
     } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }

  const removeFile = () => {
    setSelectedFile(null)
    const fileInput = document.getElementById('file-input') as HTMLInputElement
    if (fileInput) {
      fileInput.value = ''
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">
                  Pravia CRM with AI
                </div>
                <div className="text-xs text-gray-500">Document Upload</div>
              </div>
            </div>

            <nav className="hidden md:flex space-x-8">
              <Link href="/dashboard" className="text-gray-700 hover:text-gray-900 text-sm font-medium">
                Dashboard
              </Link>
              <Link href="/submissions" className="text-gray-700 hover:text-gray-900 text-sm font-medium">
                Submissions
              </Link>
              <Link href="/contacts" className="text-gray-700 hover:text-gray-900 text-sm font-medium">
                Contacts
              </Link>
            </nav>

            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">Test User</span>
              <Link href="/" className="text-sm text-blue-600 hover:text-blue-800">
                Sign Out
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <nav className="p-4 space-y-2">
            <Link href="/dashboard" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100">
              <Building className="w-5 h-5" />
              <span>Dashboard</span>
            </Link>
            <Link
              href="/contacts"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              <Users className="w-5 h-5" />
              <span>Contacts</span>
            </Link>
            <Link
              href="/submissions"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              <FolderOpen className="w-5 h-5" />
              <span>Submissions</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {/* Breadcrumb */}
          <div className="mb-6">
            <Link href="/dashboard" className="flex items-center text-blue-600 hover:text-blue-800">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Link>
          </div>

          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">
                {getPreselectedDocumentType() ? 'Upload New Version' : 'Upload Compliance Document'}
              </h1>
              <p className="text-gray-600 mt-2">
                {getPreselectedDocumentType() 
                  ? 'Upload a new version of an existing compliance document'
                  : 'Submit a new compliance document to the Pravia CRM with AI'
                }
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Document Type Selection */}
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <span>Document Type</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="documentType" className="text-sm font-medium text-gray-700">
                      Select Document Type *
                    </Label>
                    <Select 
                      value={formData.documentType} 
                      onValueChange={(value) => handleInputChange('documentType', value)}
                    >
                              <SelectTrigger className="mt-1" disabled={loading}>
          <SelectValue placeholder={loading ? "Loading..." : "Choose a document type"} />
                      </SelectTrigger>
                      <SelectContent>
                        {availableDocumentTypes.map((docType) => (
                          <SelectItem key={docType.id} value={docType.id}>
                            <div className="flex flex-col">
                              <span className="font-medium">{docType.name}</span>
                              <span className="text-xs text-gray-500">{docType.code}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedDocType && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-blue-900 mb-2">
                            {selectedDocType.name}
                          </h4>
                          <p className="text-sm text-blue-800 mb-3">
                            {selectedDocType.description}
                          </p>
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4 text-blue-600" />
                              <span className="text-sm text-blue-800">
                                Due Date: {getDueDate(selectedDocType.id)}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <File className="w-4 h-4 text-blue-600" />
                              <span className="text-sm text-blue-800">
                                Frequency: {getFrequency(selectedDocType.id)}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge className={selectedDocType.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                                {selectedDocType.status === 'active' ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                          </div>
                          <div className="mt-3 p-3 bg-white rounded border border-blue-200">
                            <p className="text-sm text-blue-900">
                              <strong>Instructions:</strong> {getInstructions(selectedDocType.id)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Document Information */}
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <File className="w-5 h-5 text-green-600" />
                    <span>Document Information</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="title" className="text-sm font-medium text-gray-700">
                      Document Title *
                    </Label>
                    <Input
                      id="title"
                      type="text"
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      placeholder="Enter document title"
                      className="mt-1"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Enter document description"
                      className="mt-1"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="version" className="text-sm font-medium text-gray-700">
                        Version
                      </Label>
                      <Input
                        id="version"
                        type="text"
                        value={formData.version}
                        onChange={(e) => handleInputChange('version', e.target.value)}
                        placeholder="1.0"
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="fiscalYear" className="text-sm font-medium text-gray-700">
                        Fiscal Year
                      </Label>
                      <Input
                        id="fiscalYear"
                        type="number"
                        value={formData.fiscalYear}
                        onChange={(e) => handleInputChange('fiscalYear', e.target.value)}
                        placeholder="2025"
                        className="mt-1"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* File Upload */}
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Upload className="w-5 h-5 text-purple-600" />
                    <span>File Upload</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="file-input" className="text-sm font-medium text-gray-700">
                      Select PDF File *
                    </Label>
                    <div className="mt-1">
                      <Input
                        id="file-input"
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        className="cursor-pointer"
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Maximum file size: 10MB. Only PDF files are accepted.
                    </p>
                  </div>

                  {selectedFile && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <div>
                            <p className="text-sm font-medium text-green-900">
                              {selectedFile.name}
                            </p>
                            <p className="text-xs text-green-700">
                              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={removeFile}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {isUploading && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-blue-900">Uploading...</span>
                          <span className="text-sm text-blue-700">{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-blue-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Additional Comments */}
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    <span>Additional Comments</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={formData.comments}
                    onChange={(e) => handleInputChange('comments', e.target.value)}
                    placeholder="Add any additional comments or notes about this submission..."
                    rows={4}
                  />
                </CardContent>
              </Card>

              {/* Submit Button */}
              <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                <Link href="/dashboard">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
                
                <Button 
                  type="submit" 
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={loading || isUploading}
                >
                  {loading || isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {loading ? "Loading..." : "Uploading..."}
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Submit Document
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  )
} 