import { SignIn, SignUp, useAuth } from '@clerk/clerk-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import '@/styles/auth.css';

export default function AuthLayout() {
  const navigate = useNavigate();
  const { isLoaded } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  return <main className="min-h-screen bg-background text-foreground">
    <PageHeader title="Your garden account" onBack={() => navigate('/')} />
    <div className="page-shell py-8">
      <div className="auth-card mx-auto max-w-md rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-sm">
        <h1 className="page-title text-left">Keep your garden growing</h1>
        <p className="text-muted-foreground mt-2 mb-6">Your garden already saves on this device. Sign in only if you want to open it on other devices. Ask a grown-up to help.</p>
        <div className="grid grid-cols-2 gap-2 mb-6" role="group" aria-label="Account options">
          <button className={`scene-button ${!isSignUp ? 'scene-primary' : ''}`} aria-pressed={!isSignUp} onClick={() => setIsSignUp(false)}>Sign in</button>
          <button className={`scene-button ${isSignUp ? 'scene-primary' : ''}`} aria-pressed={isSignUp} onClick={() => setIsSignUp(true)}>Sign up</button>
        </div>
        {!isLoaded && <p role="status" className="text-muted-foreground text-base">Opening secure sign-in… If it does not appear, reload and check your connection.</p>}
        {isSignUp ? <SignUp routing="virtual" afterSignUpUrl="/profile" /> : <SignIn routing="virtual" afterSignInUrl="/profile" />}
      </div>
    </div>
  </main>;
}
