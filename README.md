# HirePath

Job seeker application platform. Built with Next.js 14 + Firebase.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript
- **Auth**: Firebase Authentication (Email + Google)
- **Database**: Firestore (NoSQL)
- **File Storage**: Firebase Storage (CV files)
- **UI**: Custom CSS design system, no component library
- **Forms**: react-hook-form
- **Notifications**: react-hot-toast

---

## Project Structure

```
hirepath/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout, AuthProvider, toasts
│   │   ├── page.tsx            # Root redirect (/ → /auth or /dashboard)
│   │   ├── auth/page.tsx       # Login + Signup page
│   │   ├── dashboard/page.tsx  # Main hub, application status
│   │   ├── apply/page.tsx      # Profile form + CV upload
│   │   ├── payment/page.tsx    # Fee submission (dummy)
│   │   └── done/page.tsx       # Success confirmation
│   ├── lib/
│   │   ├── firebase.ts         # Firebase init (auth, db, storage)
│   │   └── AuthContext.tsx     # React context for user session
│   └── styles/
│       └── globals.css         # Design system, CSS variables
├── .env.local.example          # Environment variable template
├── package.json
└── next.config.js
```

---

## Step 1: Firebase Setup

1. Go to https://console.firebase.google.com
2. Create a new project (e.g. "hirepath")
3. Enable these services:

**Authentication**
- Go to Authentication > Sign-in method
- Enable: Email/Password and Google

**Firestore Database**
- Go to Firestore Database > Create database
- Start in **test mode** for development
- Later, add these security rules for production:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

**Storage**
- Go to Storage > Get Started
- Start in test mode
- Add these rules for production:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /cvs/{userId}/{fileName} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

**Get your config keys**
- Project Settings > Your Apps > Add Web App
- Copy the firebaseConfig object values

---

## Step 2: Local Setup

```bash
# Clone or copy the project folder
cd hirepath

# Install dependencies
npm install

# Create your env file
cp .env.local.example .env.local

# Fill in your Firebase keys in .env.local
# Open .env.local and replace the placeholder values
```

Your `.env.local` should look like:

```
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

---

## Step 3: Run Locally

```bash
npm run dev
```

Open http://localhost:3000

The app will redirect you to `/auth` since you're not logged in.

---

## Step 4: Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow the prompts:
# - Link to your Vercel account
# - Set project name
# - Accept default build settings (Next.js auto-detected)
```

**Add environment variables to Vercel:**
1. Go to your project on vercel.com
2. Settings > Environment Variables
3. Add each NEXT_PUBLIC_FIREBASE_* key from your .env.local
4. Redeploy

Or use the Vercel dashboard to import directly from GitHub.

---

## User Flow

```
/auth → Login or Sign Up
  ↓
/dashboard → See status, navigate to apply
  ↓
/apply → Fill profile form + upload CV (PDF/Word, max 5MB)
  ↓
/payment → Dummy card form, marks user as paid in Firestore
  ↓
/done → Confirmation with confetti
```

---

## Firestore Data Structure

Each user document is stored at `users/{uid}`:

```json
{
  "uid": "firebase_user_id",
  "name": "John Smith",
  "email": "john@example.com",
  "phone": "+1 234 567 8900",
  "location": "London, UK",
  "skills": ["React", "Node.js", "TypeScript"],
  "experience": "2-5",
  "bio": "...",
  "cvUrl": "https://firebasestorage.googleapis.com/...",
  "cvFileName": "john_smith_cv.pdf",
  "cvUploaded": true,
  "applicationComplete": true,
  "paid": true,
  "paidAt": "Firestore Timestamp",
  "updatedAt": "Firestore Timestamp"
}
```

---

## Adding Real Payments (Stripe)

The payment page is a dummy form. To add real payments:

1. Install Stripe: `npm install stripe @stripe/stripe-js`
2. Create a Next.js API route at `src/app/api/create-payment-intent/route.ts`
3. Use Stripe's `PaymentElement` in the payment form
4. On successful charge, call `updateDoc` to set `paid: true`

Stripe docs: https://stripe.com/docs/payments/quickstart

---

## Common Issues

**"Firebase: Error (auth/configuration-not-found)"**
Check that your .env.local values are correct and restart the dev server.

**"Missing or insufficient permissions"**
Your Firestore/Storage rules are blocking the operation. Use test mode rules during development.

**CV upload fails**
Check that Firebase Storage is enabled in your project and the bucket name in .env.local is correct.

**Google sign-in popup blocked**
Allow popups for localhost in your browser settings.
