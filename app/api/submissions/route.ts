import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const organizationId = searchParams.get('organizationId')
    const year = searchParams.get('year')

    if (!organizationId) {
      return NextResponse.json(
        { error: 'Organization ID is required' },
        { status: 400 }
      )
    }

    // Construir la URL de la API del backend
    let backendUrl = `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/submissions?organizationId=${organizationId}`
    
    if (year) {
      backendUrl += `&year=${year}`
    }

    // Usar la API del backend que ya está conectada a Dataverse
    const response = await fetch(backendUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`)
    }

    const submissions = await response.json()
    return NextResponse.json(submissions)
    
  } catch (error) {
    console.error('Error fetching submissions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch submissions' },
      { status: 500 }
    )
  }
}
