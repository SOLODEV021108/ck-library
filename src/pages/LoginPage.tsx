import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleGoogle = async () => {
    setError(null);
    const res = await signInWithGoogle();
    if (res.error) setError(res.error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res =
      mode === 'login'
        ? await signInWithEmail(email, password)
        : await signUpWithEmail(email, password, displayName);
    setSubmitting(false);
    if (res.error) {
      setError(res.error);
    } else {
      navigate('/library');
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-[#292930] bg-[#141418] p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <img src="./logo.svg" alt="CK Library" className="h-11 w-11 mx-auto rounded-xl" />
          <h1 className="editorial-title text-2xl font-semibold text-white">
            {mode === 'login' ? 'Welcome back' : 'Create your library account'}
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            Every Book. One Library. Synchronise shelves, notes, and reading progress.
          </p>
        </div>

        {!isConfigured && (
          <div className="rounded-xl border border-[#D6B36A]/30 bg-[#D6B36A]/10 p-3 text-[11px] text-[#E4E4E7] flex gap-2">
            <AlertCircle className="w-4 h-4 text-[#D6B36A] shrink-0 mt-0.5" />
            <span>
              Local preview mode active. Connect Supabase keys in <code>.env</code> for production Google OAuth. Use any email (include <code>admin</code> to preview Admin Console).
            </span>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        <button
          onClick={handleGoogle}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-white py-2.5 text-sm font-semibold text-[#09090B] hover:bg-[#E4E4E7] transition-colors"
        >
          <span>Continue with Google</span>
        </button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#292930]" />
          <span className="mx-3 text-[11px] text-[#71717A] uppercase">or</span>
          <div className="flex-grow border-t border-[#292930]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Display name"
              className="w-full rounded-xl bg-[#09090B] border border-[#292930] px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D6B36A]/60"
            />
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full rounded-xl bg-[#09090B] border border-[#292930] px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D6B36A]/60"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-xl bg-[#09090B] border border-[#292930] px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D6B36A]/60"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#D6B36A] py-2.5 text-sm font-semibold text-[#09090B] hover:bg-[#e5c889] transition-colors disabled:opacity-60"
          >
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-[#A1A1AA]">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            className="text-[#D6B36A] font-medium hover:underline"
          >
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
};
