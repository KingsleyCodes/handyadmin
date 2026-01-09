import { useState, useEffect } from 'react';
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase/config'; // Note: path changed slightly to '../'
import { useRouter } from 'next/router';

export default function HomePage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  // 1. If already logged in, send them straight to the dashboard
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.push('/admin/dashboard');
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // 2. Real Firebase Authentication
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push('/admin/dashboard');
    } catch (err) {
      setError("Invalid credentials. Please check your Firebase Console.");
      console.error(err.code);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form onSubmit={handleLogin} className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md border-t-4 border-black">
        <h1 className="text-2xl font-bold mb-2 text-center text-gray-800">Handy CMS Login</h1>
        <p className="text-gray-500 text-sm text-center mb-6">Manage your portfolio</p>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg mb-4 text-sm font-medium">
            {error}
          </div>
        )}
        
        <div className="space-y-4">
          <input 
            type="email" 
            placeholder="Email Address" 
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-black outline-none"
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-black outline-none"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition-all">
            Sign In
          </button>
        </div>
      </form>
    </div>
  );
}