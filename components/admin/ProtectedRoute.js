import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { auth } from '../../lib/firebase/config';
import { onAuthStateChanged } from 'firebase/auth';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // This listener stays active and reacts to login/logout events
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // User is logged in! Save them to state
        setUser(firebaseUser);
        setLoading(false);
      } else {
        // No user found, redirect to login page
        router.push('/admin/login');
      }
    });

    // Clean up the listener when the component unmounts
    return () => unsubscribe();
  }, [router]);

  // 1. While we wait for Firebase to respond, show a loader
  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-black mb-4"></div>
        <p className="text-gray-500 animate-pulse">Checking credentials...</p>
      </div>
    );
  }

  // 2. If we have a user, show the admin content. 
  // 3. If no user, this returns null (the redirect handles the rest)
  return user ? <>{children}</> : null;
}