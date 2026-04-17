# CURSOR PROMPT — HirePath Project
# Paste this entire file into Cursor AI chat after opening the project folder

I have an existing Next.js project in this directory. All files are already created.
Read every file completely before doing anything.

## PROJECT NAME
HirePath — Job Application Platform

## TECH STACK
- Next.js 14 (App Router), TypeScript
- Firebase Authentication, Firestore, Firebase Storage
- react-hook-form, react-hot-toast
- Custom CSS (no Tailwind, no component library)

## FILES IN THIS PROJECT
src/app/layout.tsx           — Root layout, wraps app with AuthProvider and Toaster
src/app/page.tsx             — Root redirect: logged in → /dashboard, logged out → /auth
src/app/auth/page.tsx        — Login + Signup page with Google OAuth
src/app/dashboard/page.tsx   — Main hub, shows application status
src/app/apply/page.tsx       — Profile form + CV upload to Firebase Storage
src/app/payment/page.tsx     — Dummy payment form, marks user as paid in Firestore
src/app/done/page.tsx        — Success page with canvas confetti
src/lib/firebase.ts          — Firebase init: exports auth, db, storage
src/lib/AuthContext.tsx      — React context: provides user + loading to all pages
src/styles/globals.css       — Full design system with CSS variables
package.json                 — Dependencies
next.config.js               — Next.js config
tsconfig.json                — TypeScript config
.env.local.example           — Firebase env variable template
quick-job-apply.html         — Reference UI design (standalone HTML, not part of Next.js)

## HOW THE PROJECT WORKS

### User Flow
/auth → user signs up or logs in
/dashboard → user sees their application status
/apply → user fills profile form and uploads CV (PDF/Word max 5MB)
/payment → user submits dummy card form, gets marked as paid
/done → confirmation page with confetti

### Auth
- Firebase Email/Password and Google OAuth
- AuthContext.tsx provides user and loading state to all pages
- Every protected page: if (!user && !loading) redirect to /auth

### CV Upload (apply page)
- uploadBytesResumable to Firebase Storage
- Path: cvs/{uid}/{timestamp}_{filename}
- Shows real upload progress bar (0 to 100%)
- On complete: gets download URL, saves to Firestore with setDoc merge:true

### Firestore Data (users/{uid})
{
  uid, name, email, phone, location,
  skills: string[],
  experience, bio,
  cvUrl, cvFileName,
  cvUploaded: boolean,
  applicationComplete: boolean,
  paid: boolean,
  paidAt: Timestamp,
  updatedAt: Timestamp
}

### Dashboard Status Logic
- cvUploaded false → show "Start Application" → link to /apply
- cvUploaded true + paid false → show "Complete Payment" → link to /payment
- both true → show "Application Complete"

### Payment
- Dummy form only, no real payment gateway
- 2 second simulated delay
- updateDoc users/{uid} { paid: true, paidAt: serverTimestamp() }
- Never stores card details in database

### Design System
- Dark navy theme: --bg: #0d1b2a, --bg-card: #0f2033
- Green accent: --green: #3a7d44, --green3: #5cbf6a
- CSS classes: .card, .btn, .btn-primary, .btn-ghost
- Upload zone: .upload-zone with .has-file and .dragover states
- Step indicator: .steps with .step-dot, .active, .done
- Page animation: .fade-up on every page wrapper

## YOUR TASKS — DO IN THIS EXACT ORDER

1. Read all files in src/ folder completely
2. Run: npm install
3. Run: npm run build
4. Fix every TypeScript or build error found
5. Run npm run build again until it passes with zero errors
6. Report:
   - List of all files in the project
   - Any file you modified and why
   - Command to run locally
   - Which Firebase services must be enabled

## FIREBASE SETUP REQUIRED BEFORE RUNNING
1. Go to console.firebase.google.com
2. Create a project
3. Authentication → enable Email/Password and Google
4. Firestore Database → create in test mode
5. Storage → enable in test mode
6. Project Settings → copy config keys into .env.local

## ENV SETUP
cp .env.local.example .env.local
Then fill in all NEXT_PUBLIC_FIREBASE_* values

## RUN COMMAND
npm run dev
Open http://localhost:3000

## RULES
- Do not delete any existing file
- Do not switch tech stack
- Do not add Tailwind or any CSS framework
- Do not add new dependencies unless build fails without them
- Keep all comments in the code
- Ask before changing any business logic
