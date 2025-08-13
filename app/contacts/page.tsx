"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { FileText, Users, Building, FolderOpen, Search, Plus, Mail, Phone, User, Building2 } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { apiClient, mapContactStatus, DEFAULT_ORGANIZATION_ID } from "@/lib/api"

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  job_title: string;
  status: string;
  status_code: number;
  city: string;
  state: string;
  country: string;
}

interface Organization {
  id: string;
  name: string;
  code: string;
  status: string;
  status_code: number;
  city: string;
  state: string;
  country: string;
  phone: string;
  email: string;
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch contacts and organizations from the backend
        const contactsData = await apiClient.getContacts()
        const organizationsData = await apiClient.organizations.getAll()

        setContacts(contactsData as Contact[])
        setOrganizations(organizationsData as Organization[])
      } catch (error) {
        console.error("Error fetching contacts data:", error)

        // Fallback data in case of error
        const fallbackContacts: Contact[] = [
          {
            id: "1",
            first_name: "Marc",
            last_name: "Norris",
            email: "marc.norris22@yopmail.com",
            phone: "",
            job_title: "Compliance Officer",
            status: "active",
            status_code: 1,
            city: "",
            state: "",
            country: ""
          },
          {
            id: "2",
            first_name: "Alexandra",
            last_name: "Morrison",
            email: "alexandra.morrison@dot.ca.gov",
            phone: "(916) 654-0001",
            job_title: "Submitter",
            status: "active",
            status_code: 1,
            city: "",
            state: "",
            country: ""
          },
          {
            id: "3",
            first_name: "Calvin",
            last_name: "Hobbs",
            email: "chobbs@dot.ca.gov",
            phone: "(916) 739-1293",
            job_title: "Deputy Director",
            status: "active",
            status_code: 1,
            city: "",
            state: "",
            country: ""
          }
        ]

        const fallbackOrganizations: Organization[] = [
          {
            id: DEFAULT_ORGANIZATION_ID,
            name: "California Department of Transportation",
            code: "CALTRANS",
            status: "active",
            status_code: 1,
            phone: "(916) 654-2852",
            email: "info@dot.ca.gov",
            city: "",
            state: "",
            country: ""
          }
        ]

        setContacts(fallbackContacts)
        setOrganizations(fallbackOrganizations)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Calculate statistics
  const totalContacts = contacts.length
  const activeContacts = contacts.filter(c => c.status === "active").length
  const organizationsCount = organizations.length
  const contactsWithPhone = contacts.filter(c => c.phone).length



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
                <div className="text-xs text-gray-500">Contact Management</div>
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
                  {organizations.length > 0 ? organizations[0].code : "DOT / CALTRANS"}
                </div>
                <div className="text-xs text-gray-500">Department</div>
              </div>
            </div>
          </div>

          <nav className="p-4 space-y-2">
            <Link
              href="/dashboard"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              <Building className="w-5 h-5" />
              <span>Dashboard</span>
            </Link>
            <Link
              href="/contacts"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-gray-100 text-gray-900"
            >
              <Users className="w-5 h-5" />
              <span className="font-medium">Contacts</span>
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
              <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
              <p className="text-gray-600 mt-1">
                Manage your organization contacts and team members
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input placeholder="Search contacts..." className="pl-10 w-64" />
              </div>
              <Link href="/contacts/add" className="cursor-pointer">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Contact
                </Button>
              </Link>
            </div>
          </div>

          {/* Contacts Table */}
          <Card className="border-gray-200">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Full Name</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Organization Name</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Job Title</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Email</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Cell Phone</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Role</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="py-12 px-6">
                          <div className="flex items-center justify-center">
                            <div className="text-center">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                              <p className="mt-2 text-sm text-gray-600">Loading contacts...</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : contacts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 px-6">
                          <div className="text-center">
                            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No contacts found</h3>
                            <p className="text-gray-600">Get started by adding your first contact.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      contacts.map((contact, index) => (
                        <tr key={contact.id || index} className="hover:bg-gray-50 transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <User className="w-4 h-4 text-blue-600" />
                              </div>
                              <span className="text-sm font-medium text-gray-900">
                                {`${contact.first_name || ''} ${contact.last_name || ''}`.trim() || 'No Name'}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="text-sm text-gray-900">
                              {organizations.length > 0 ? organizations[0].name : "California Department of Transportation"}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="text-sm text-gray-900">
                              {contact.job_title || <span className="text-gray-400">—</span>}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-2">
                              <Mail className="w-4 h-4 text-gray-400" />
                              <a href={`mailto:${contact.email}`} className="text-sm text-blue-600 hover:text-blue-800">
                                {contact.email}
                              </a>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-2">
                              {contact.phone ? (
                                <>
                                  <Phone className="w-4 h-4 text-gray-400" />
                                  <a
                                    href={`tel:${contact.phone}`}
                                    className="text-sm text-blue-600 hover:text-blue-800"
                                  >
                                    {contact.phone}
                                  </a>
                                </>
                              ) : (
                                <span className="text-sm text-gray-400">—</span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="text-sm text-gray-900 capitalize">
                              {contact.job_title ? contact.job_title.replace('_', ' ').toLowerCase() : 'user'}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <Badge className={contact.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                              {contact.status === "active" ? "Active" : "Inactive"}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Contact Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
            <Card className="border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Contacts</p>
                    <p className="text-2xl font-bold text-gray-900">{totalContacts}</p>
                  </div>
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Active Contacts</p>
                    <p className="text-2xl font-bold text-green-600">{activeContacts}</p>
                  </div>
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <User className="w-5 h-5 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Organizations</p>
                    <p className="text-2xl font-bold text-orange-600">{organizationsCount}</p>
                  </div>
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">With Phone</p>
                    <p className="text-2xl font-bold text-purple-600">{contactsWithPhone}</p>
                  </div>
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Phone className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
