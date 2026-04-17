'use client'

// app/dashboard/page.tsx
// Main dashboard - shows user status and navigation to application flow

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'
import { useAuth } from '@/lib/AuthContext'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface UserProfile {
  name?: string
  applicationComplete?: boolean
  paid?: boolean
  cvUploaded?: boolean
  submittedAt?: string
}

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) router.replace('/auth')
  }, [user, loading, router])

  // Fetch user profile from Firestore
  useEffect(() => {
    if (!user) return
    const fetchProfile = async () => {
      try {
        const docRef = doc(db, 'users', user.uid)
        const snap = await getDoc(docRef)
        if (snap.exists()) setProfile(snap.data() as UserProfile)
      } catch {
        // No profile yet - that's fine for new users
      } finally {
        setProfileLoading(false)
      }
    }
    fetchProfile()
  }, [user])

  const handleLogout = async () => {
    await signOut(auth)
    toast.success('Signed out.')
    router.push('/auth')
  }

  if (loading || !user) return null

  // Determine application status
  const hasApplied = profile?.applicationComplete
  const hasPaid = profile?.paid

  return (
    <div style={{ minHeight: '100vh', padding: '0 20px' }}>
      {/* Nav */}
      <nav style={{
        maxWidth: 720,
        margin: '0 auto',
        padding: '20px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 28,
            height: 28,
            background: 'var(--accent)',
            borderRadius: 7,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 14,
          }}>⚡</div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>HirePath</span>
        </div>
        <button
          onClick={handleLogout}
          style={{
            background: 'none',
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: '7px 14px',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontSize: 13,
            fontFamily: 'inherit',
          }}>
          Sign out
        </button>
      </nav>

      {/* Main content */}
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '40px 0' }}>
        <div className="fade-up">
          {/* Greeting */}
          <div style={{ marginBottom: 36 }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 4 }}>Welcome back</p>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 28,
              fontWeight: 700,
              color: 'var(--text-primary)',
            }}>
              {profile?.name || user.displayName || user.email?.split('@')[0]}
            </h1>
          </div>

          {/* Status card */}
          {!profileLoading && (
            <div className="card" style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 600 }}>Application Status</h2>
                {hasPaid && hasApplied
                  ? <span className="badge badge-success">✓ Complete</span>
                  : <span className="badge badge-accent">In Progress</span>
                }
              </div>

              {/* Step indicators */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <StatusRow label="Profile & CV" done={!!profile?.cvUploaded} />
                <StatusRow label="Fee Payment" done={!!hasPaid} />
                <StatusRow label="Application Submitted" done={!!(hasApplied && hasPaid)} />
              </div>
            </div>
          )}

          {/* Action cards */}
          <div style={{ display: 'grid', gap: 16 }}>
            {!hasApplied ? (
              <Link href="/apply" style={{ textDecoration: 'none' }}>
                <div className="card" style={{
                  cursor: 'pointer',
                  transition: 'border-color 0.15s, transform 0.15s',
                  borderColor: 'var(--accent)',
                }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
                    ;(e.currentTarget as HTMLElement).style.boxShadow = '0 8px 30px rgba(99,102,241,0.15)'
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                    ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
                  }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 24, marginBottom: 8 }}>📋</div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 4 }}>
                        {profile?.cvUploaded ? 'Continue Application' : 'Start Application'}
                      </h3>
                      <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                        Fill in your profile and upload your CV
                      </p>
                    </div>
                    <span style={{ color: 'var(--accent-light)', fontSize: 20 }}>→</span>
                  </div>
                </div>
              </Link>
            ) : !hasPaid ? (
              <Link href="/payment" style={{ textDecoration: 'none' }}>
                <div className="card" style={{ cursor: 'pointer', borderColor: 'var(--warning)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 24, marginBottom: 8 }}>💳</div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 4 }}>
                        Complete Payment
                      </h3>
                      <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                        One-time fee to activate your profile
                      </p>
                    </div>
                    <span style={{ color: 'var(--warning)', fontSize: 20 }}>→</span>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="card" style={{ borderColor: 'var(--success)' }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>🎉</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 4 }}>
                  Application Complete
                </h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  Your profile is live. Employers can now review your application.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

// Small helper component for status rows
function StatusRow({ label, done }: { label: string; done: boolean }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 14px',
      borderRadius: 8,
      background: done ? 'var(--success-dim)' : 'var(--bg)',
      border: '1px solid',
      borderColor: done ? 'rgba(52,211,153,0.2)' : 'var(--border)',
    }}>
      <span style={{ fontSize: 14 }}>{done ? '✓' : '○'}</span>
      <span style={{ fontSize: 14, color: done ? 'var(--success)' : 'var(--text-secondary)' }}>{label}</span>
    </div>
  )
}
