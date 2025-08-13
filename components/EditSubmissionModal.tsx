'use client'

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { X, Save, Loader2 } from "lucide-react"
import Swal from 'sweetalert2'

interface EditSubmissionModalProps {
  submission: any
  isOpen: boolean
  onClose: () => void
  onSave: (updatedData: any) => Promise<void>
}

export default function EditSubmissionModal({ 
  submission, 
  isOpen, 
  onClose, 
  onSave 
}: EditSubmissionModalProps) {
  const [formData, setFormData] = useState({
    title: submission?.title || '',
    description: submission?.description || '',
    comments: submission?.comments || '',
    version: submission?.version || '1.0'
  })
  const [loading, setLoading] = useState(false)

  // Actualizar el formulario cuando cambie la submission
  useEffect(() => {
    if (submission) {
      setFormData({
        title: submission.title || '',
        description: submission.description || '',
        comments: submission.comments || '',
        version: submission.version || '1.0'
      })
    }
  }, [submission])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      await onSave(formData)
      
      // Mostrar alerta de éxito
      Swal.fire({
        icon: 'success',
        title: 'Document Updated Successfully!',
        text: 'The document has been updated correctly',
        confirmButtonColor: '#2563eb',
        confirmButtonText: 'OK'
      }).then(() => {
        onClose()
      })
    } catch (error) {
      console.error('Error updating submission:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error Updating Document',
        text: 'Could not update the document. Please try again.',
        confirmButtonColor: '#2563eb'
      })
    } finally {
      setLoading(false)
    }
  }

  const incrementVersion = (currentVersion: string) => {
    const parts = currentVersion.split('.')
    const major = parseInt(parts[0])
    const minor = parseInt(parts[1]) + 1
    return `${major}.${minor}`
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-/50 bg-opacity-10 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl mx-4">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold">Edit Document</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Document title"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Document description"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="comments">Comments</Label>
              <Textarea
                id="comments"
                value={formData.comments}
                onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                placeholder="Additional comments or notes"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="version">Version</Label>
              <Input
                id="version"
                value={formData.version}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                placeholder="1.0"
                required
              />
              <p className="text-xs text-gray-500">
                Suggested: {incrementVersion(submission?.version || '1.0')}
              </p>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
                             <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
                 {loading ? (
                   <>
                     <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                     Saving...
                   </>
                 ) : (
                   <>
                     <Save className="mr-2 h-4 w-4" />
                     Save Changes
                   </>
                 )}
               </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
