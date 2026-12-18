
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import Button from '../components/common/Button.jsx';
import useAuth from '../hooks/useAuth.js';

export default function Login() {
  const { login, authError } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Return the user to the page they originally wanted to visit.
  const redirectTo = location.state?.from || '/dashboard';

  function update(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setError('');

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err?.message || 'Login failed. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="app-main">
        <div className="auth-wrap">
          <div className="card auth-card">
            <h1>Welcome back</h1>

            <p className="muted">
              Log in to see your exchanges and your private assignment.
            </p>

            {authError && !error && (
              <div className="alert alert-info" role="status">
                {authError}
              </div>
            )}

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <form className="form" onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="email">Email</label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  value={form.email}
                  onChange={(event) =>
                    update('email', event.target.value)
                  }
                />
              </div>

              <div className="field">
                <label htmlFor="password">Password</label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                  value={form.password}
                  onChange={(event) =>
                    update('password', event.target.value)
                  }
                />
              </div>

              <Button
                type="submit"
                loading={submitting}
                disabled={submitting}
                className="btn-block"
              >
                Log in
              </Button>
            </form>

            <p className="auth-foot">
              New here? <Link to="/register">Create an account</Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
