import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// 1. Initialize Firebase 
// This logic prevents the "Firebase App named '[DEFAULT]' already exists" error
// by checking if an app instance is already running before creating a new one.
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// 2. Export services
// We export these so you can use them in your components and API routes.
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;