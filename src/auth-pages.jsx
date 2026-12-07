import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { apiConfigured, post } from './api.js';
import { useSession } from './session.jsx';
import { Alert, Button, Field, Status } from './ui.jsx';

export function AuthPage({ register = false }) {
  const { user, restoring, signIn, sessionError } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (restoring) return <Status>Restoring your session…</Status>;
  if (user) return <Navigate to={user.role === 'OFFICE' ? '/office' : '/home'} replace />;

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      const session = await post(register ? 'register' : 'login', values);
      const from = location.state?.from;
      const target = session.user.role === 'OFFICE' ? '/office'
        : typeof from === 'string' && /^\/(?:profile|report\/(?:found|lost)|items\/[^/?]+)(?:\?.*)?$/.test(from) ? from : '/home';
      signIn(session);
      navigate(target, { replace: true });
    } catch (issue) {
      setError(issue.message);
    } finally {
      setBusy(false);
    }
  }

  const art = register ? 'signup' : 'login';
  return (
    <main className="auth-layout">
      <div className="auth-art" aria-hidden="true">
        <div className="auth-illustration">
          <img className="auth-shadow" src={'/assets/knight-' + art + '-shadow.svg'} alt="" />
          <img className="auth-knight" src={'/assets/knight-' + art + '.png'} alt="" />
        </div>
      </div>
      <div className="auth-column">
        <form className="auth-form" onSubmit={submit} key={art}>
          <h1>{register ? 'Create your account' : 'Sign in'}</h1>
          <p className="auth-intro">{register
            ? 'Set up your student profile to report and claim campus items.'
            : 'Use your school Gmail to access the campus lost and found.'}</p>
          <Alert>{error || sessionError || (!apiConfigured && 'Connect the Apps Script web app to enable sign-in.')}</Alert>
          <Field label="School Gmail" name="school_gmail" type="email" placeholder="you@school.edu" autoComplete="email" maxLength={254} required />
          <Field label="Password" name="password" type="password" placeholder={register ? 'Create a password' : 'Enter your password'}
            autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : undefined} maxLength={128} required />
          {register && <>
            <Field label="Student ID" name="student_id" placeholder="Enter your student ID" maxLength={40} required />
            <Field label="Username (display name)" name="username" placeholder="e.g. Ethan" autoComplete="nickname" maxLength={48} required />
            <Field label="Contact Number" name="contact_number" type="tel" placeholder="Enter your contact number" autoComplete="tel" maxLength={32} required />
          </>}
          <Button type="submit" disabled={busy || !apiConfigured}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign In'}</Button>
          <p className="auth-links">{register ? 'Already have an account?' : 'Don’t have an account?'}{' '}
            <Link to={register ? '/login' : '/register'} state={location.state}>{register ? 'Sign in' : 'Sign up'}</Link>
          </p>
          {!register && <Link to="/home" className="text-link auth-browse">Browse campus items</Link>}
        </form>
      </div>
    </main>
  );
}
