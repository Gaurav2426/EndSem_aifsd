import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(err => ({ ...err, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (mode === 'signup' && !form.name.trim()) {
      next.name = 'Name is required';
    }
    if (!form.email.trim()) {
      next.email = 'Email is required';
    } else if (!validateEmail(form.email)) {
      next.email = 'Enter a valid email address';
    }
    if (!form.password) {
      next.password = 'Password is required';
    } else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      } else {
        await signup(form.name, form.email, form.password);
        toast.success('Account created!');
      }
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = next => {
    setMode(next);
    setErrors({});
  };

  return (
    <div className="auth-wrap">
      <section className="auth-brand" aria-hidden="true">
        <div className="auth-brand-content">
          <div className="auth-brand-logo">Civic<span>AI</span></div>
          <h2>Smart civic complaint management</h2>
          <p>
            Register issues, track resolution, and get AI-powered routing — all in one
            modern platform built for citizens and administrators.
          </p>
          <div className="auth-features">
            <div className="auth-feature"><span className="auth-feature-dot" /> AI priority & department suggestions</div>
            <div className="auth-feature"><span className="auth-feature-dot" /> Real-time status tracking</div>
            <div className="auth-feature"><span className="auth-feature-dot" /> Location-based search</div>
          </div>
        </div>
      </section>

      <section className="auth-form-panel" aria-label={mode === 'login' ? 'Sign in' : 'Create account'}>
        <div className="card auth-card">
          <h1 className="auth-title">
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h1>
          <p className="auth-sub">
            {mode === 'login'
              ? 'Sign in to manage civic complaints'
              : 'Join the CivicAI complaint platform'}
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="auth-form-stack">
              {mode === 'signup' && (
                <div className={`form-group ${errors.name ? 'has-error' : ''}`}>
                  <label htmlFor="name">Full name</label>
                  <input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Rahul Kumar"
                    autoComplete="name"
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                  />
                  {errors.name && <span id="name-error" className="form-error" role="alert">{errors.name}</span>}
                </div>
              )}
              <div className={`form-group ${errors.email ? 'has-error' : ''}`}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="rahul@gmail.com"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                {errors.email && <span id="email-error" className="form-error" role="alert">{errors.email}</span>}
              </div>
              <div className={`form-group ${errors.password ? 'has-error' : ''}`}>
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                {errors.password && <span id="password-error" className="form-error" role="alert">{errors.password}</span>}
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? <><span className="spinner" aria-hidden="true" /> Please wait…</> : (mode === 'login' ? 'Sign in' : 'Create account')}
              </button>
            </div>
          </form>

          <p className="auth-switch">
            {mode === 'login' ? (
              <>Don&apos;t have an account? <button type="button" onClick={() => switchMode('signup')}>Sign up</button></>
            ) : (
              <>Already have an account? <button type="button" onClick={() => switchMode('login')}>Sign in</button></>
            )}
          </p>
        </div>
      </section>
    </div>
  );
}
