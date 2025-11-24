import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('token')?.value

    if (!token) {
      return NextResponse.json({ error: 'No token found' }, { status: 401 })
    }

    // Return token for socket authentication
    // This is safe because it's only accessible from the same origin
    return NextResponse.json({ token })
  } catch (error) {
    console.error('Error getting token:', error)
    return NextResponse.json({ error: 'Failed to get token' }, { status: 500 })
  }
}

