'use client'

import { useState, useEffect, use } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Upload, Users, Building, Building2, FolderOpen, Calendar, ArrowLeft, Download, Eye, Edit, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import ViewPDFButton from "@/components/ViewPDFButton"
import EditSubmissionModal from "@/components/EditSubmissionModal"

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default function DocumentDetailsPage({ params }: PageProps) {
  const resolvedParams = use(params)
  const documentId = parseInt(resolvedParams.id)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [submissions, setSubmissions] = useState<any[]>([])
  const [organization, setOrganization] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  if (isNaN(documentId)) {
    notFound()
  }

  // Función para cargar datos
  const fetchData = async () => {
    setLoading(true)
    try {
      const { apiClient } = await import('@/lib/api')
      
      // Obtener submissions
      const submissionsData = await apiClient.getSubmissions({ organizationId: 1 })
      setSubmissions(submissionsData)

      // Obtener organización
      const orgData = await apiClient.getOrganization(1)
      setOrganization(orgData)
    } catch (error) {
      console.error("Error fetching document details:", error)
    } finally {
      setLoading(false)
    }
  }

  // Cargar datos al montar el componente
  useEffect(() => {
    fetchData()
  }, [])

  // Función para manejar la edición
  const handleEditSave = async (updatedData: any) => {
    if (!latestSubmission) return

    try {
      const { apiClient } = await import('@/lib/api')
      await apiClient.updateSubmission(latestSubmission.id, updatedData)
      
      // Recargar datos para mostrar los cambios
      await fetchData()
    } catch (error) {
      console.error('Error updating submission:', error)
      throw error
    }
  }

  // Definir los 4 tipos de documentos obligatorios (fijos)
  const requiredDocumentTypes = [
    {
      id: 4,
      name: "Technology Recovery Plan Designation Letter",
      code: "TRP-DL",
      description: "Designation Letter for Technology Recovery Plan",
      due_date_month: 3,
      due_date_day: 15,
      icon: FileText
    },
    {
      id: 2,
      name: "Technology Recovery Plan Certification",
      code: "TRP-CERT", 
      description: "Technology Recovery Plan Certification",
      due_date_month: 4,
      due_date_day: 30,
      icon: FileText
    },
    {
      id: 1,
      name: "Technology Recovery Plan",
      code: "TRP",
      description: "Technology Recovery Plan document",
      due_date_month: 2,
      due_date_day: 28,
      icon: FileText
    },
    {
      id: 3,
      name: "System Security Plan",
      code: "SSP",
      description: "System Security Plan document",
      due_date_month: 3,
      due_date_day: 31,
      icon: FileText
    }
  ]



  // Encontrar el documento específico
  const document = requiredDocumentTypes.find(doc => doc.id === documentId)
  
  if (!document) {
    notFound()
  }

  // Obtener el año de la URL o usar el año actual por defecto
  const getYearFromURL = () => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      const yearParam = urlParams.get('year')
      return yearParam ? parseInt(yearParam) : new Date().getFullYear()
    }
    return new Date().getFullYear()
  }

  const selectedYear = getYearFromURL()
  
  // Buscar todas las submissions para este tipo de documento del año seleccionado
  const documentSubmissions = submissions
    .filter(sub => sub.document_type_id === documentId)
    .filter(sub => new Date(sub.created_at).getFullYear() === selectedYear)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  
  const latestSubmission = documentSubmissions[0]

  // Función para determinar el estado del documento
  const getDocumentStatus = () => {
    if (!latestSubmission) {
      return {
        status: "pending",
        statusText: "Pending",
        statusColor: "bg-red-100 text-red-800",
        statusIcon: <FileText className="w-5 h-5 text-gray-600" />
      }
    }
    
    const submissionStatus = latestSubmission.status
      if (submissionStatus === "approved") {
        return {
          status: "completed",
          statusText: "Completed",
          statusColor: "bg-green-100 text-green-800",
          statusIcon: <CheckCircle className="w-5 h-5 text-green-600" />
        }
      } else if (submissionStatus === "submitted") {
        return {
          status: "submitted",
          statusText: "Submitted",
          statusColor: "bg-blue-100 text-blue-800",
          statusIcon: <Clock className="w-5 h-5 text-blue-600" />
        }
      } else if (submissionStatus === "under_review") {
        return {
          status: "under_review",
          statusText: "Under Review",
          statusColor: "bg-yellow-100 text-yellow-800",
          statusIcon: <Clock className="w-5 h-5 text-yellow-600" />
        }
      } else if (submissionStatus === "pending_changes") {
        return {
          status: "pending_changes",
          statusText: "Pending Changes",
          statusColor: "bg-orange-100 text-orange-800",
          statusIcon: <Clock className="w-5 h-5 text-orange-600" />
        }
      } else if (submissionStatus === "rejected") {
        return {
          status: "rejected",
          statusText: "Rejected",
          statusColor: "bg-red-100 text-red-800",
          statusIcon: <XCircle className="w-5 h-5 text-red-600" />
        }
      } else if (submissionStatus === "draft") {
        return {
          status: "draft",
          statusText: "Draft",
          statusColor: "bg-gray-100 text-gray-800",
          statusIcon: <FileText className="w-5 h-5 text-gray-600" />
        }
      }
      
      // Estado no reconocido
      return {
        status: "pending",
        statusText: "Pending",
        statusColor: "bg-red-100 text-red-800",
        statusIcon: <FileText className="w-5 h-5 text-gray-600" />
      }
  }

  const docStatus = getDocumentStatus()

  // No mostrar loading general, mostrar la vista completa con spinners en las cards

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
                <div className="text-xs text-gray-500">Document Management</div>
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
          {/* Department Badge */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-teal-600" />
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-900">
                  DOT / CALTRANS
                </div>
                <div className="text-xs text-gray-500">Department</div>
              </div>
            </div>
          </div>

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
            <Link href={`/dashboard?year=${selectedYear}`} className="flex items-center text-blue-600 hover:text-blue-800">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Link>
          </div>

          {/* Document Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{document.name}</h1>
              <p className="text-gray-600 mt-2">{document.description}</p>
              <p className="text-sm text-gray-500 mt-1">Fiscal Year: {selectedYear}</p>
              <div className="flex items-center space-x-4 mt-4">
                <Badge className="bg-blue-100 text-blue-800">
                  {document.code}
                </Badge>
                <Badge className={docStatus.statusColor}>
                  {docStatus.statusText}
                </Badge>
              </div>
            </div>
                         <div className="flex items-center space-x-3">
               <Button 
                 variant="outline" 
                 className="bg-transparent"
                 onClick={() => setIsEditModalOpen(true)}
                 disabled={!latestSubmission}
               >
                 <Edit className="w-4 h-4 mr-2" />
                 Edit
               </Button>
               <Link href={`/upload?documentType=${documentId}`}>
                 <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                   <Upload className="w-4 h-4 mr-2" />
                   Upload New Version
                 </Button>
               </Link>
             </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Document Information */}
            <div className="lg:col-span-2 space-y-6">
              {/* Current Version */}
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <span>Current Version</span>
                  </CardTitle>
                </CardHeader>
                                 <CardContent>
                   {loading ? (
                     <div className="flex items-center justify-center py-8">
                       <Loader2 className="w-6 h-6 animate-spin text-blue-600 mr-2" />
                       <span className="text-gray-600">Loading submission data...</span>
                     </div>
                   ) : latestSubmission ? (
                     <div className="space-y-4">
                       <div className="flex items-center justify-between">
                         <div>
                           <h3 className="font-medium text-gray-900">{latestSubmission.title}</h3>
                           <p className="text-sm text-gray-600">Version {latestSubmission.version}</p>
                         </div>
                         <div className="flex items-center space-x-2">
                           {docStatus.statusIcon}
                           <Badge className={docStatus.statusColor}>
                             {docStatus.statusText}
                           </Badge>
                         </div>
                       </div>
                       
                       <div className="grid grid-cols-2 gap-4 text-sm">
                         <div>
                           <span className="text-gray-500">Submitted by:</span>
                           <p className="font-medium">User ID: {latestSubmission.submitted_by}</p>
                         </div>
                         <div>
                           <span className="text-gray-500">Submission date:</span>
                           <p className="font-medium">
                             {new Date(latestSubmission.created_at).toLocaleDateString()}
                           </p>
                         </div>
                         <div>
                           <span className="text-gray-500">File size:</span>
                           <p className="font-medium">
                             {latestSubmission.file_size ? `${(latestSubmission.file_size / 1024 / 1024).toFixed(2)} MB` : 'N/A'}
                           </p>
                         </div>
                         <div>
                           <span className="text-gray-500">File type:</span>
                           <p className="font-medium">{latestSubmission.file_type || 'N/A'}</p>
                         </div>
                       </div>

                       <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
                         <ViewPDFButton filePath={latestSubmission.file_path} />
                         <Button variant="outline" className="bg-transparent">
                           <Download className="w-4 h-4 mr-2" />
                           Download
                         </Button>
                       </div>
                     </div>
                   ) : (
                     <div className="text-center py-8">
                       <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                       <h3 className="text-lg font-medium text-gray-900 mb-2">No submission yet</h3>
                       <p className="text-gray-600 mb-4">This document hasn't been submitted yet.</p>
                       <Link href="/upload">
                         <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                           <Upload className="w-4 h-4 mr-2" />
                           Submit Document
                         </Button>
                       </Link>
                     </div>
                   )}
                 </CardContent>
              </Card>

              {/* Document Requirements */}
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Document Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Frequency:</span>
                        <p className="font-medium capitalize">Annual</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Required:</span>
                        <p className="font-medium">Yes</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Due Date:</span>
                        <p className="font-medium">
                          {document.due_date_month && document.due_date_day 
                            ? `${document.due_date_month}/${document.due_date_day}`
                            : 'Not specified'
                          }
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Status:</span>
                        <p className="font-medium">Active</p>
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-gray-500 text-sm">Instructions:</span>
                      <p className="text-sm mt-1">Please ensure all required information is included in your submission.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Organization Info */}
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Organization</CardTitle>
                </CardHeader>
                                 <CardContent>
                   {loading ? (
                     <div className="flex items-center justify-center py-6">
                       <Loader2 className="w-5 h-5 animate-spin text-blue-600 mr-2" />
                       <span className="text-gray-600 text-sm">Loading organization...</span>
                     </div>
                   ) : (
                     <div className="space-y-3">
                       <div>
                         <span className="text-gray-500 text-sm">Name:</span>
                         <p className="font-medium">{organization?.name || 'Unknown'}</p>
                       </div>
                       <div>
                         <span className="text-gray-500 text-sm">Code:</span>
                         <p className="font-medium">{organization?.code || 'N/A'}</p>
                       </div>
                       <div>
                         <span className="text-gray-500 text-sm">Status:</span>
                         <p className="font-medium capitalize">{organization?.status || 'Unknown'}</p>
                       </div>
                     </div>
                   )}
                 </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Link href="/upload">
                      <Button variant="outline" className="w-full justify-start">
                        <Upload className="w-4 h-4 mr-2" />
                        Upload New Version
                      </Button>
                    </Link>
                    <Button variant="outline" className="w-full justify-start">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Document
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Download className="w-4 h-4 mr-2" />
                      Download Template
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Document History */}
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Document History</CardTitle>
                </CardHeader>
                                 <CardContent>
                   {loading ? (
                     <div className="flex items-center justify-center py-6">
                       <Loader2 className="w-5 h-5 animate-spin text-blue-600 mr-2" />
                       <span className="text-gray-600 text-sm">Loading history...</span>
                     </div>
                   ) : (
                     <div className="space-y-3">
                       {latestSubmission ? (
                         <div className="text-sm">
                           <div className="flex items-center justify-between">
                             <span>Current version</span>
                             <span className="text-gray-500">{new Date(latestSubmission.created_at).toLocaleDateString()}</span>
                           </div>
                         </div>
                       ) : (
                         <div className="text-sm text-gray-500">
                           No submission history available
                         </div>
                       )}
                     </div>
                   )}
                 </CardContent>
              </Card>
            </div>
          </div>
                 </main>
       </div>

       {/* Edit Modal */}
       <EditSubmissionModal
         submission={latestSubmission}
         isOpen={isEditModalOpen}
         onClose={() => setIsEditModalOpen(false)}
         onSave={handleEditSave}
       />
     </div>
   )
 } 