import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import GroupShell from '../components/group/GroupShell.jsx';
import Button from '../components/common/Button.jsx';
import AssignmentReveal from '../components/group/AssignmentReveal.jsx';
import { confirmReceived } from '../services/assignmentService.js';
import { getGroup } from '../services/groupService.js';

export default function MyAssignment() {
  const { groupId } = useParams();
  const [groupName, setGroupName] = useState('');
  const [received, setReceived] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadGroup = useCallback(async () => {
    try {
      const group = await getGroup(groupId);
      setGroupName(group.name);
    } catch (err) {
      console.warn('Group name unavailable:', err.message);
    }
  }, [groupId]);

  useEffect(() => { loadGroup(); }, [loadGroup]);

  async function handleReceived() {
    if (!window.confirm('Confirm that your gift has arrived?')) return;
    setConfirming(true);
    setError('');
    setNotice('');
    try {
      await confirmReceived(groupId);
      setReceived(true);
      setNotice('Receipt confirmed. Merry Christmas!');
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirming(false);
    }
  }

  return (
    <GroupShell brand="Santa" backTo={`/groups/${groupId}`}>
      <h1 className="x-title">My assignment</h1>
      <p className="x-sub">
        {groupName ? `${groupName} — ` : ''}your recipient is visible to you only.
      </p>

      <AssignmentReveal groupId={groupId} groupName={groupName} />

      <div className="x-card" style={{ marginTop: 14 }}>
        <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1rem', marginBottom: 6 }}>
          Received your gift?
        </h3>
        <p className="x-hint" style={{ marginBottom: 12 }}>
          Confirm once your own gift arrives so the organiser can close the exchange.
        </p>

        {error ? <div className="alert dark-error">{error}</div> : null}
        {notice ? <div className="alert dark-success">{notice}</div> : null}

        <Button
          variant={received ? 'cream-outline' : 'santa'}
          onClick={handleReceived}
          loading={confirming}
          disabled={received}
        >
          {received ? 'Receipt confirmed' : 'I received my gift'}
        </Button>
      </div>
    </GroupShell>
  );
}
