import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

// Dataverse API endpoint
const DATAVERSE_API_URL = 'http://localhost:3001/api/submissions'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    
    // extract form data
    const documentTypeId = formData.get('documentType') as string
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const version = formData.get('version') as string
    const fiscalYearStr = formData.get('fiscalYear') as string
    const fiscalYear = fiscalYearStr ? parseInt(fiscalYearStr) : null
    const comments = formData.get('comments') as string
    const file = formData.get('file') as File

    console.log('Form data received:', {
      documentTypeId,
      title,
      description,
      version,
      fiscalYear,
      comments,
      fileName: file?.name,
      fileSize: file?.size
    })

    // basic validations
    if (!documentTypeId || !title || !file) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // validate file type
    if (!file.type.includes('pdf')) {
      return NextResponse.json(
        { error: 'Only PDF files are allowed' },
        { status: 400 }
      )
    }

    // validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size exceeds 10MB limit' },
        { status: 400 }
      )
    }

    // create uploads directory if it doesn't exist
    const uploadDir = join(process.cwd(), 'public', 'uploads')
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    // generate unique file name
    const timestamp = Date.now()
    const fileName = `${timestamp}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const filePath = join(uploadDir, fileName)
    const relativePath = `/uploads/${fileName}`

    // Save file locally (temporary storage)
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    // Create submission in Dataverse
    const submissionData = {
      title: title,
      description: description || null,
      document_type_id: documentTypeId,
      organization_id: '81ccf32b-615f-f011-bec3-0022480b413d', // Default organization ID
      status_code: 448150000, // Draft status
      fiscal_year: fiscalYear || new Date().getFullYear(),
      file_path: relativePath, // Local file path for reference
      file_size: file.size,
      file_type: file.type,
      version: version || '1.0',
      comments: comments || null
    }

    console.log('Creating submission in Dataverse:', submissionData)

    // Send to Dataverse via backend API
    const response = await fetch(DATAVERSE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(submissionData)
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error('Dataverse API error:', errorData)
      throw new Error(errorData.error || 'Failed to create submission in Dataverse')
    }

    const result = await response.json()
    console.log('Submission created in Dataverse:', result)

    return NextResponse.json({
      success: true,
      submissionId: result.id,
      message: 'Document uploaded successfully to Dataverse',
      filePath: relativePath
    })

  } catch (error) {
    console.error('Error uploading document:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
} 