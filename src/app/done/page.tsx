'use client'

// app/done/page.tsx
// Confirmation page shown after successful application + payment

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/AuthContext'
import Link from 'next/link'

export default function DonePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!loading && !user) router.replace('/auth')
  }, [user, loading, router])

  // Simple confetti animation using canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const colors = ['#6366f1', '#818cf8', '#34d399', '#fbbf24', '#f472b6']
    const pieces: {
      x: number; y: number; vx: number; vy: number;
      color: string; size: number; angle: number; va: number
    }[] = []

    // Create 80 confetti pieces
    for (let i = 0; i < 80; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: -20,
        vx: (Math.random() - 0.5) * 3,
        vy: Math.random() * 3 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        angle: Math.random() * Math.PI * 2,
        va: (Math.random() - 0.5) * 0.1,
      })
    }

    let animId: number
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      pieces.forEach((p) => {
        p.x += p.vx
        p.y += p.vy
        p.angle += p.va
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.angle)
        ctx.fillStyle = p.color
        ctx.globalAlpha = 0.8
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size)
        ctx.restore()
      })
      // Stop animation once all pieces are off screen
      if (pieces.some(p => p.y < canvas.height)) {
        animId = requestAnimationFrame(animate)
      }
    }
    animId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animId)
  }, [])

  if (loading || !user) return null

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Confetti canvas - sits behind content */}
      <canvas
        ref={canvasRef}
        style={{ position: 'fixed', top: 0, left: 0, pointerEvents: 'none', zIndex: 0 }}
      />

      <div className="page-center" style={{ position: 'relative', zIndex: 1 }}>
        <div className="container fade-up" style={{ textAlign: 'center' }}>
          {/* Step dots */}
          <div className="steps" style={{ justifyContent: 'center', marginBottom: 32 }}>
            <div className="step-dot done" />
            <div className="step-dot done" />
            <div className="step-dot done" />
          </div>

          {/* Success icon */}
          <div style={{
            width: 72,
            height: 72,
            background: 'var(--success-dim)',
            border: '2px solid var(--success)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 32,
            margin: '0 auto 24px',
          }}>
            ✓
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 32,
            fontWeight: 800,
            marginBottom: 12,
            background: 'linear-gradient(135deg, var(--text-primary), var(--accent-light))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            You're All Set
          </h1>

          <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 8, maxWidth: 360, margin: '0 auto 8px' }}>
            Your profile is now live. Employers can review your application.
          </p>

          <p style={{ color: 'var(--text-dim)', fontSize: 13, marginBottom: 40 }}>
            We'll notify you at <strong style={{ color: 'var(--text-secondary)' }}>{user.email}</strong> when there's activity.
          </p>

          {/* What happens next */}
          <div className="card" style={{ textAlign: 'left', marginBottom: 28 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15, marginBottom: 16 }}>
              What happens next
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { icon: '👀', text: 'Employers browse profiles and filter by skills' },
                { icon: '📬', text: 'You get an email when someone reviews your application' },
                { icon: '🤝', text: 'If selected, an employer reaches out directly' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                  <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <Link href="/dashboard">
            <button className="btn btn-primary">
              Back to Dashboard
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}
