
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';

import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import Loader from '../components/common/Loader.jsx';
import Button from '../components/common/Button.jsx';
import InviteCode from '../components/group/InviteCode.jsx';
import MemberList from '../components/group/MemberList.jsx';

import {
  formatDate,
  formatMoney,
} from '../utils/format.js';

import * as groupService from '../services/groupService.js';
import useAuth from '../hooks/useAuth.js';

const STATUS_LABELS = {
  DRAFT: 'Draft',
  OPEN: 'Collecting wishlists',
  DRAWN: 'Assignments made',
  IN_PROGRESS: 'Gifting in progress',
  COMPLETED: 'Completed',
};

function getStatusClass(status) {
  if (status === 'OPEN') return 'pill pill-green';
  if (status === 'COMPLETED') return 'pill pill-gold';
  return 'pill';
}

export default function GroupDetails() {
  const { groupId } = useParams();
  const location = useLocation();
  const { user } = useAuth();

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [notice, setNotice] = useState(
    location.state?.justCreated
      ? 'Exchange created. Share the invite code with your participants.'
      : location.state?.justJoined
        ? 'You joined the exchange. Add your wishlist next.'
        : ''
  );

  const [busy, setBusy] = useState('');
  const [busyMember, setBusyMember] = useState(null);

  const [restriction, setRestriction] = useState({
    participantAId: '',
    participantBId: '',
  });

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);

    try {
      const data = await groupService.getExchange(groupId);
      setGroup(data);
      setError('');
    } catch (err) {
      setError(
        err?.message || 'Unable to load this exchange.'
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    load();
  }, [load]);

  async function runAction(key, action, successMessage) {
    setBusy(key);
    setError('');
    setNotice('');

    try {
      await action();

      if (successMessage) {
        setNotice(successMessage);
      }

      await load(true);
    } catch (err) {
      setError(
        err?.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setBusy('');
    }
  }

  function handleDraw() {
    const confirmed = window.confirm(
      'Run the Secret Santa draw now? Every participant will receive a private assignment.'
    );

    if (!confirmed) return;

    runAction(
      'draw',
      () => groupService.runDraw(groupId),
      'Draw complete. Participants can now view their private assignments.'
    );
  }

  function handleReassign() {
    const confirmed = window.confirm(
      'Reassign participants? Make sure the exchange organiser has reviewed the consequences for existing gifts.'
    );

    if (!confirmed) return;

    runAction(
      'reassign',
      () => groupService.reassign(groupId, {}),
      'Assignments have been updated.'
    );
  }

  function handleReveal() {
    const confirmed = window.confirm(
      'Reveal Secret Santa identities to everyone? This action may not be reversible.'
    );

    if (!confirmed) return;

    runAction(
      'reveal',
      () => groupService.revealIdentities(groupId),
      'Identities have been revealed.'
    );
  }

  async function handleRemove(participant) {
    const confirmed = window.confirm(
      `Remove ${participant.name} from this exchange?`
    );

    if (!confirmed) return;

    const participantId = participant.userId ?? participant.id;

    setBusyMember(participantId);
    setError('');
    setNotice('');

    try {
      await groupService.removeParticipant(
        groupId,
        participantId
      );

      setNotice(
        `${participant.name} was removed from the exchange.`
      );

      await load(true);
    } catch (err) {
      setError(
        err?.message || 'Unable to remove this participant.'
      );
    } finally {
      setBusyMember(null);
    }
  }

  async function handleAddRestriction(event) {
    event.preventDefault();

    const { participantAId, participantBId } = restriction;

    if (!participantAId || !participantBId) {
      setError('Please select both participants.');
      return;
    }

    if (participantAId === participantBId) {
      setError('A participant cannot be excluded with themselves.');
      return;
    }

    await runAction(
      'restriction',
      async () => {
        await groupService.addRestriction(groupId, restriction);

        setRestriction({
          participantAId: '',
          participantBId: '',
        });
      },
      'Exclusion added successfully.'
    );
  }

  function handleRemoveRestriction(restrictionId) {
    const confirmed = window.confirm(
      'Remove this participant exclusion?'
    );

    if (!confirmed) return;

    runAction(
      'restriction',
      () => groupService.removeRestriction(
        groupId,
        restrictionId
      ),
      'Exclusion removed.'
    );
  }

  if (loading) {
    return (
      <DashboardLayout title="Exchange">
        <Loader label="Loading exchange..." />
      </DashboardLayout>
    );
  }

  if (!group) {
    return (
      <DashboardLayout title="Exchange">
        <div className="alert alert-error" role="alert">
          {error || 'This exchange could not be loaded.'}
        </div>

        <div className="row">
          <Button variant="ghost" onClick={() => load()}>
            Try again
          </Button>

          <Link className="btn btn-ghost" to="/dashboard">
            Back to dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const participants = group.participants || [];
  const restrictions = group.restrictions || [];

  const isOrganiser = group.myRole === 'ORGANISER';
  const hasDrawn = Boolean(group.hasDrawn);

  const canDraw =
    isOrganiser &&
    group.status === 'OPEN' &&
    participants.length >= 3 &&
    !hasDrawn;

  const canEditRestrictions =
    isOrganiser && !hasDrawn;

  const canInvite =
    group.status === 'DRAFT' ||
    group.status === 'OPEN';

  return (
    <DashboardLayout
      title={group.name}
      subtitle={group.description || 'Secret Santa exchange'}
      actions={
        <>
          <Link
            className="btn btn-ghost"
            to={`/groups/${groupId}/wishlist`}
          >
            My wishlist
          </Link>

          {hasDrawn && (
            <Link
              className="btn btn-primary"
              to={`/groups/${groupId}/assignment`}
            >
              My assignment
            </Link>
          )}
        </>
      }
    >
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {notice && (
        <div className="alert alert-success" role="status">
          {notice}
        </div>
      )}

      <section className="detail-head">
        <div className="row-between">
          <div className="row">
            <span className={getStatusClass(group.status)}>
              {STATUS_LABELS[group.status] || group.status}
            </span>

            <span className="badge badge-role">
              {isOrganiser
                ? 'You are the organiser'
                : 'You are a participant'}
            </span>
          </div>

          <span className="small muted">
            {group.giftingMode === 'ONLINE'
              ? 'Gifts are shipped'
              : 'Gifts are exchanged in person'}
          </span>
        </div>

        <dl className="detail-meta">
          <div>
            <dt>Budget</dt>
            <dd>{formatMoney(group.budget, group.currency)}</dd>
          </div>

          <div>
            <dt>Exchange date</dt>
            <dd>{formatDate(group.exchangeDate)}</dd>
          </div>

          <div>
            <dt>Reveal date</dt>
            <dd>{formatDate(group.revealDate)}</dd>
          </div>

          <div>
            <dt>Participants</dt>
            <dd>{participants.length}</dd>
          </div>
        </dl>
      </section>

      <div
        className="grid-2"
        style={{ alignItems: 'start' }}
      >
        <div className="stack">
          <section className="card">
            <h2 className="section-title">
              Participants ({participants.length})
            </h2>

            <MemberList
              participants={participants}
              myRole={group.myRole}
              hasDrawn={hasDrawn}
              currentUserId={user?.id}
              onRemove={isOrganiser ? handleRemove : undefined}
              busyId={busyMember}
            />
          </section>

          {isOrganiser && (
            <section className="card">
              <h2 className="section-title">
                Participant exclusions
              </h2>

              <p className="small muted">
                Choose two participants who should not be assigned
                to each other.
              </p>

              {restrictions.length === 0 ? (
                <p className="muted small">
                  No exclusions have been added.
                </p>
              ) : (
                <ul className="member-list">
                  {restrictions.map((item) => (
                    <li className="member-row" key={item.id}>
                      <span>
                        {item.participantAName}
                        {' × '}
                        {item.participantBName}
                      </span>

                      {canEditRestrictions && (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy !== ''}
                          onClick={() =>
                            handleRemoveRestriction(item.id)
                          }
                        >
                          Remove
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {canEditRestrictions && (
                <form
                  className="form"
                  onSubmit={handleAddRestriction}
                  style={{ marginTop: 16 }}
                >
                  <div className="form-row">
                    <div className="field">
                      <label htmlFor="restriction-a">
                        Participant
                      </label>

                      <select
                        id="restriction-a"
                        value={restriction.participantAId}
                        onChange={(event) =>
                          setRestriction((previous) => ({
                            ...previous,
                            participantAId: event.target.value,
                          }))
                        }
                      >
                        <option value="">Select...</option>

                        {participants.map((participant) => (
                          <option
                            key={participant.id}
                            value={participant.id}
                          >
                            {participant.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor="restriction-b">
                        Cannot draw
                      </label>

                      <select
                        id="restriction-b"
                        value={restriction.participantBId}
                        onChange={(event) =>
                          setRestriction((previous) => ({
                            ...previous,
                            participantBId: event.target.value,
                          }))
                        }
                      >
                        <option value="">Select...</option>

                        {participants.map((participant) => (
                          <option
                            key={participant.id}
                            value={participant.id}
                          >
                            {participant.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="ghost"
                    size="sm"
                    loading={busy === 'restriction'}
                    disabled={busy !== ''}
                  >
                    Add exclusion
                  </Button>
                </form>
              )}

              {hasDrawn && (
                <p className="small muted">
                  Exclusions are locked after the draw.
                </p>
              )}
            </section>
          )}
        </div>

        <div className="stack">
          {canInvite && (
            <section className="card">
              <h2 className="section-title">
                Invite people
              </h2>

              <InviteCode code={group.inviteCode} />

              <p className="small muted">
                Share this code with the people you want
                to invite to the exchange.
              </p>
            </section>
          )}

          <section className="card">
            <h2 className="section-title">Your part</h2>

            <div className="stack-sm">
              <Link
                className="btn btn-ghost btn-block"
                to={`/groups/${groupId}/wishlist`}
              >
                Edit my wishlist
              </Link>

              {hasDrawn && (
                <Link
                  className="btn btn-ghost btn-block"
                  to={`/groups/${groupId}/assignment`}
                >
                  Open my private assignment
                </Link>
              )}
            </div>

            <p className="small muted">
              Each participant can see only their own assignment.
            </p>
          </section>

          {isOrganiser && (
            <section className="card">
              <h2 className="section-title">
                Organiser controls
              </h2>

              <div className="stack-sm">
                <Button
                  onClick={handleDraw}
                  loading={busy === 'draw'}
                  disabled={!canDraw || busy !== ''}
                >
                  {hasDrawn ? 'Draw already run' : 'Run the draw'}
                </Button>

                <Button
                  variant="ghost"
                  onClick={handleReassign}
                  loading={busy === 'reassign'}
                  disabled={!hasDrawn || busy !== ''}
                >
                  Reassign after a dropout
                </Button>

                <Button
                  variant="ghost"
                  onClick={handleReveal}
                  loading={busy === 'reveal'}
                  disabled={
                    !hasDrawn ||
                    group.status === 'COMPLETED' ||
                    busy !== ''
                  }
                >
                  Reveal identities
                </Button>
              </div>

              <p className="small muted">
                {canDraw
                  ? 'At least three participants are required to run the draw.'
                  : hasDrawn
                    ? 'The draw has already been completed.'
                    : 'Add at least three participants before running the draw.'}
              </p>
            </section>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
