'use client'

import { FileText } from "lucide-react"

interface FileIconProps {
  filePath?: string
  title?: string
  hasFile?: boolean
}

export default function FileIcon({ filePath, title = "Click to view PDF", hasFile = false }: FileIconProps) {
  const handleClick = () => {
    if (filePath && hasFile) {
      // Open file in new tab
      window.open(filePath, '_blank')
    }
  }

  return (
    <div 
      className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
        hasFile 
          ? 'bg-blue-100 cursor-pointer hover:bg-blue-200' 
          : 'bg-gray-100 cursor-not-allowed'
      }`}
      onClick={handleClick}
      title={hasFile ? title : "No PDF available"}
    >
      <FileText className={`w-5 h-5 ${hasFile ? 'text-blue-600' : 'text-gray-400'}`} />
    </div>
  )
} 