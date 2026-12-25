import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  Sparkles,
  User,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

type AuthMode = 'signin' | 'signup' | 'forgot';

export const AuthView: React.FC = () => {
  const { signIn, signUp, signInDemo, pushToast } = useApp();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Sign In / shared fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Sign Up fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Female');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: 'bg-slate-200' };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500' };
    if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-400' };
    if (score === 3) return { score: 3, label: 'Good', color: 'bg-teal-500' };
    return { score: 4, label: 'Strong', color: 'bg-emerald-500' };
  }, [password]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setResetSent(false);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 420));
    const res = await signIn(email, password, rememberMe);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in.');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the terms to create your account.');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const res = await signUp({
      name,
      email,
      phone,
      password,
      age: age ? Number(age) : undefined,
      gender,
      bloodGroup,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? 'Unable to create account.');
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    setLoading(false);
    setResetSent(true);
    pushToast({
      title: 'Reset preview ready',
      message: `For the demo account, use password "pulse1234" or click Demo Access.`,
      tone: 'info',
    });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F7F6] px-4 py-10 text-slate-900">
      {/* Centered Auth Card Only */}
      <main className="flex w-full max-w-[440px] flex-col items-center">
        {/* Compact Brand Header */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F5252] shadow-md shadow-teal-900/20">
            <svg viewBox="0 0 36 36" className="h-6 w-6" aria-hidden="true">
              <path
                d="M6 19h5.5l3-7.5 4.2 13 3.2-5.5H30"
                fill="none"
                stroke="#5EEAD4"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <p className="font-display text-xl font-extrabold leading-none text-slate-900">
              PulseSlot
            </p>
            <p className="mt-1 text-[11px] text-slate-500">Skip queues. Own your health.</p>
          </div>
        </div>

        <div className="animate-fade-up w-full rounded-[30px] border border-[#DCE6E3] bg-white p-6 shadow-xl shadow-teal-950/6 sm:p-8">
          {mode !== 'forgot' && (
            <>
              <div className="text-center">
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900">
                  {mode === 'signin' ? 'Welcome back' : 'Create your account'}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {mode === 'signin'
                    ? 'Sign in to access your slots, reminders, reports & prescriptions.'
                    : 'Get instant digital queue passes and your personal health vault.'}
                </p>
              </div>

              {/* Segmented Sign In / Sign Up Switch */}
              <div className="mt-5 grid grid-cols-2 rounded-2xl border border-[#E2E9E6] bg-[#F4F7F6] p-1">
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className={`rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                    mode === 'signin'
                      ? 'bg-white text-[#0F5252] shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className={`rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-white text-[#0F5252] shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Create Account
                </button>
              </div>
            </>
          )}

          {/* Error Banner */}
          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* SIGN IN FORM */}
          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700">Email Address</label>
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
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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

              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0F5252] accent-[#0F5252]"
                />
                Keep me signed in on this device
              </label>

              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#0F5252] text-sm font-semibold text-white shadow-md shadow-teal-900/15 transition hover:bg-[#0B3B3C] disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              {/* Divider */}
              <div className="relative my-4 flex items-center justify-center">
                <div className="w-full border-t border-slate-200" />
                <span className="absolute bg-white px-3 text-[11px] font-medium text-slate-400">
                  or explore instantly
                </span>
              </div>

              <button
                type="button"
                onClick={signInDemo}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-teal-200 bg-teal-50/70 text-xs font-semibold text-teal-900 transition hover:bg-teal-100 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-teal-700" />
                Continue as Demo Patient (Riya)
              </button>

              <p className="rounded-xl bg-[#F6F9F8] px-3 py-2 text-center text-[11px] text-slate-500">
                Demo login:{' '}
                <button
                  type="button"
                  onClick={() => {
                    setEmail('riya@pulseslot.health');
                    setPassword('pulse1234');
                    setError('');
                  }}
                  className="font-mono font-semibold text-teal-800 underline underline-offset-2 cursor-pointer"
                >
                  riya@pulseslot.health
                </button>{' '}
                · <span className="font-mono font-semibold text-slate-700">pulse1234</span>
              </p>
            </form>
          )}

          {/* SIGN UP FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="mt-5 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700">Full Name *</label>
                <div className="relative mt-1">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Aarav Mehta"
                    className="h-10.5 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5252] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Email *</label>
                  <div className="relative mt-1">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@email.com"
                      className="h-10.5 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F5252] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Phone</label>
                  <div className="relative mt-1">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98xxx xxxxx"
                      className="h-10.5 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F5252] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Compact Health Card personalization row */}
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Age</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="28"
                    className="mt-1 h-9.5 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-xs focus:border-[#0F5252] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="mt-1 h-9.5 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-2 text-xs focus:outline-none"
                  >
                    <option>Female</option>
                    <option>Male</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600">Blood</label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="mt-1 h-9.5 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-2 text-xs focus:outline-none"
                  >
                    <option>O+</option>
                    <option>O-</option>
                    <option>A+</option>
                    <option>A-</option>
                    <option>B+</option>
                    <option>B-</option>
                    <option>AB+</option>
                    <option>AB-</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Create Password *</label>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="h-10.5 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5252] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {password && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="grid flex-1 grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-full transition-all ${
                            step <= passwordStrength.score ? passwordStrength.color : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">
                      {passwordStrength.label}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Confirm Password *</label>
                <div className="relative mt-1">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="h-10.5 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F5252] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2 pt-0.5 text-[11px] text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 accent-[#0F5252]"
                />
                <span>
                  I agree to PulseSlot’s privacy notice (demo accounts are stored locally in your
                  browser).
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#0F5252] text-sm font-semibold text-white shadow-md shadow-teal-900/15 transition hover:bg-[#0B3B3C] disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Free Account
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD FLOW */}
          {mode === 'forgot' && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-[#0F5252]">
                  <KeyRound className="h-6 w-6" />
                </div>
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  Reset your password
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the email linked to your PulseSlot account and we’ll send a reset link.
                </p>
              </div>

              {resetSent ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center space-y-2">
                  <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
                  <p className="text-sm font-bold text-emerald-900">Check your inbox</p>
                  <p className="text-xs text-emerald-800/80">
                    If an account exists for <strong>{email}</strong>, a recovery link is ready
                    (demo mode: password is <span className="font-mono font-bold">pulse1234</span>).
                  </p>
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="mt-2 inline-flex items-center gap-1 rounded-xl bg-[#0F5252] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgot} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Email Address</label>
                    <div className="relative mt-1">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-11 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-10 pr-4 text-sm focus:border-[#0F5252] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#0F5252] text-sm font-semibold text-white hover:bg-[#0B3B3C] cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                      </>
                    ) : (
                      'Send Reset Link'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="w-full py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    ← Back to Sign In
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        <p className="mt-5 max-w-sm text-center text-[11px] text-slate-400">
          Frontend prototype with local browser authentication (localStorage + SHA-256 hashing).
          Connect to a backend auth service before production use.
        </p>
      </main>
    </div>
  );
};
