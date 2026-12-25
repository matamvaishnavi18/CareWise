import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

type AuthChoice = null | 'login' | 'signup';

const GoogleLogo: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const AuthView: React.FC = () => {
  const { signIn, signUp, signInWithGoogle } = useApp();
  const [choice, setChoice] = useState<AuthChoice>(null);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectMode = (mode: AuthChoice) => {
    setChoice(mode);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 380));

    const payload = {
      name,
      age: Number(age),
      email,
      password,
    };

    const res = choice === 'login' ? await signIn(payload) : await signUp(payload);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? 'Could not continue. Please check your details.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F7F6] p-3 text-slate-900 sm:p-6">
      <main className="animate-fade-up relative w-full max-w-4xl overflow-hidden rounded-[28px] bg-black shadow-2xl shadow-slate-900/20">
        {/* Attached Logo Video Clip — fills this single box cleanly */}
        <video
          src="/intro-logo.mp4"
          autoPlay
          loop
          muted
          playsInline
          controls={false}
          className="block h-auto max-h-[88vh] w-full object-contain"
        />

        {/* Initial Choice State: Merged Login | Sign Up bar INSIDE the box */}
        {choice === null ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex justify-center px-4 sm:bottom-8">
            <div className="pointer-events-auto grid w-full max-w-xs grid-cols-2 items-center overflow-hidden rounded-full border border-white/30 bg-slate-950/65 p-1 shadow-xl backdrop-blur-md">
              <button
                type="button"
                onClick={() => selectMode('login')}
                className="flex h-10.5 items-center justify-center rounded-full bg-[#0F5252] text-sm font-semibold text-white shadow-sm transition hover:bg-[#147472] cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => selectMode('signup')}
                className="flex h-10.5 items-center justify-center rounded-full text-sm font-semibold text-white transition hover:bg-white/15 cursor-pointer"
              >
                Sign Up
              </button>
            </div>
          </div>
        ) : (
          /* Auth Form Overlay INSIDE the same box */
          <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-slate-950/55 p-4 backdrop-blur-xs">
            <div className="animate-scale-in w-full max-w-md rounded-[26px] border border-white/25 bg-white/95 p-5 shadow-2xl backdrop-blur-md sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => selectMode(null)}
                className="inline-flex items-center gap-1 rounded-xl px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>

              <div className="inline-flex rounded-xl border border-[#E2E9E6] bg-[#F4F7F6] p-1">
                <button
                  type="button"
                  onClick={() => selectMode('login')}
                  className={`rounded-lg px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    choice === 'login'
                      ? 'bg-white text-[#0F5252] shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => selectMode('signup')}
                  className={`rounded-lg px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    choice === 'signup'
                      ? 'bg-white text-[#0F5252] shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>

            <h2 className="text-center font-display text-xl font-extrabold text-slate-900">
              {choice === 'login' ? 'Login' : 'Sign Up'}
            </h2>

            {error && (
              <div className="mt-3 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Name</label>
                  <div className="relative mt-1">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="h-11 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5252] focus:bg-white focus:outline-none transition"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Age</label>
                  <div className="relative mt-1">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="number"
                      required
                      min={1}
                      max={120}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="Age"
                      className="h-11 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5252] focus:bg-white focus:outline-none transition"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Email</label>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5252] focus:bg-white focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={choice === 'signup' ? 6 : 4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="h-11 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5252] focus:bg-white focus:outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#0F5252] text-sm font-semibold text-white shadow-md shadow-teal-900/15 transition hover:bg-[#0B3B3C] disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Please wait...
                  </>
                ) : (
                  <>
                    {choice === 'login' ? 'Login' : 'Sign Up'}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              {choice === 'login' && (
                <>
                  <div className="relative my-3 flex items-center justify-center">
                    <div className="w-full border-t border-slate-200" />
                    <span className="absolute bg-white px-3 text-[11px] font-medium text-slate-400">
                      or
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    className="flex h-11 w-full items-center justify-center gap-2.5 rounded-2xl border border-[#DCE6E3] bg-white text-sm font-semibold text-slate-800 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
                  >
                    <GoogleLogo />
                    Continue with Google
                  </button>
                </>
              )}
            </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
