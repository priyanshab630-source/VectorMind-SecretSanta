
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import Button from '../components/common/Button.jsx';
import useAuth from '../hooks/useAuth.js';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

    setError('');

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    if (!name) {
      setError('Please enter your name.');
      return;
    }

    if (form.password.length < 8) {
      setError('Use at least 8 characters for your password.');
      return;
    }

    if (form.password !== form.confirm) {
      setError('The two passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      await register({
        name,
        email,
        password: form.password,
      });

      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        err?.message || 'Registration failed. Please try again.'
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
            <h1>Create your account</h1>

            <p className="muted">
              One account, any number of exchanges — join as many as you like.
            </p>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <form className="form" onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="name">Full name</label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your full name"
                  maxLength={100}
                  required
                  value={form.name}
                  onChange={(event) =>
                    update('name', event.target.value)
                  }
                />
              </div>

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
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={form.password}
                  onChange={(event) =>
                    update('password', event.target.value)
                  }
                />

                <span className="hint">
                  At least 8 characters.
                </span>
              </div>

              <div className="field">
                <label htmlFor="confirm">Confirm password</label>

                <input
                  id="confirm"
                  name="confirm"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={form.confirm}
                  onChange={(event) =>
                    update('confirm', event.target.value)
                  }
                />
              </div>

              <Button
                type="submit"
                loading={submitting}
                disabled={submitting}
                className="btn-block"
              >
                Create account
              </Button>
            </form>

            <p className="auth-foot">
              Already have an account?{' '}
              <Link to="/login">Log in</Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
