'use client'

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

interface DownloadPDFButtonProps {
  filePath?: string
  fileName?: string
  title?: string
}

export default function DownloadPDFButton({ filePath, fileName, title = "Download PDF" }: DownloadPDFButtonProps) {
  const handleDownload = async () => {
    if (!filePath) {
      alert('No PDF file available for download')
      return
    }

    try {
      // Create a temporary link element
      const link = document.createElement('a')
      link.href = filePath
      
      // Set the download filename
      const downloadFileName = fileName || filePath.split('/').pop() || 'document.pdf'
      link.download = downloadFileName
      
      // Append to body, click, and remove
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error('Error downloading file:', error)
      alert('Error downloading file. Please try again.')
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-8 w-8 p-0"
      onClick={handleDownload}
      title={filePath ? title : "No PDF available"}
      disabled={!filePath}
    >
      <Download className="w-4 h-4" />
    </Button>
  )
} 