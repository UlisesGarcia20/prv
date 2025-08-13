import { Button } from "@/components/ui/button"
import { FileText } from "lucide-react"
import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-100">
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
              <Link href="/dashboard">
                <Button variant="ghost" className="text-blue-600 hover:text-blue-800 hover:bg-transparent">
                  Sign in
                </Button>
              </Link>
              <Link href="/getting-started">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {/* Title Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold text-gray-800 mb-8">OIS Compliance Submission Portal</h1>
            <p className="text-lg text-gray-600 max-w-4xl mx-auto leading-relaxed">
              Securely and efficiently submit your required compliance documents and all required supporting
              documentation. The guided interface enables the secure upload of all requisite file types.
            </p>
          </div>

          {/* Welcome Section */}
          <div className="flex flex-col lg:flex-row items-center justify-center gap-16 mt-20">
            {/* Character Illustration */}
            <div className="flex-shrink-0">
              <div className="relative">
                {/* Person illustration */}
                <div className="w-64 h-80 relative">
                  {/* Body */}
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2">
                    <div className="w-32 h-40 bg-yellow-400 rounded-t-full relative">
                      {/* Arms */}
                      <div className="absolute -left-8 top-8 w-16 h-6 bg-yellow-400 rounded-full transform -rotate-12"></div>
                      <div className="absolute -right-8 top-8 w-16 h-6 bg-yellow-400 rounded-full transform rotate-45">
                        {/* Waving hand */}
                        <div className="absolute -right-2 -top-1 w-8 h-8 bg-yellow-600 rounded-full"></div>
                      </div>
                    </div>
                  </div>

                  {/* Head */}
                  <div className="absolute top-8 left-1/2 transform -translate-x-1/2">
                    <div className="w-20 h-24 bg-yellow-700 rounded-full relative">
                      {/* Hair */}
                      <div className="absolute -top-2 left-2 w-16 h-12 bg-gray-900 rounded-full"></div>
                      <div className="absolute top-2 left-6 w-8 h-8 bg-gray-900 rounded-full"></div>

                      {/* Eyes */}
                      <div className="absolute top-8 left-4 w-2 h-2 bg-gray-900 rounded-full"></div>
                      <div className="absolute top-8 right-4 w-2 h-2 bg-gray-900 rounded-full"></div>

                      {/* Smile */}
                      <div className="absolute top-12 left-1/2 transform -translate-x-1/2 w-6 h-3 border-b-2 border-gray-900 rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Welcome Text and Actions */}
            <div className="text-center lg:text-left">
              <div className="mb-6">
                {/* Decorative icon */}
                <div className="w-16 h-16 mx-auto lg:mx-0 mb-6 relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 bg-orange-500 rounded-full"></div>
                  </div>
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1 h-4 bg-gray-400"></div>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-4 bg-gray-400"></div>
                  <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-4 h-1 bg-gray-400"></div>
                  <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-4 h-1 bg-gray-400"></div>
                  <div className="absolute top-2 left-2 w-3 h-3 border-l border-t border-gray-400 transform rotate-45"></div>
                  <div className="absolute top-2 right-2 w-3 h-3 border-r border-t border-gray-400 transform -rotate-45"></div>
                  <div className="absolute bottom-2 left-2 w-3 h-3 border-l border-b border-gray-400 transform -rotate-45"></div>
                  <div className="absolute bottom-2 right-2 w-3 h-3 border-r border-b border-gray-400 transform rotate-45"></div>
                </div>

                <h2 className="text-4xl font-bold text-gray-700 mb-2">Welcome to</h2>
                <h2 className="text-4xl font-bold text-blue-900 mb-4">Pravia</h2>
                <p className="text-xl text-gray-600 mb-8">{"Let's get started!"}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link href="/dashboard">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full text-lg">
                    Sign In
                  </Button>
                </Link>
                <Link href="/getting-started">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full text-lg">
                    Register
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
