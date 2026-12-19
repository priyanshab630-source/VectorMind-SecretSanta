import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/common/Button.jsx';
import { Smile } from '../components/common/Icons.jsx';
import useAuth from '../hooks/useAuth.js';

export default function Login() {
  const { login, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from || '/groups';

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-wrap">
      <Link to="/" className="auth-logo" aria-label="Amazon Santa">
        <span style={{ fontWeight: 700, fontSize: '1.4rem', color: '#0f1111' }}>amazon</span>
        <Smile width={74} height={12} />
      </Link>

      <div className="auth-card">
        <h1>Sign in</h1>

        {authError && !error ? <div className="alert alert-info">{authError}</div> : null}
        {error ? <div className="alert alert-error">{error}</div> : null}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email or mobile phone number</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
            />
          </div>

          <Button type="submit" variant="yellow" block loading={submitting}>
            Continue
          </Button>
        </form>

        <p className="field hint" style={{ marginTop: 12, marginBottom: 0 }}>
          By continuing you agree to play fair and keep every assignment secret.
        </p>
      </div>

      <div className="auth-divider">New to Amazon Santa?</div>
      <div className="auth-alt">
        <Link className="btn btn-outline btn-block" to="/register" style={{ display: 'block', textAlign: 'center' }}>
          Create your account
        </Link>
      </div>
    </div>
  );
}
