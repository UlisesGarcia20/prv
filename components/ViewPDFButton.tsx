'use client'

import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"

interface ViewPDFButtonProps {
  filePath?: string
  title?: string
}

export default function ViewPDFButton({ filePath, title = "View PDF" }: ViewPDFButtonProps) {
  const handleViewPDF = () => {
    if (filePath) {
      // Open PDF in new tab
      window.open(filePath, '_blank')
    } else {
      alert('No PDF file available for this submission')
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-8 w-8 p-0"
      onClick={handleViewPDF}
      title={filePath ? title : "No PDF available"}
      disabled={!filePath}
    >
      <Eye className="w-4 h-4" />
    </Button>
  )
} 