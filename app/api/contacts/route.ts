import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      organization_id,
      username,
      email,
      password,
      first_name,
      last_name,
      role,
      position,
      phone,
      is_active
    } = body

    // validations
    if (!organization_id || !username || !email || !password || !first_name || !last_name || !role) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Usar la API del backend que ya está conectada a Dataverse
    const response = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001'}/api/contacts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || `Backend responded with status: ${response.status}`)
    }

    const result = await response.json()
    return NextResponse.json(result, { status: response.status })

  } catch (error) {
    console.error('Error creating contact:', error)
    return NextResponse.json(
      { error: 'Failed to create contact' },
      { status: 500 }
    )
  }
} 