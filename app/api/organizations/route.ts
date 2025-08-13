import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    // Usar la API del backend que ya está conectada a Dataverse
    const response = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001'}/api/organizations`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`)
    }

    const organizations = await response.json()
    return NextResponse.json(organizations)
    
  } catch (error) {
    console.error('Error fetching organizations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch organizations' },
      { status: 500 }
    )
  }
} 