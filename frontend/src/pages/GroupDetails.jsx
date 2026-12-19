import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import GroupShell from '../components/group/GroupShell.jsx';
import MemberList from '../components/group/MemberList.jsx';
import InviteSheet from '../components/group/InviteSheet.jsx';
import AddressSheet from '../components/group/AddressSheet.jsx';
import Sheet from '../components/common/Sheet.jsx';
import Loader from '../components/common/Loader.jsx';
import Button from '../components/common/Button.jsx';
import { formatDateTime } from '../components/group/GroupCard.jsx';
import { ChevronIcon, PencilIcon, PinIcon, TrashIcon } from '../components/common/Icons.jsx';
import {
  deleteGroup,
  getGroup,
  reassign,
  removeMember,
  runDraw,
  updateGroup,
} from '../services/groupService.js';

const BUDGETS = ['No limit', 'Under ₹500', 'Under ₹2,000', 'Under ₹5,000'];

export default function GroupDetails() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.created ? 'Group created. Invite your friends!' : '');
  const [busy, setBusy] = useState('');
  const [busyMember, setBusyMember] = useState(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState('');

  const load = useCallback(async (options = {}) => {
    if (!options.silent) setLoading(true);
    try {
      const data = await getGroup(groupId);
      setGroup(data);
      setBudgetDraft(data.budgetLabel || '');
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      if (!options.silent) setLoading(false);
    }
  }, [groupId]);

  useEffect(() => { load(); }, [load]);

  async function patchGroup(payload, successMessage) {
    setBusy('patch');
    setError('');
    setNotice('');
    try {
      await updateGroup(groupId, payload);
      if (successMessage) setNotice(successMessage);
      await load({ silent: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  async function handleRemove(member) {
    if (!window.confirm(`Remove ${member.name} from the group?`)) return;
    setBusyMember(member.id);
    setError('');
    try {
      await removeMember(groupId, member.id);
      setNotice(`${member.name} was removed.`);
      await load({ silent: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyMember(null);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this group for everyone? This cannot be undone.')) return;
    setBusy('delete');
    try {
      await deleteGroup(groupId);
      navigate('/groups', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy('');
    }
  }

  async function handleDraw() {
    if (!window.confirm('Draw the names now? Every member gets one valid recipient and nobody draws themselves.')) {
      return;
    }
    setBusy('draw');
    setError('');
    setNotice('');
    try {
      await runDraw(groupId);
      setNotice('Draw complete — everyone can open their private card now.');
      await load({ silent: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  async function handleReassign() {
    if (!window.confirm('Re-draw after the dropout? Gifts already dispatched stay valid.')) return;
    setBusy('reassign');
    setError('');
    try {
      await reassign(groupId);
      setNotice('Assignments re-drawn for the remaining members.');
      await load({ silent: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  if (loading) {
    return (
      <GroupShell brand="Santa" backTo="/groups">
        <Loader dark full label="Opening group…" />
      </GroupShell>
    );
  }

  if (!group) {
    return (
      <GroupShell brand="Santa" backTo="/groups">
        <div className="alert dark-error">{error || 'This group could not be loaded.'}</div>
        <Button variant="cream-outline" onClick={() => load()}>Try again</Button>
      </GroupShell>
    );
  }

  const members = group.members || [];
  const missing = Math.max(0, (group.minMembers || 3) - members.length);
  const isAdmin = group.myRole === 'ADMIN';

  return (
    <GroupShell brand="Santa" backTo="/groups">
      {error ? <div className="alert dark-error">{error}</div> : null}
      {notice ? <div className="alert dark-success">{notice}</div> : null}

      <div className="x-detail-grid">
        <div className="x-detail-main">
      <div className="candy">
        <div className="candy-inner">
          <h2>{group.name}</h2>
          <div className="eyebrow">{isAdmin ? 'Created by you' : 'You are a member'}</div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 12,
              marginTop: 16,
              paddingTop: 14,
              borderTop: '1px solid #ddc9a9',
              fontSize: '0.82rem',
              color: '#6b4b33',
            }}
          >
            <div>
              <div>Exchange Time</div>
              <strong style={{ color: '#3c2313' }}>{formatDateTime(group.exchangeDate)}</strong>
            </div>
            <div>
              <div>Gift Budget</div>
              <button
                type="button"
                onClick={() => setBudgetOpen(true)}
                style={{
                  background: 'none',
                  border: 0,
                  borderBottom: '1px dashed #9a6a52',
                  color: '#8a3b2a',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  padding: 0,
                  cursor: 'pointer',
                }}
              >
                {group.budgetLabel || 'ADD BUDGET'}
              </button>
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: '1px solid #ddc9a9',
              fontSize: '0.82rem',
              color: '#6b4b33',
            }}
          >
            <div>Exchange Place</div>
            <button
              type="button"
              onClick={() => setAddressOpen(true)}
              style={{
                background: 'none',
                border: 0,
                borderBottom: '1px dashed #9a6a52',
                color: '#8a3b2a',
                fontWeight: 700,
                fontSize: '0.82rem',
                padding: 0,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <PinIcon width="13" height="13" />
              {group.placeLabel || 'ADD PLACE'}
            </button>
          </div>

          {group.note ? (
            <p style={{ fontStyle: 'italic', fontSize: '0.84rem', color: '#6b4b33', margin: '12px 0 0' }}>
              “{group.note}”
            </p>
          ) : null}

          {missing > 0 ? (
            <>
              <div className="rule">◆ ◆ ◆</div>
              <div className="stamp-row" style={{ justifyContent: 'center' }}>
                <div className="stamp">
                  <div className="stamp-inner">
                    <div className="lbl">NEED</div>
                    <div className="num">{missing}</div>
                    <div className="foot">more</div>
                  </div>
                </div>
                <div className="stamp-text">
                  <strong>Invite more members</strong>
                  <span>You&apos;ll need at least {group.minMembers || 3} members to play</span>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>

      <div className="x-section-head">
        <h3>
          Group members <span>({members.length})</span>
        </h3>
        <button type="button" className="x-btn-small" onClick={() => setInviteOpen(true)}>
          + Invite
        </button>
      </div>

      <MemberList
        members={members}
        myRole={group.myRole}
        onRemove={isAdmin ? handleRemove : undefined}
        busyId={busyMember}
      />

        </div>

        <div className="x-detail-side">
      <div style={{ margin: '0 0 18px' }}>
        <button type="button" className="x-row" onClick={() => navigate(`/groups/${groupId}/preferences`)}>
          <span style={{ fontSize: '1.2rem' }} aria-hidden="true">✉️</span>
          <span className="grow">
            <strong>Add your preferences</strong>
            <span>
              {group.preferencesSubmitted
                ? 'Saved — update them any time'
                : 'Help your Santa pick the perfect gift for you'}
            </span>
          </span>
          <ChevronIcon className="chev" />
        </button>

        <button type="button" className="x-row" onClick={() => navigate(`/groups/${groupId}/assignment`)}>
          <span aria-hidden="true"><PencilIcon /></span>
          <span className="grow">
            <strong>My secret assignment</strong>
            <span>{group.hasDrawn ? 'Open your private recipient' : 'Available after the draw'}</span>
          </span>
          <ChevronIcon className="chev" />
        </button>

        <button type="button" className="x-row" onClick={() => navigate(`/groups/${groupId}/edit`)}>
          <span aria-hidden="true"><PencilIcon /></span>
          <span className="grow">
            <strong>Edit group details</strong>
            <span>Name, date, budget, place and note</span>
          </span>
          <ChevronIcon className="chev" />
        </button>

        {isAdmin ? (
          <button
            type="button"
            className="x-row"
            onClick={handleDelete}
            style={{ color: '#e79b90' }}
            disabled={busy === 'delete'}
          >
            <span aria-hidden="true"><TrashIcon /></span>
            <span className="grow">
              <strong style={{ color: '#e79b90' }}>
                {busy === 'delete' ? 'Deleting…' : 'Delete group'}
              </strong>
              <span>Removes the group for everyone</span>
            </span>
            <ChevronIcon className="chev" />
          </button>
        ) : null}
      </div>

      {isAdmin ? (
        <div className="x-card" style={{ marginBottom: 16 }}>
          <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1rem', marginBottom: 8 }}>
            Draw the names
          </h3>
          <p className="x-hint" style={{ marginBottom: 12 }}>
            {missing > 0
              ? `Add ${missing} more member${missing > 1 ? 's' : ''} to start playing.`
              : group.hasDrawn
                ? 'Assignments exist. A dropout needs a re-draw that keeps dispatched gifts valid.'
                : 'Every member gets one valid recipient — no self-assignment, and pairs stay private.'}
          </p>

          {group.hasDrawn ? (
            <Button variant="cream-outline" onClick={handleReassign} loading={busy === 'reassign'}>
              Re-draw after a dropout
            </Button>
          ) : (
            <Button
              variant="santa"
              onClick={handleDraw}
              loading={busy === 'draw'}
              disabled={missing > 0 || busy !== ''}
            >
              Start the draw
            </Button>
          )}
        </div>
      ) : null}

      <Button variant="santa" onClick={() => setInviteOpen(true)}>
        Invite members
      </Button>
        </div>
      </div>

      <InviteSheet open={inviteOpen} onClose={() => setInviteOpen(false)} group={group} />

      <AddressSheet
        open={addressOpen}
        onClose={() => setAddressOpen(false)}
        selectedId={group.placeAddressId}
        onSelect={(address) => patchGroup({ placeLabel: address.label, placeAddressId: address.id }, 'Exchange place updated.')}
      />

      <Sheet open={budgetOpen} onClose={() => setBudgetOpen(false)} title="Gift budget" theme="dark">
        <p className="x-hint" style={{ marginTop: -6 }}>Optional — helps everyone gift in the same range.</p>
        <div className="chips" style={{ margin: '14px 0' }}>
          {BUDGETS.map((budget) => (
            <button
              type="button"
              key={budget}
              className={budgetDraft === budget ? 'chip selected' : 'chip'}
              onClick={() => setBudgetDraft(budget)}
            >
              {budget}
            </button>
          ))}
          <button
            type="button"
            className="chip"
            onClick={() => {
              const value = window.prompt('Custom budget (₹)', budgetDraft.replace(/[^0-9]/g, ''));
              if (value) setBudgetDraft(`Under ₹${value}`);
            }}
          >
            + Custom
          </button>
        </div>
        <Button
          variant="santa"
          loading={busy === 'patch'}
          onClick={async () => {
            await patchGroup({ budgetLabel: budgetDraft }, 'Gift budget saved.');
            setBudgetOpen(false);
          }}
        >
          Save changes
        </Button>
      </Sheet>
    </GroupShell>
  );
}
