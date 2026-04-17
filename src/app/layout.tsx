// app/layout.tsx
// Root layout - wraps every page with auth context and toast notifications

import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/lib/AuthContext'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'HirePath - Connect with Top Employers',
  description: 'Upload your CV and connect with companies looking for talent',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#111118',
                color: '#e8e8f0',
                border: '1px solid #1e1e2e',
                borderRadius: '10px',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#34d399', secondary: '#111118' } },
              error: { iconTheme: { primary: '#f87171', secondary: '#111118' } },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  )
}
