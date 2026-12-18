import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import Button from '../components/common/Button.jsx';

import { joinExchange } from '../services/groupService.js';

export default function JoinGroup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Automatically fill the code when someone opens an invite link.
  // Example: /groups/join?code=ABCD12
  useEffect(() => {
    const inviteCode = searchParams.get('code');

    if (inviteCode) {
      setCode(inviteCode.trim().toUpperCase());
    }
  }, [searchParams]);

  async function handleSubmit(event) {
    event.preventDefault();

    const inviteCode = code.trim().toUpperCase();

    if (!inviteCode) {
      setError('Please enter an invite code.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const exchange = await joinExchange(inviteCode);

      if (!exchange?.id) {
        throw new Error('The server did not return a valid exchange.');
      }

      navigate(`/groups/${exchange.id}`, {
        replace: true,
        state: { justJoined: true },
      });
    } catch (err) {
      setError(
        err?.message || 'Unable to join this exchange. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardLayout
      title="Join an exchange"
      subtitle="Enter the invite code shared by your organiser. You can participate in multiple exchanges."
    >
      <div className="card" style={{ maxWidth: 480 }}>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="invite-code">
              Invite code
            </label>

            <input
              id="invite-code"
              type="text"
              required
              autoComplete="off"
              autoCapitalize="characters"
              value={code}
              onChange={(event) => {
                setCode(event.target.value.toUpperCase());
                setError('');
              }}
              placeholder="ABCD12"
              style={{
                letterSpacing: '0.14em',
                fontFamily: 'monospace',
                fontSize: '1.05rem',
              }}
            />

            <span className="hint">
              Paste the invite code or open the invitation link.
            </span>
          </div>

          <div className="form-actions">
            <Button
              type="submit"
              loading={submitting}
              disabled={submitting || !code.trim()}
            >
              Join exchange
            </Button>

            <Button
              type="button"
              variant="ghost"
              disabled={submitting}
              onClick={() => navigate('/dashboard')}
            >
              Back to dashboard
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
