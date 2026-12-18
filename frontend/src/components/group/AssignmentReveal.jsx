import { useCallback, useEffect, useState } from 'react';
import Button from '../common/Button.jsx';
import Loader from '../common/Loader.jsx';

import {
  GIFT_STATUSES,
  GIFT_STATUS_LABELS,
  getMyAssignment,
  updateGiftStatus,
} from '../../services/assignmentService.js';

function revealKey(exchangeId) {
  return `ss_sorted.revealed.${exchangeId}`;
}

export default function AssignmentReveal({ exchangeId, exchangeName }) {
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  const [draft, setDraft] = useState({
    giftStatus: 'NOT_STARTED',
    trackingNumber: '',
    giftNote: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    setAssignment(null);

    try {
      const data = await getMyAssignment(exchangeId);

      setAssignment(data);
      setDraft({
        giftStatus: data.giftStatus || 'NOT_STARTED',
        trackingNumber: data.trackingNumber || '',
        giftNote: data.giftNote || '',
      });
    } catch (error) {
      setLoadError(error.message || 'Unable to load your assignment.');
    } finally {
      setLoading(false);
    }
  }, [exchangeId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    try {
      setRevealed(
        window.sessionStorage.getItem(revealKey(exchangeId)) === '1'
      );
    } catch {
      setRevealed(false);
    }
  }, [exchangeId]);

  function handleReveal() {
    setRevealed(true);

    try {
      window.sessionStorage.setItem(revealKey(exchangeId), '1');
    } catch {
      // Reveal remains available for this component session.
    }
  }

  function hideAgain() {
    setRevealed(false);

    try {
      window.sessionStorage.removeItem(revealKey(exchangeId));
    } catch {
      // Ignore storage errors.
    }
  }

  async function saveGiftStatus(event) {
    event.preventDefault();

    setSaving(true);
    setActionError('');
    setNotice('');

    try {
      const updated = await updateGiftStatus(exchangeId, draft);

      setAssignment((current) => ({
        ...current,
        ...updated,
      }));

      setNotice('Gift status updated successfully.');
    } catch (error) {
      setActionError(error.message || 'Unable to update gift status.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Loader label="Fetching your private assignment..." />;
  }

  if (loadError) {
    return (
      <div className="alert alert-info">
        {loadError}

        <div className="row" style={{ marginTop: 10 }}>
          <Button variant="ghost" size="sm" onClick={load}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (!assignment || !assignment.recipient) {
    return (
      <div className="empty-state">
        <h3>No assignment yet</h3>
        <p>
          The organiser has not completed the draw for{' '}
          {exchangeName || 'this exchange'} yet.
          Your recipient will appear here once the draw is complete.
        </p>
      </div>
    );
  }

  const { recipient } = assignment;
  const wishlist = recipient.wishlist || { items: [] };
  const address = recipient.deliveryAddress;

  if (!revealed) {
    return (
      <div className="reveal-locked">
        <h2>Your assignment is ready 🔒</h2>

        <p>
          Your recipient is visible only to you.
          Open your assignment when you are somewhere private.
        </p>

        <Button onClick={handleReveal}>
          Reveal my recipient
        </Button>
      </div>
    );
  }

  return (
    <div className="stack">
      <section className="reveal-open">
        <div className="reveal-recipient">
          <span className="avatar" aria-hidden="true">
            {recipient.name
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0])
              .join('')}
          </span>

          <div>
            <h2>{recipient.name}</h2>
            <p>You are their Secret Santa. Keep it secret!</p>
          </div>

          <span className="spacer" />

          <Button variant="ghost" size="sm" onClick={hideAgain}>
            Hide
          </Button>
        </div>

        {assignment.organiserName && (
          <p className="small muted">
            Organiser: {assignment.organiserName}
          </p>
        )}

        <h3 className="section-title">Their wishlist</h3>

        {wishlist.items?.length > 0 ? (
          <div className="wishlist-readonly">
            {wishlist.items.map((item, index) => (
              <div className="wish" key={item.id || index}>
                <div className="row-between">
                  <span className="wish-title">{item.title}</span>

                  {item.priority && (
                    <span className="badge">{item.priority}</span>
                  )}
                </div>

                {item.notes && (
                  <p className="wish-note">{item.notes}</p>
                )}

                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="small"
                  >
                    Open link ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">
            They have not added gift ideas yet.
          </p>
        )}

        {(wishlist.interests || wishlist.sizes || wishlist.notes) && (
          <dl className="detail-meta">
            {wishlist.interests && (
              <div>
                <dt>Interests</dt>
                <dd>{wishlist.interests}</dd>
              </div>
            )}

            {wishlist.sizes && (
              <div>
                <dt>Sizes</dt>
                <dd>{wishlist.sizes}</dd>
              </div>
            )}

            {wishlist.notes && (
              <div>
                <dt>Notes</dt>
                <dd>{wishlist.notes}</dd>
              </div>
            )}
          </dl>
        )}

        {address && (address.line1 || address.city) && (
          <div style={{ marginTop: 18 }}>
            <h3 className="section-title">Delivery address</h3>

            <p className="small">
              {[
                address.line1,
                address.line2,
                address.city,
                address.state,
                address.pincode,
              ]
                .filter(Boolean)
                .join(', ')}

              {address.phone ? ` · ${address.phone}` : ''}
            </p>

            <p className="small muted">
              This address is private. Use it only for delivering
              the gift.
            </p>
          </div>
        )}
      </section>

      <section className="card">
        <h3 className="section-title">Gift tracking</h3>

        {actionError && (
          <div className="alert alert-error">{actionError}</div>
        )}

        {notice && (
          <div className="alert alert-success">{notice}</div>
        )}

        <form className="form" onSubmit={saveGiftStatus}>
          <div className="form-row">
            <div className="field">
              <label htmlFor="gift-status">Status</label>

              <select
                id="gift-status"
                value={draft.giftStatus}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    giftStatus: e.target.value,
                  })
                }
                disabled={saving}
              >
                {GIFT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {GIFT_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="tracking">
                Tracking number (optional)
              </label>

              <input
                id="tracking"
                value={draft.trackingNumber}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    trackingNumber: e.target.value,
                  })
                }
                placeholder="Courier AWB"
                disabled={saving}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="gift-note">
              Private note to the organiser
            </label>

            <input
              id="gift-note"
              value={draft.giftNote}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  giftNote: e.target.value,
                })
              }
              placeholder="Bringing it to the party on the 24th"
              disabled={saving}
            />
          </div>

          <div className="form-actions">
            <Button type="submit" loading={saving}>
              Update status
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
