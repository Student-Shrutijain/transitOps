import React, { useState } from 'react';

const ROLES = ['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'];

const BoltIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
);

const EyeIcon = ({ show }) => show ? (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
) : (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

export default function AuthPage({ onAuthSuccess }) {
  const [tab, setTab] = useState('signin');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setEmail(''); setPassword(''); setName(''); setConfirmPassword('');
    setRole(''); setError(''); setShowPw(false); setShowConfirm(false);
  };

  const switchTab = (t) => { setTab(t); resetForm(); };

  const handleQuickRole = (r) => {
    setRole(r);
    setTab('signin');
    setError('');
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please enter email and password.'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || 'Login failed.'); setLoading(false); return; }
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem('transit_token', data.token);
      localStorage.setItem('transit_user', JSON.stringify(data.user));
      onAuthSuccess(data.user, data.token);
    } catch {
      setError('Cannot connect to server. Please try again.');
    }
    setLoading(false);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password) { setError('All fields are required.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role: role || 'Dispatcher' })
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || 'Registration failed.'); setLoading(false); return; }
      localStorage.setItem('transit_token', data.token);
      localStorage.setItem('transit_user', JSON.stringify(data.user));
      onAuthSuccess(data.user, data.token);
    } catch {
      setError('Cannot connect to server. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="auth-screen">
      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon"><BoltIcon /></div>
          <h1 className="auth-logo-text">TransitOps</h1>
          <p className="auth-logo-sub">Sign in to your account</p>
        </div>

        {/* Tab Toggle */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${tab === 'signin' ? 'active' : ''}`}
            onClick={() => switchTab('signin')}
          >Sign In</button>
          <button
            className={`auth-tab ${tab === 'signup' ? 'active' : ''}`}
            onClick={() => switchTab('signup')}
          >Sign Up</button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="auth-error">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        {tab === 'signin' ? (
          <form className="auth-form" onSubmit={handleSignIn}>
            {/* Role Selector */}
            <div className="auth-field-group">
              <label className="auth-label">SELECT PROFILE ROLE</label>
              <div className="auth-select-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="auth-input-icon">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
                <select className="auth-select" value={role} onChange={e => setRole(e.target.value)}>
                  <option value="">Choose a profile role to prefill...</option>
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </div>

            <div className="auth-divider"><span>OR ENTER EMAIL</span></div>

            {/* Email */}
            <div className="auth-field-group">
              <label className="auth-label">EMAIL ADDRESS</label>
              <div className="auth-input-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="auth-input-icon">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                </svg>
                <input type="email" className="auth-input" placeholder="name@transitops.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
              </div>
            </div>

            {/* Password */}
            <div className="auth-field-group">
              <div className="auth-label-row">
                <label className="auth-label">PASSWORD</label>
                <button type="button" className="auth-forgot">Forgot password?</button>
              </div>
              <div className="auth-input-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="auth-input-icon">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input type={showPw ? 'text' : 'password'} className="auth-input" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" />
                <button type="button" className="auth-eye" onClick={() => setShowPw(p => !p)}><EyeIcon show={showPw} /></button>
              </div>
            </div>

            {/* Remember me */}
            <label className="auth-remember">
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />
              <span>Remember me on this device</span>
            </label>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? <span className="auth-spinner" /> : 'Sign In'}
            </button>

            <p className="auth-switch-text">
              Don't have an account? <button type="button" className="auth-switch-link" onClick={() => switchTab('signup')}>Sign Up</button>
            </p>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleSignUp}>
            {/* Name */}
            <div className="auth-field-group">
              <label className="auth-label">FULL NAME</label>
              <div className="auth-input-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="auth-input-icon">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
                <input type="text" className="auth-input" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} autoComplete="name" />
              </div>
            </div>

            {/* Role */}
            <div className="auth-field-group">
              <label className="auth-label">SELECT ROLE</label>
              <div className="auth-select-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="auth-input-icon">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
                <select className="auth-select" value={role} onChange={e => setRole(e.target.value)}>
                  <option value="">Choose your role...</option>
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </div>

            {/* Email */}
            <div className="auth-field-group">
              <label className="auth-label">EMAIL ADDRESS</label>
              <div className="auth-input-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="auth-input-icon">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                </svg>
                <input type="email" className="auth-input" placeholder="name@transitops.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
              </div>
            </div>

            {/* Password */}
            <div className="auth-field-group">
              <label className="auth-label">PASSWORD</label>
              <div className="auth-input-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="auth-input-icon">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input type={showPw ? 'text' : 'password'} className="auth-input" placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" />
                <button type="button" className="auth-eye" onClick={() => setShowPw(p => !p)}><EyeIcon show={showPw} /></button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="auth-field-group">
              <label className="auth-label">CONFIRM PASSWORD</label>
              <div className="auth-input-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="auth-input-icon">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input type={showConfirm ? 'text' : 'password'} className="auth-input" placeholder="Repeat password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} autoComplete="new-password" />
                <button type="button" className="auth-eye" onClick={() => setShowConfirm(p => !p)}><EyeIcon show={showConfirm} /></button>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? <span className="auth-spinner" /> : 'Create Account'}
            </button>

            <p className="auth-switch-text">
              Already have an account? <button type="button" className="auth-switch-link" onClick={() => switchTab('signin')}>Sign In</button>
            </p>
          </form>
        )}

        {/* Quick Roles */}
        <div className="auth-quick-roles">
          <p className="auth-quick-label">QUICK ROLES LOGIN</p>
          <div className="auth-quick-btns">
            {ROLES.map(r => (
              <button key={r} className="auth-quick-btn" onClick={() => handleQuickRole(r)}>
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
