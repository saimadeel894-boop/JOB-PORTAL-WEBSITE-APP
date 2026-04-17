'use client'

// app/page.tsx
// Root page - redirects based on auth state

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/AuthContext'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      // Redirect to dashboard if logged in, auth page if not
      router.replace(user ? '/dashboard' : '/auth')
    }
  }, [user, loading, router])

  // Show blank while determining auth state
  return (
    <div className="page-center">
      <div className="spinner" style={{ width: 28, height: 28 }} />
    </div>
  )
}
