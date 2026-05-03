// src/app/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to dashboard after 3 seconds
    const timer = setTimeout(() => {
      router.push('/dashboard');
    }, 3000);

    // Cleanup timeout if component unmounts
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div style={{ 
      padding: '20px', 
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: '#f9fafb',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{
        background: 'white',
        padding: '48px',
        borderRadius: '24px',
        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
        maxWidth: '500px',
        width: '90%',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{ 
          fontSize: '48px', 
          marginBottom: '24px' 
        }}>
          🚀
        </div>
        <h1 style={{ 
          color: '#111827', 
          fontSize: '28px',
          fontWeight: '700',
          marginBottom: '12px'
        }}>
          Deployment Successful!
        </h1>
        <p style={{ 
          color: '#6b7280', 
          fontSize: '16px',
          marginBottom: '32px'
        }}>
          Your IT Asset Management System is now live on Vercel.
        </p>
        
        <div style={{
          width: '100%',
          height: '6px',
          background: '#f3f4f6',
          borderRadius: '3px',
          overflow: 'hidden',
          marginBottom: '32px'
        }}>
          <div style={{
            width: '100%',
            height: '100%',
            background: '#3b82f6',
            animation: 'loading 3s linear forwards'
          }} />
        </div>
        
        <button
          onClick={() => router.push('/dashboard')}
          style={{
            width: '100%',
            padding: '12px 24px',
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600',
            transition: 'background 0.2s'
          }}
        >
          Go to Dashboard
        </button>
      </div>

      <style jsx>{`
        @keyframes loading {
          from { width: 0% }
          to { width: 100% }
        }
      `}</style>
    </div>
  );
}
