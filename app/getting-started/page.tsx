import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  FileText,
  Users,
  Building,
  CheckCircle,
  ArrowRight,
  Shield,
  Clock,
  HelpCircle,
  BookOpen,
  User,
  FileCheck,
} from "lucide-react"
import Link from "next/link"

export default function GettingStartedPage() {
  const steps = [
    {
      number: "01",
      title: "Create an Account or Sign-In",
      description:
        "If you have not created an account previously, please follow the steps to Register. If you have already created an account, please Sign-In to continue.",
      icon: User,
      action: "Get Started",
      actionLink: "/dashboard",
      completed: false,
    },
    {
      number: "02",
      title: "Upload and Submit a Designation Letter",
      description:
        "Start by uploading a Designation Letter (SIMM 5330-A). If you have used the portal previously and have no changes, you may submit a Designation from the previous year or submit an updated version.",
      icon: FileText,
      action: "Upload Document",
      actionLink: "/dashboard",
      completed: false,
      badge: "SIMM 5330-A",
    },
    {
      number: "03",
      title: "Upload and Submit a Certification Letter",
      description: "Upload and submit a Certification Letter (SIMM 5325-B) to complete your certification process.",
      icon: FileCheck,
      action: "Upload Document",
      actionLink: "/dashboard",
      completed: false,
      badge: "SIMM 5325-B",
    },
    {
      number: "04",
      title: "Upload and Submit a Compliance Plan",
      description:
        "Choose from current options including Technology Recovery Plan (TRP) and System Security Plan (SSP) to complete your compliance requirements.",
      icon: Shield,
      action: "Choose Plan Type",
      actionLink: "/dashboard",
      completed: false,
      badge: "TRP or SSP",
    },
  ]

  const quickLinks = [
    {
      title: "Acceptance of Terms",
      description: "Review and accept the terms of service",
      icon: BookOpen,
    },
    {
      title: "Privacy Policy",
      description: "Understand how we protect your data",
      icon: Shield,
    },
    {
      title: "User Conduct",
      description: "Guidelines for proper platform usage",
      icon: Users,
    },
    {
      title: "Intellectual Property",
      description: "Information about content ownership",
      icon: FileText,
    },
  ]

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
                  Pravia CRM <span className="text-orange-500">with AI</span>
                </div>
                <div className="text-xs text-gray-500">OIS Compliance</div>
              </div>
            </div>

            <nav className="hidden md:flex space-x-8">
              <Link href="/dashboard" className="text-gray-700 hover:text-gray-900 text-sm font-medium">
                Compliance Documents
              </Link>
              <Link href="#" className="text-gray-700 hover:text-gray-900 text-sm font-medium">
                Overview
              </Link>
              <Link href="#" className="text-gray-700 hover:text-gray-900 text-sm font-medium">
                Support
              </Link>
              <Link href="#" className="text-gray-700 hover:text-gray-900 text-sm font-medium">
                FAQs
              </Link>
              <Link href="#" className="text-gray-700 hover:text-gray-900 text-sm font-medium">
                Help
              </Link>
            </nav>

            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">Marc Norris</span>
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
          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Quick Links</h3>
            <nav className="space-y-2">
              {quickLinks.map((link, index) => (
                <Link
                  key={index}
                  href="#"
                  className="flex items-start space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 group"
                >
                  <link.icon className="w-4 h-4 mt-0.5 text-gray-400 group-hover:text-gray-600" />
                  <div>
                    <div className="text-sm font-medium">{link.title}</div>
                    <div className="text-xs text-gray-500">{link.description}</div>
                  </div>
                </Link>
              ))}
            </nav>
          </div>

          <div className="p-4 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Additional Resources</h3>
            <nav className="space-y-2">
              <Link
                href="#"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
              >
                <HelpCircle className="w-4 h-4" />
                <span className="text-sm">Limitation of Liability</span>
              </Link>
              <Link
                href="#"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
              >
                <FileText className="w-4 h-4" />
                <span className="text-sm">User-Generated Content</span>
              </Link>
              <Link
                href="#"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
              >
                <Building className="w-4 h-4" />
                <span className="text-sm">Governing Law</span>
              </Link>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <div className="max-w-4xl mx-auto">
            {/* Header Section */}
            <div className="mb-8">
              <Badge className="bg-blue-100 text-blue-800 mb-4">Step-by-Step Guide</Badge>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">Getting Started Guide</h1>
              <p className="text-lg text-gray-600">
                Follow these simple steps to set up your account and submit your first compliance documents. Our guided
                process ensures you complete all requirements efficiently and securely.
              </p>
            </div>

            {/* Progress Overview */}
            <Card className="border-gray-200 mb-8">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span>Your Progress</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: "0%" }}></div>
                  </div>
                  <span className="text-sm font-medium text-gray-600">0 of 4 steps completed</span>
                </div>
              </CardContent>
            </Card>

            {/* Steps */}
            <div className="space-y-6">
              {steps.map((step, index) => (
                <Card key={index} className="border-gray-200 hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-bold text-blue-600">{step.number}</span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{step.title}</h3>
                          {step.badge && <Badge className="bg-orange-100 text-orange-800 text-xs">{step.badge}</Badge>}
                        </div>
                        <p className="text-gray-600 mb-4">{step.description}</p>
                        <div className="flex items-center justify-between">
                          <Link href={step.actionLink}>
                            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                              <step.icon className="w-4 h-4 mr-2" />
                              {step.action}
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                          </Link>
                          {step.completed && (
                            <div className="flex items-center text-green-600">
                              <CheckCircle className="w-5 h-5 mr-2" />
                              <span className="text-sm font-medium">Completed</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Help Section */}
            <Card className="border-gray-200 mt-8">
              <CardContent className="p-6">
                <div className="text-center">
                  <HelpCircle className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Need Help Getting Started?</h3>
                  <p className="text-gray-600 mb-6">
                    Our support team is here to help you navigate the compliance process. Access our comprehensive FAQ
                    section or contact support directly.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button variant="outline" className="bg-transparent">
                      <HelpCircle className="w-4 h-4 mr-2" />
                      View FAQs
                    </Button>
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                      <Users className="w-4 h-4 mr-2" />
                      Contact Support
                    </Button>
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
