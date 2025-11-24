'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import api from '@/lib/api'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

async function getAuthHeaders() {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value

  if (!token) {
    redirect('/login')
  }

  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

export async function createTask(formData: FormData) {
  const title = formData.get('title') as string
  const description = formData.get('description') as string | null

  if (!title) {
    return { error: 'Title is required' }
  }

  try {
    const headers = await getAuthHeaders()
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title, description }),
    })

    if (!response.ok) {
      const error = await response.json()
      return { error: error.message || 'Failed to create task' }
    }

    const task = await response.json()
    revalidatePath('/tasks')
    return { success: true, task }
  } catch (error) {
    console.error('Error creating task:', error)
    return { error: 'Failed to create task' }
  }
}

export async function updateTask(id: string, formData: FormData) {
  const title = formData.get('title') as string | null
  const description = formData.get('description') as string | null
  const completed = formData.get('completed') === 'true'
  const status = formData.get('status') as string | null
  const version = formData.get('version') ? parseInt(formData.get('version') as string) : undefined

  const updates: any = {}
  if (title !== null) updates.title = title
  if (description !== null) updates.description = description
  if (formData.has('completed')) updates.completed = completed
  if (status) updates.status = status
  if (version !== undefined) updates.version = version

  try {
    const headers = await getAuthHeaders()
    const response = await fetch(`${API_URL}/tasks/${id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(updates),
    })

    if (!response.ok) {
      const error = await response.json()
      return { error: error.message || 'Failed to update task' }
    }

    const task = await response.json()
    revalidatePath('/tasks')
    revalidatePath(`/tasks/${id}`)
    return { success: true, task }
  } catch (error) {
    console.error('Error updating task:', error)
    return { error: 'Failed to update task' }
  }
}

export async function deleteTask(id: string) {
  try {
    const headers = await getAuthHeaders()
    const response = await fetch(`${API_URL}/tasks/${id}`, {
      method: 'DELETE',
      headers,
    })

    if (!response.ok) {
      const error = await response.json()
      return { error: error.message || 'Failed to delete task' }
    }

    revalidatePath('/tasks')
    return { success: true }
  } catch (error) {
    console.error('Error deleting task:', error)
    return { error: 'Failed to delete task' }
  }
}

export async function getTasks() {
  try {
    const headers = await getAuthHeaders()
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'GET',
      headers,
      cache: 'no-store', // Always fetch fresh data
    })

    if (!response.ok) {
      throw new Error('Failed to fetch tasks')
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching tasks:', error)
    return []
  }
}

export async function getTask(id: string) {
  try {
    const headers = await getAuthHeaders()
    const response = await fetch(`${API_URL}/tasks/${id}`, {
      method: 'GET',
      headers,
      cache: 'no-store',
    })

    if (!response.ok) {
      throw new Error('Failed to fetch task')
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching task:', error)
    return null
  }
}

