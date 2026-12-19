import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import GroupShell from '../components/group/GroupShell.jsx';
import Button from '../components/common/Button.jsx';
import { joinGroup } from '../services/groupService.js';

export default function JoinGroup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fromLink = searchParams.get('code');
    if (fromLink) setCode(fromLink.toUpperCase());
  }, [searchParams]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const group = await joinGroup(code);
      navigate(`/groups/${group.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <GroupShell brand="Santa" backTo="/groups">
      <h1 className="x-title">Join a group</h1>
      <p className="x-sub">Paste the invite code your organiser shared with you.</p>

      <form className="x-form" onSubmit={handleSubmit}>
        {error ? <div className="alert dark-error">{error}</div> : null}

        <div className="x-field">
          <label htmlFor="invite-code">Invite code</label>
          <input
            id="invite-code"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="ABCD12"
            style={{ letterSpacing: '0.2em', fontFamily: 'monospace', textAlign: 'center', fontSize: '1.15rem' }}
            required
          />
          <span className="x-hint">Six characters — usually sent as a link.</span>
        </div>

        <Button type="submit" variant="santa" loading={saving}>Join group</Button>
      </form>
    </GroupShell>
  );
}
