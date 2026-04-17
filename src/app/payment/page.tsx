'use client'

// app/payment/page.tsx
// Fee submission page - dummy payment that marks user as paid in Firestore
// Replace the handlePay function with a real Stripe/payment integration later

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuth } from '@/lib/AuthContext'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import Link from 'next/link'

type CardData = {
  cardName: string
  cardNumber: string
  expiry: string
  cvv: string
}

export default function PaymentPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [processing, setProcessing] = useState(false)
  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<CardData>()

  useEffect(() => {
    if (!loading && !user) router.replace('/auth')
  }, [user, loading, router])

  // Auto-format card number with spaces: 1234 5678 9012 3456
  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16)
    return digits.replace(/(.{4})/g, '$1 ').trim()
  }

  // Auto-format expiry: MM/YY
  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4)
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`
    return digits
  }

  const handlePay = async (data: CardData) => {
    if (!user) return
    setProcessing(true)

    try {
      // Simulate payment processing delay (2 seconds)
      // In production: call Stripe here, verify payment, then update Firestore
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Mark user as paid in Firestore
      await updateDoc(doc(db, 'users', user.uid), {
        paid: true,
        paidAt: serverTimestamp(),
        // NOTE: Never store real card details. This is dummy data only.
        // With Stripe, you'd store a paymentIntentId here instead.
      })

      toast.success('Payment confirmed.')
      router.push('/done')
    } catch (err) {
      console.error(err)
      toast.error('Payment failed. Try again.')
    } finally {
      setProcessing(false)
    }
  }

  if (loading || !user) return null

  return (
    <div style={{ minHeight: '100vh', padding: '0 20px' }}>
      <nav style={{ maxWidth: 480, margin: '0 auto', padding: '20px 0' }}>
        <Link href="/dashboard" style={{ color: 'var(--text-secondary)', fontSize: 14, textDecoration: 'none' }}>
          ← Dashboard
        </Link>
      </nav>

      <main style={{ maxWidth: 480, margin: '0 auto', paddingBottom: 60 }}>
        <div className="fade-up">
          {/* Header */}
          <div style={{ marginBottom: 32 }}>
            <div className="steps">
              <div className="step-dot done" />
              <div className="step-dot active" />
              <div className="step-dot" />
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, marginBottom: 6 }}>
              Activation Fee
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              One-time payment to make your profile visible to employers.
            </p>
          </div>

          {/* Price summary */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Profile Activation</span>
              <span style={{ fontWeight: 500 }}>$19.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>Total</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, color: 'var(--accent-light)' }}>$19.00</span>
            </div>
          </div>

          {/* Demo notice */}
          <div style={{
            background: 'rgba(251,191,36,0.08)',
            border: '1px solid rgba(251,191,36,0.2)',
            borderRadius: 10,
            padding: '12px 16px',
            marginBottom: 20,
            fontSize: 13,
            color: 'var(--warning)',
            display: 'flex',
            gap: 8,
          }}>
            <span>⚠️</span>
            <span>Demo mode. No real charge. Use any test card details.</span>
          </div>

          {/* Payment form */}
          <div className="card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 16, marginBottom: 20 }}>
              Card Details
            </h2>

            <form onSubmit={handleSubmit(handlePay)}>
              <div className="field">
                <label>Name on Card</label>
                <input
                  placeholder="John Smith"
                  {...register('cardName', { required: 'Required' })}
                />
                {errors.cardName && <span className="error-msg">{errors.cardName.message}</span>}
              </div>

              <div className="field">
                <label>Card Number</label>
                <input
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  {...register('cardNumber', {
                    required: 'Required',
                    onChange: (e) => {
                      e.target.value = formatCardNumber(e.target.value)
                    },
                    validate: (v) => v.replace(/\s/g, '').length === 16 || '16 digits required',
                  })}
                />
                {errors.cardNumber && <span className="error-msg">{errors.cardNumber.message}</span>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Expiry</label>
                  <input
                    placeholder="MM/YY"
                    maxLength={5}
                    {...register('expiry', {
                      required: 'Required',
                      onChange: (e) => {
                        e.target.value = formatExpiry(e.target.value)
                      },
                      pattern: { value: /^\d{2}\/\d{2}$/, message: 'MM/YY format' },
                    })}
                  />
                  {errors.expiry && <span className="error-msg">{errors.expiry.message}</span>}
                </div>

                <div className="field" style={{ marginBottom: 0 }}>
                  <label>CVV</label>
                  <input
                    placeholder="123"
                    maxLength={4}
                    type="password"
                    {...register('cvv', {
                      required: 'Required',
                      pattern: { value: /^\d{3,4}$/, message: '3 or 4 digits' },
                    })}
                  />
                  {errors.cvv && <span className="error-msg">{errors.cvv.message}</span>}
                </div>
              </div>

              <button
                className="btn btn-primary"
                type="submit"
                disabled={processing}
                style={{ marginTop: 24 }}>
                {processing ? (
                  <><span className="spinner" /> Processing...</>
                ) : (
                  '🔒 Pay $19.00'
                )}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: 'var(--text-dim)' }}>
              Secured with 256-bit encryption
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
