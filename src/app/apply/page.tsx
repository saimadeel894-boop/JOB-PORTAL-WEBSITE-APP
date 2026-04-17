'use client'

// app/apply/page.tsx
// Job seeker application form - collects profile data and CV upload

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage'
import { db, storage } from '@/lib/firebase'
import { useAuth } from '@/lib/AuthContext'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import Link from 'next/link'

type FormData = {
  name: string
  email: string
  phone: string
  skills: string
  experience: string
  location: string
  bio: string
}

export default function ApplyPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>()

  useEffect(() => {
    if (!loading && !user) router.replace('/auth')
    // Pre-fill email from auth
    if (user?.email) setValue('email', user.email)
    if (user?.displayName) setValue('name', user.displayName)
  }, [user, loading, router, setValue])

  // Handle file selection via input or drag-drop
  const handleFile = (file: File) => {
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(file.type)) {
      toast.error('Only PDF or Word files allowed.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be under 5MB.')
      return
    }
    setCvFile(file)
  }

  const onSubmit = async (data: FormData) => {
    if (!user) return
    if (!cvFile) {
      toast.error('Please upload your CV.')
      return
    }

    setUploading(true)

    try {
      // 1. Upload CV to Firebase Storage
      // Path: cvs/{userId}/{filename} - keeps files organized by user
      const cvRef = ref(storage, `cvs/${user.uid}/${Date.now()}_${cvFile.name}`)
      const uploadTask = uploadBytesResumable(cvRef, cvFile)

      await new Promise<string>((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            // Track upload progress for the progress bar
            const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
            setUploadProgress(pct)
          },
          reject, // on error
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref)
            resolve(downloadURL)

            // 2. Save profile data + CV URL to Firestore
            await setDoc(doc(db, 'users', user.uid), {
              ...data,
              skills: data.skills.split(',').map(s => s.trim()).filter(Boolean),
              cvUrl: downloadURL,
              cvFileName: cvFile.name,
              cvUploaded: true,
              applicationComplete: true,
              email: user.email,
              uid: user.uid,
              updatedAt: serverTimestamp(),
            }, { merge: true }) // merge so we don't wipe existing fields like 'paid'

            toast.success('Profile saved.')
            router.push('/payment')
          }
        )
      })
    } catch (err) {
      console.error(err)
      toast.error('Upload failed. Check your connection and try again.')
    } finally {
      setUploading(false)
    }
  }

  if (loading || !user) return null

  return (
    <div style={{ minHeight: '100vh', padding: '0 20px' }}>
      {/* Simple back nav */}
      <nav style={{ maxWidth: 640, margin: '0 auto', padding: '20px 0' }}>
        <Link href="/dashboard" style={{ color: 'var(--text-secondary)', fontSize: 14, textDecoration: 'none' }}>
          ← Dashboard
        </Link>
      </nav>

      <main style={{ maxWidth: 640, margin: '0 auto', paddingBottom: 60 }}>
        <div className="fade-up">
          {/* Header */}
          <div style={{ marginBottom: 32 }}>
            {/* Step dots */}
            <div className="steps">
              <div className="step-dot active" />
              <div className="step-dot" />
              <div className="step-dot" />
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, marginBottom: 6 }}>
              Your Profile
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              This is what employers will see when reviewing your application.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="card" style={{ marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 16, marginBottom: 20 }}>
                Personal Info
              </h2>

              {/* Two-column grid for name + phone */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Full Name</label>
                  <input
                    placeholder="John Smith"
                    {...register('name', { required: 'Required' })}
                  />
                  {errors.name && <span className="error-msg">{errors.name.message}</span>}
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label>Phone</label>
                  <input
                    placeholder="+1 234 567 8900"
                    {...register('phone', { required: 'Required' })}
                  />
                  {errors.phone && <span className="error-msg">{errors.phone.message}</span>}
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <div className="field">
                  <label>Email</label>
                  <input
                    type="email"
                    {...register('email', { required: 'Required' })}
                  />
                  {errors.email && <span className="error-msg">{errors.email.message}</span>}
                </div>

                <div className="field">
                  <label>Location</label>
                  <input
                    placeholder="City, Country"
                    {...register('location')}
                  />
                </div>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 16, marginBottom: 20 }}>
                Professional Details
              </h2>

              <div className="field">
                <label>Skills (comma separated)</label>
                <input
                  placeholder="React, Node.js, TypeScript, Python"
                  {...register('skills', { required: 'Add at least one skill' })}
                />
                {errors.skills && <span className="error-msg">{errors.skills.message}</span>}
              </div>

              <div className="field">
                <label>Years of Experience</label>
                <select {...register('experience', { required: 'Required' })}>
                  <option value="">Select...</option>
                  <option value="0-1">Less than 1 year</option>
                  <option value="1-2">1 to 2 years</option>
                  <option value="2-5">2 to 5 years</option>
                  <option value="5-10">5 to 10 years</option>
                  <option value="10+">10+ years</option>
                </select>
                {errors.experience && <span className="error-msg">{errors.experience.message}</span>}
              </div>

              <div className="field" style={{ marginBottom: 0 }}>
                <label>Short Bio</label>
                <textarea
                  placeholder="Brief summary of your background and what you're looking for..."
                  {...register('bio')}
                />
              </div>
            </div>

            {/* CV Upload */}
            <div className="card" style={{ marginBottom: 28 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 16, marginBottom: 16 }}>
                Upload CV
              </h2>

              <div
                className={`upload-zone ${dragOver ? 'dragover' : ''} ${cvFile ? 'has-file' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragOver(false)
                  const file = e.dataTransfer.files[0]
                  if (file) handleFile(file)
                }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleFile(file)
                  }}
                />
                {cvFile ? (
                  <div>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>✓</div>
                    <p style={{ fontWeight: 500, color: 'var(--success)', marginBottom: 2 }}>{cvFile.name}</p>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      {(cvFile.size / 1024 / 1024).toFixed(2)} MB — Click to change
                    </p>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>📄</div>
                    <p style={{ fontWeight: 500, marginBottom: 2 }}>Drop your CV here</p>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>PDF or Word, max 5MB</p>
                  </div>
                )}
              </div>

              {/* Upload progress bar */}
              {uploading && uploadProgress > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Uploading...</span>
                    <span style={{ fontSize: 12, color: 'var(--accent-light)' }}>{uploadProgress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}
            </div>

            <button className="btn btn-primary" type="submit" disabled={uploading}>
              {uploading ? <><span className="spinner" /> Uploading...</> : 'Save & Continue →'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
