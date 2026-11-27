'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, Plane, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import './auth.css';

type AuthMode = 'signin' | 'signup';

export default function AuthPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace('/');
    });
  }, [router, supabase]);

  const destination = (() => {
    const requested = searchParams.get('next');
    return requested?.startsWith('/') && !requested.startsWith('//') ? requested : '/';
  })();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    if (!supabase) {
      setMessage({ kind: 'error', text: 'Account access is not configured yet. Add your Supabase project settings and try again.' });
      return;
    }
    if (mode === 'signup' && password.length < 8) {
      setMessage({ kind: 'error', text: 'Choose a password with at least 8 characters.' });
      return;
    }

    setBusy(true);
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}${destination}`,
          data: fullName.trim() ? { full_name: fullName.trim() } : undefined,
        },
      });
      setBusy(false);
      if (error) {
        setMessage({ kind: 'error', text: error.message });
      } else if (data.session) {
        router.replace(destination);
        router.refresh();
      } else {
        setMessage({ kind: 'success', text: 'Your account is ready. Check your inbox to confirm your email, then sign in.' });
        setMode('signin');
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      setMessage({ kind: 'error', text: error.message });
      return;
    }
    router.replace(destination);
    router.refresh();
  }

  async function sendMagicLink() {
    if (!supabase || !email.trim()) {
      setMessage({ kind: 'error', text: 'Enter your email address first.' });
      return;
    }
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}${destination}` },
    });
    setBusy(false);
    setMessage(error
      ? { kind: 'error', text: error.message }
      : { kind: 'success', text: 'Check your inbox for your secure sign-in link.' });
  }

  return (
    <main className="auth-screen">
      <section className="auth-story" aria-label="FedEx Virtual overview">
        <div className="auth-map-lines" aria-hidden="true"><i /><i /><i /><i /></div>
        <a className="auth-brand" href="/" aria-label="FedEx Virtual home">
          <span className="auth-brand-icon"><Plane size={21} fill="currentColor" /></span>
          <span className="auth-wordmark"><b>Fed</b><i>Ex</i><small>VIRTUAL</small></span>
        </a>
        <div className="auth-story-copy">
          <span className="auth-overline"><i /> REGIONAL CARGO OPERATIONS</span>
          <h1>Every route<br />starts <em>here.</em></h1>
          <p>Your operations workspace for the people, aircraft, and cargo that keep the network moving.</p>
        </div>
        <div className="auth-base-card">
          <span className="auth-base-icon"><Plane size={17} /></span>
          <span><small>HOME BASE</small><b>Stewart, British Columbia</b><i>CZST · Pacific Time</i></span>
          <span className="auth-base-code">BC</span>
        </div>
        <div className="auth-story-foot"><ShieldCheck size={15} /> Private operations workspace <span>•</span> FedEx Virtual</div>
      </section>

      <section className="auth-panel">
        <a href="/" className="auth-back"><ArrowLeft size={15} /> Back to dashboard</a>
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><b>Fed</b><i>Ex</i><span>VIRTUAL</span></div>
          <div className="auth-heading">
            <span className="auth-form-kicker">OPERATIONS PORTAL</span>
            <h2>{mode === 'signin' ? 'Welcome back' : 'Join the crew'}</h2>
            <p>{mode === 'signin' ? 'Sign in to access your FedEx Virtual workspace.' : 'Create your account to get started with FedEx Virtual.'}</p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Account access">
            <button role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'selected' : ''} onClick={() => { setMode('signin'); setMessage(null); }}>Sign in</button>
            <button role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'selected' : ''} onClick={() => { setMode('signup'); setMessage(null); }}>Create account</button>
          </div>

          <form className="auth-form" onSubmit={submit}>
            {mode === 'signup' && <label className="auth-label">Full name <span>OPTIONAL</span><input autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your name" /></label>}
            <label className="auth-label">Work email<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" /><Mail size={16} /></label>
            <label className="auth-label">Password<input required type={showPassword ? 'text' : 'password'} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" /><button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></label>
            {mode === 'signup' && <p className="auth-password-hint"><LockKeyhole size={13} /> Use at least 8 characters for your password.</p>}
            {message && <div className={`auth-message ${message.kind}`} role="status">{message.kind === 'success' && <Check size={16} />}{message.text}</div>}
            <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in to your workspace' : 'Create your account'}<ArrowRight size={17} /></button>
          </form>

          {mode === 'signin' && <><div className="auth-divider"><span>OR</span></div><button className="magic-link-button" onClick={sendMagicLink} disabled={busy}><Mail size={16} /> Email me a sign-in link</button></>}
          <p className="auth-switch">{mode === 'signin' ? 'New to FedEx Virtual?' : 'Already have an account?'} <button onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMessage(null); }}>{mode === 'signin' ? 'Create account' : 'Sign in'}</button></p>
          <p className="auth-legal">By continuing, you agree to use this virtual airline workspace responsibly. This is an independent virtual operations platform.</p>
        </div>
        <footer className="auth-footer"><span>© 2026 FedEx Virtual</span><span>Secure account access <ShieldCheck size={14} /></span></footer>
      </section>
    </main>
  );
}
