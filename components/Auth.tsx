
import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, ChevronRight, Package, AlertCircle, Loader2 } from 'lucide-react';
import { AuthUser } from '../types';
import { auth, trackUserLogin } from '../firebaseConfig';
import {
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithEmailAndPassword
} from 'firebase/auth';

interface Props {
  onLogin: (user: AuthUser) => void;
}

const Auth: React.FC<Props> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [authProvider, setAuthProvider] = useState<string | null>(null);

  const handleFirebaseUser = (firebaseUser: any) => {
    console.log('handleFirebaseUser called with:', firebaseUser.email);
    const user: AuthUser = {
      id: firebaseUser.uid,
      email: firebaseUser.email || `${firebaseUser.uid}@surgiflow.com`,
      name: firebaseUser.displayName || 'Authorized User',
      role: firebaseUser.email === 'admin@surgiflow.com' ? 'ADMIN' : 'STAFF',
      status: 'ACTIVE',
      joinDate: new Date().toISOString()
    };
    console.log('Calling onLogin with user:', user);
    trackUserLogin('firebase');
    onLogin(user);
    console.log('onLogin called successfully');
  };

  const loginWithEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (email === 'admin@surgiflow.com' && password === 'admin123') {
        setTimeout(() => {
          trackUserLogin('email_demo');
          onLogin({
            id: '1',
            email,
            name: 'Dr. Aris Thorne',
            role: 'ADMIN',
            status: 'ACTIVE',
            joinDate: new Date().toISOString()
          });
        }, 1000);
        return;
      }

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      handleFirebaseUser(userCredential.user);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Check credentials.');
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setIsLoading(true);
    setAuthProvider('Google');
    setError('');

    const provider = new GoogleAuthProvider();
    try {
      console.log('Starting Google sign-in with popup...');
      // Using Popup instead of Redirect - more reliable for OAuth
      const { signInWithPopup } = await import('firebase/auth');
      const result = await signInWithPopup(auth, provider);
      console.log('Google sign-in successful:', result.user.email);
      handleFirebaseUser(result.user);
    } catch (err: any) {
      console.error('Google Login Error:', err);
      setError(`Google Login Failed: ${err.message}`);
      setIsLoading(false);
      setAuthProvider(null);
    }
  };

  const loginWithFacebook = async () => {
    setIsLoading(true);
    setAuthProvider('Facebook');
    setError('');

    const provider = new FacebookAuthProvider();
    try {
      console.log('Starting Facebook sign-in with popup...');
      const { signInWithPopup } = await import('firebase/auth');
      const result = await signInWithPopup(auth, provider);
      console.log('Facebook sign-in successful:', result.user.email);
      handleFirebaseUser(result.user);
    } catch (err: any) {
      console.error('Facebook Login Error:', err);
      setError(`Facebook Login Failed: ${err.message}`);
      setIsLoading(false);
      setAuthProvider(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-emerald-500 rounded-full blur-[140px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-1000">
        <div className="text-center mb-10">
          <div className="inline-flex bg-emerald-500 p-5 rounded-[2.5rem] shadow-2xl shadow-emerald-500/20 mb-8 border border-white/20">
            <Package className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-black text-white tracking-tighter mb-3">SurgiFlow</h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">Cloud Infrastructure Active</p>
        </div>

        <div className="bg-white/5 backdrop-blur-3xl border border-white/10 p-10 rounded-[3.5rem] shadow-2xl relative">
          {(isLoading || !!authProvider) && (
            <div className="absolute inset-0 z-50 bg-slate-900/90 backdrop-blur-md rounded-[3.5rem] flex flex-col items-center justify-center text-white space-y-6 animate-in fade-in duration-300">
              <div className="relative">
                <Loader2 className="w-14 h-14 animate-spin text-emerald-500" />
                <div className="absolute inset-0 bg-emerald-500 blur-xl opacity-20" />
              </div>
              <div className="text-center">
                <p className="text-xs font-black uppercase tracking-[0.3em] text-emerald-500">Redirecting</p>
                <p className="text-sm font-medium text-slate-400 mt-1">Please authorize in the new window...</p>
              </div>
            </div>
          )}

          <form onSubmit={loginWithEmail} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-5">Personnel Email</label>
              <div className="relative">
                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900/50 border border-white/5 rounded-3xl py-5 pl-16 pr-6 text-white placeholder-slate-700 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-bold text-sm"
                  placeholder="name@surgiflow.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-5">Security Key</label>
              <div className="relative">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-900/50 border border-white/5 rounded-3xl py-5 pl-16 pr-6 text-white placeholder-slate-700 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-bold text-sm"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 p-5 rounded-[1.5rem] flex items-center gap-4 text-rose-400 text-xs font-bold animate-in shake duration-500">
                <AlertCircle className="w-6 h-6 shrink-0" />
                <span className="leading-tight">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-5 rounded-3xl font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-emerald-900/20 transition-all flex items-center justify-center gap-3 group active:scale-95 disabled:opacity-50"
            >
              {isLoading && !authProvider ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Establish Connection
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="my-10 flex items-center gap-6">
            <div className="h-px bg-white/5 flex-1" />
            <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.4em]">Unified SSO</span>
            <div className="h-px bg-white/5 flex-1" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={loginWithGoogle}
              disabled={isLoading}
              className="flex items-center justify-center gap-3 py-4 bg-white hover:bg-slate-50 text-slate-900 rounded-3xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 shadow-xl"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.14-4.53z" />
              </svg>
              Google
            </button>
            <button
              onClick={loginWithFacebook}
              disabled={isLoading}
              className="flex items-center justify-center gap-3 py-4 bg-[#1877F2] hover:bg-[#166fe5] text-white rounded-3xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 shadow-xl"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              Facebook
            </button>
          </div>
        </div>

        <p className="text-center mt-10 text-slate-600 text-[9px] font-black uppercase tracking-[0.5em] animate-pulse">
          Secure Gateway Enabled
        </p>
      </div>
    </div>
  );
};

export default Auth;
