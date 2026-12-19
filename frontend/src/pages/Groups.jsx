import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GroupShell from '../components/group/GroupShell.jsx';
import GroupCard from '../components/group/GroupCard.jsx';
import InviteSheet from '../components/group/InviteSheet.jsx';
import Loader from '../components/common/Loader.jsx';
import Button from '../components/common/Button.jsx';
import { listGroups } from '../services/groupService.js';

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inviteFor, setInviteFor] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setGroups(await listGroups());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <GroupShell brand="Santa" backTo="/">
      <h1 className="x-title">Your groups</h1>
      <p className="x-sub">One account, as many exchanges as you like.</p>

      {error ? <div className="alert dark-error">{error}</div> : null}
      {loading ? <Loader dark full label="Fetching your groups…" /> : null}

      {!loading && !error && groups.length === 0 ? (
        <div className="empty dark" style={{ marginBottom: 18 }}>
          <h3>No groups yet</h3>
          <p>Create your first Secret Santa, or join one with an invite code.</p>
        </div>
      ) : null}

      <div className="groups-grid">
        {groups.map((group) => (
          <GroupCard key={group.id} group={group} onInvite={() => setInviteFor(group)} />
        ))}
      </div>

      <div style={{ display: 'grid', gap: 10, marginTop: 22 }}>
        <Link to="/groups/new" className="btn-cream-outline">+ Create new group</Link>
        <Link to="/groups/join" className="x-link">Join with an invite code ›</Link>
      </div>

      <InviteSheet open={Boolean(inviteFor)} onClose={() => setInviteFor(null)} group={inviteFor} />
    </GroupShell>
  );
}
