"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, Upload, Users, Building, Building2, FolderOpen, Calendar } from "lucide-react"
import Link from "next/link"
import FileIcon from "@/components/FileIcon"
import { useEffect, useMemo, useState } from "react"
import { apiClient, mapSubmissionStatus, DEFAULT_ORGANIZATION_ID } from "@/lib/api"

interface Submission {
  id: string;
  title: string;
  status: string;
  status_code: number;
  organization_id: string;
  document_type_id: string;
  created_at: string;
  updated_at: string;
  fiscal_year: number;
  file_path?: string;
  file_name?: string;
  file_size?: number;
  file_created?: string;
  has_file?: boolean;
}

interface DocumentType {
  id: string;
  name: string;
  code: string;
  description: string;
  status: string;
  status_code: number;
  // Opcionales desde backend
  due_date_month?: number | null;
  due_date_day?: number | null;
  due_date?: string | null; // "YYYY-MM-DD" si usas DateOnly en Dataverse
  is_active?: boolean;
}

type UINormalizedDoc = {
  id: string;
  title: string;
  dueDate: string;
  lastSubmitted: string;
  status: string;
  statusText: string;
  icon: typeof FileText;
  description: string;
  code: string;
  submission: Submission | null;
  isOverdue: boolean;
}

export default function Dashboard() {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([])
  const [loadingSubmissions, setLoadingSubmissions] = useState(true)
  const [loadingDocTypes, setLoadingDocTypes] = useState(true)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  // Leer el año de la URL al cargar la página
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      const yearParam = urlParams.get('year')
      if (yearParam) {
        const year = parseInt(yearParam)
        if (!isNaN(year)) setSelectedYear(year)
      }
    }
  }, [])

  // Generar años para el dropdown (4 atrás, actual, 4 adelante)
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 9 }, (_, i) => currentYear - 4 + i)

  // Fetch submissions por año (filtradas en frontend por created_at)
  const fetchSubmissions = async (year: number) => {
    setLoadingSubmissions(true)
    try {
      const data = await apiClient.getSubmissions({
        organizationId: DEFAULT_ORGANIZATION_ID
      })
      const yearFilteredData = (data as Submission[]).filter(
        (submission) => new Date(submission.created_at).getFullYear() === year
      )
      setSubmissions(yearFilteredData)
    } catch (error) {
      console.error("❌ Error fetching submissions:", error)
      setSubmissions([])
    } finally {
      setLoadingSubmissions(false)
    }
  }

  // Cargar datos iniciales de submissions (y cada vez que cambie el año)
  useEffect(() => {
    fetchSubmissions(selectedYear)
  }, [selectedYear])

  // Cargar tipos de documentos
  useEffect(() => {
    const fetchDocumentTypes = async () => {
      setLoadingDocTypes(true)
      try {
        const data = await apiClient.getDocumentTypes() // llama a /api/document-types
        setDocumentTypes((data as DocumentType[]) || [])
      } catch (error) {
        console.error("❌ Error fetching document types:", error)
        setDocumentTypes([])
      } finally {
        setLoadingDocTypes(false)
      }
    }
    fetchDocumentTypes()
  }, [])

  // Estado por tipo de documento (usando submissions del año seleccionado)
  const getDocumentStatus = (docTypeId: string) => {
    const yearSubmissions = submissions
      .filter((sub) => sub.document_type_id === docTypeId)
      .filter((sub) => new Date(sub.created_at).getFullYear() === selectedYear)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    const latestSubmission = yearSubmissions[0]

    if (!latestSubmission) {
      return {
        status: "pending",
        statusText: "Pending",
        lastSubmitted: "Never",
        submission: null,
        isOverdue: false
      }
    }

    const submissionStatus = mapSubmissionStatus(latestSubmission.status_code)

    if (submissionStatus === "approved") {
      return {
        status: "completed",
        statusText: "Completed",
        lastSubmitted: new Date(latestSubmission.created_at).toLocaleDateString(),
        submission: latestSubmission,
        isOverdue: false
      }
    } else if (submissionStatus === "submitted") {
      return {
        status: "submitted",
        statusText: "Submitted",
        lastSubmitted: new Date(latestSubmission.created_at).toLocaleDateString(),
        submission: latestSubmission,
        isOverdue: false
      }
    } else if (submissionStatus === "under_review") {
      return {
        status: "under_review",
        statusText: "Under Review",
        lastSubmitted: new Date(latestSubmission.created_at).toLocaleDateString(),
        submission: latestSubmission,
        isOverdue: false
      }
    } else if (submissionStatus === "draft") {
      return {
        status: "draft",
        statusText: "Draft",
        lastSubmitted: new Date(latestSubmission.created_at).toLocaleDateString(),
        submission: latestSubmission,
        isOverdue: false
      }
    } else if (submissionStatus === "rejected") {
      return {
        status: "rejected",
        statusText: "Rejected",
        lastSubmitted: new Date(latestSubmission.created_at).toLocaleDateString(),
        submission: latestSubmission,
        isOverdue: false
      }
    }

    // Fallback
    return {
      status: "pending",
      statusText: "Pending",
      lastSubmitted: new Date(latestSubmission.created_at).toLocaleDateString(),
      submission: latestSubmission,
      isOverdue: false
    }
  }

  // Formatear due date: usa due_date si viene completo; si no, usa month/day del año seleccionado
  const formatDueDate = (doc: DocumentType, year: number) => {
    if (doc.due_date) {
      const dt = new Date(doc.due_date)
      if (!isNaN(dt.getTime())) return dt.toLocaleDateString()
    }
    if (doc.due_date_month && doc.due_date_day) {
      const dt = new Date(year, (doc.due_date_month as number) - 1, doc.due_date_day as number)
      if (!isNaN(dt.getTime())) return dt.toLocaleDateString()
    }
    return "—"
  }

  // Normalizar lista de documentos desde documentTypes dinámicos
  const documents: UINormalizedDoc[] = useMemo(() => {
    const activeOnly = documentTypes.filter((dt) => (dt.status === 'active') || dt.is_active === true)
    const sorted = [...activeOnly].sort((a, b) => a.name.localeCompare(b.name))

    return sorted.map((docType) => {
      const docStatus = getDocumentStatus(docType.id)
      const due = formatDueDate(docType, selectedYear)

      // (Opcional) lógica para overdue: comparar due vs hoy y estado no "completed"
      const isOverdue =
        docStatus.status !== "completed" &&
        due !== "—" &&
        (() => {
          const parts = new Date(due) // cuidado: due ya está formateado; mejor volver a calcular fecha exacta:
          // Recalcular fecha exacta sin locale, por si acaso:
          const dueDateExact = docType.due_date
            ? new Date(docType.due_date)
            : (docType.due_date_month && docType.due_date_day
                ? new Date(selectedYear, (docType.due_date_month as number) - 1, docType.due_date_day as number)
                : null)
          if (!dueDateExact || isNaN(dueDateExact.getTime())) return false
          const now = new Date()
          return now.getTime() > dueDateExact.getTime()
        })()

      return {
        id: docType.id,
        title: docType.name,
        dueDate: due,
        lastSubmitted: docStatus.lastSubmitted,
        status: docStatus.status,
        statusText: docStatus.statusText,
        icon: FileText,
        description: docType.description,
        code: docType.code,
        submission: docStatus.submission,
        isOverdue
      }
    })
  }, [documentTypes, submissions, selectedYear])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "submitted":
        return "bg-blue-100 text-blue-800"
      case "under_review":
        return "bg-yellow-100 text-yellow-800"
      case "draft":
        return "bg-gray-100 text-gray-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      case "pending":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const isLoading = loadingSubmissions || loadingDocTypes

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
            <Link
              href="/dashboard"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-gray-100 text-gray-900"
            >
              <Building className="w-5 h-5" />
              <span className="font-medium">Dashboard</span>
            </Link>
            <Link
              href="/contacts"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              <Users className="w-5 h-5" />
              <span>Contacts</span>
            </Link>
            <Link href="/submissions" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100">
              <FolderOpen className="w-5 h-5" />
              <span>Submissions</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Compliance Documents</h1>
              <p className="text-gray-600 mt-1">
                Manage and submit your required compliance documentation
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Fiscal Year:</span>
                <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Link href="/upload">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Document
                </Button>
              </Link>
            </div>
          </div>

          {/* Document Types Grid */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Document Types</h2>
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <div className="text-gray-500">Loading documents for {selectedYear}...</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" style={{ gridTemplateRows: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
                {documents.map((doc) => (
                  <Card key={doc.id} className="border-gray-200 hover:shadow-md transition-shadow flex flex-col h-full min-h-[320px]">
                    <CardHeader className="pb-3 flex-shrink-0">
                      <div className="flex items-center space-x-3 mb-3">
                        <FileIcon
                          filePath={doc.submission?.file_path || undefined}
                          title="Click to view PDF"
                          hasFile={doc.submission?.has_file || false}
                        />
                        <Badge className={getStatusColor(doc.status)}>
                          {doc.statusText}{doc.isOverdue ? " • Overdue" : ""}
                        </Badge>
                      </div>
                      <CardTitle
                        className="text-xs font-medium text-gray-900 leading-tight min-h-[3rem] max-h-[3.5rem] overflow-hidden"
                        style={{
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          wordBreak: 'break-word'
                        }}
                      >
                        {doc.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3 flex-1 flex flex-col">
                      <div className="space-y-2 flex-1">
                        <div>
                          <div className="flex items-center text-xs text-gray-500 mb-1">
                            <Calendar className="w-3 h-3 mr-1" />
                            <span>Due Date</span>
                          </div>
                          <div className="text-sm font-medium text-gray-900">{doc.dueDate}</div>
                        </div>

                        <div>
                          <div className="flex items-center text-xs text-gray-500 mb-1">
                            <Calendar className="w-3 h-3 mr-1" />
                            <span>Last Submitted</span>
                          </div>
                          <div className="text-sm font-medium text-gray-900">{doc.lastSubmitted}</div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-gray-100 mt-auto">
                        <Link href={`/dashboard/${doc.id}?year=${selectedYear}`}>
                          <Button variant="outline" size="sm" className="w-full bg-transparent">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="mt-12">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/upload">
                <Card className="border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Upload className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Submit New Document</h3>
                        <p className="text-sm text-gray-600">Upload a new compliance document</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/submissions">
                <Card className="border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <FolderOpen className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">View All Submissions</h3>
                        <p className="text-sm text-gray-600">Review your submission history</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/contacts">
                <Card className="border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Users className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Manage Team</h3>
                        <p className="text-sm text-gray-600">Add or remove team members</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
