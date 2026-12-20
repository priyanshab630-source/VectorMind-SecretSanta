import { useCallback, useEffect, useState } from 'react';
import Button from '../common/Button.jsx';
import Loader from '../common/Loader.jsx';
import {
  GIFT_STATUSES,
  GIFT_STATUS_LABELS,
  getMyAssignment,
  updateGiftStatus,
} from '../../services/assignmentService';
import {
  VOICE_LANGUAGES,
  createVoiceNote,
  getVoiceNote,
  voiceNoteSrc,
} from '../../services/voiceService';
import { MicSmallIcon } from '../common/Icons.jsx';

const revealKey = (groupId) => `amazon_santa.revealed.${groupId}`;

/**
 * Private reveal. Recipient data comes from /groups/:id/assignment/me only -
 * no other participant's pair is ever requested.
 */
export default function AssignmentReveal({ groupId, groupName }) {
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState({ giftStatus: 'NOT_STARTED', trackingNumber: '', giftNote: '' });
  const [voiceNote, setVoiceNote] = useState(null);
  const [voiceText, setVoiceText] = useState('');
  const [voiceLanguage, setVoiceLanguage] = useState('en-IN');
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [voiceNotice, setVoiceNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await getMyAssignment(groupId);
      setAssignment(data);
      setDraft({
        giftStatus: data.giftStatus || 'NOT_STARTED',
        trackingNumber: data.trackingNumber || '',
        giftNote: data.giftNote || '',
      });
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    try {
      setRevealed(window.sessionStorage.getItem(revealKey(groupId)) === '1');
    } catch {
      setRevealed(false);
    }
  }, [groupId]);

  function reveal() {
    setRevealed(true);
    try { window.sessionStorage.setItem(revealKey(groupId), '1'); } catch { /* session only */ }
  }

  async function saveStatus(event) {
    event.preventDefault();
    setSaving(true);
    setActionError('');
    setNotice('');
    try {
      const updated = await updateGiftStatus(groupId, draft);
      setAssignment((current) => ({ ...current, ...updated }));
      setNotice('Gift status updated.');
    } catch (error) {
      setActionError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function loadVoiceNote() {
    setVoiceBusy(true);
    setVoiceError('');
    try {
      setVoiceNote(await getVoiceNote(groupId));
    } catch (error) {
      setVoiceError(error.message);
    } finally {
      setVoiceBusy(false);
    }
  }

  async function saveVoiceNote(event) {
    event.preventDefault();
    setVoiceBusy(true);
    setVoiceError('');
    setVoiceNotice('');
    try {
      const note = await createVoiceNote(groupId, {
        text: voiceText.trim(),
        language: voiceLanguage,
      });
      setVoiceNote(note);
      setVoiceNotice('Voice note added. Your recipient can play it.');
      setVoiceText('');
    } catch (error) {
      setVoiceError(error.message);
    } finally {
      setVoiceBusy(false);
    }
  }

  if (loading) return <Loader dark full label="Opening your private card…" />;

  if (loadError) {
    return (
      <div className="x-card">
        <p className="x-hint">{loadError}</p>
        <Button variant="cream-outline" onClick={load}>Try again</Button>
      </div>
    );
  }

  if (!assignment || !assignment.recipient) {
    return (
      <div className="empty dark">
        <h3>No assignment yet</h3>
        <p>The organiser has not run the draw for {groupName || 'this group'} yet.</p>
      </div>
    );
  }

  const { recipient } = assignment;
  const wishlist = recipient.wishlist || { items: [] };
  const address = recipient.deliveryAddress;

  if (!revealed) {
    return (
      <div className="candy">
        <div className="candy-inner">
          <h2>Your Secret Santa card is ready</h2>
          <div className="eyebrow">Visible only to you</div>
          <div className="rule">✦</div>
          <p style={{ fontSize: '0.86rem', color: '#6b4b33', marginBottom: 14 }}>
            Open it somewhere private. Nobody else — not even the organiser — can see who you are
            gifting.
          </p>
          <Button variant="santa" onClick={reveal}>Reveal my recipient</Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="candy">
        <div className="candy-inner left">
          <div className="stamp-row" style={{ marginBottom: 10 }}>
            <span className="x-avatar" style={{ width: 46, height: 46, flexBasis: 46, fontSize: '1.05rem' }}>
              {recipient.name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('')}
            </span>
            <span className="stamp-text">
              <strong style={{ fontSize: '1.25rem' }}>{recipient.name}</strong>
              <span>You are their Secret Santa</span>
            </span>
          </div>

          <div className="rule">◆ ◆ ◆</div>

          <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1.05rem', marginBottom: 8 }}>
            Their wishlist
          </h3>

          {wishlist.items && wishlist.items.length ? (
            <div style={{ display: 'grid', gap: 8 }}>
              {wishlist.items.map((item, index) => (
                <div
                  key={item.id || index}
                  style={{ border: '1px solid #e0cfb2', borderRadius: 8, padding: 10, background: '#fffdf7' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: '0.92rem' }}>{item.title}</strong>
                    {item.priority ? (
                      <span style={{ fontSize: '0.66rem', color: '#8a6b4d' }}>{item.priority}</span>
                    ) : null}
                  </div>
                  {item.notes ? (
                    <div style={{ fontSize: '0.82rem', color: '#7b5c40' }}>{item.notes}</div>
                  ) : null}
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noreferrer noopener" style={{ fontSize: '0.8rem' }}>
                      Open link ↗
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.86rem', color: '#7b5c40' }}>They have not added gift ideas yet.</p>
          )}

          {wishlist.sizes || wishlist.avoid || wishlist.notes ? (
            <div style={{ display: 'grid', gap: 6, marginTop: 12, fontSize: '0.84rem', color: '#5d4330' }}>
              {wishlist.sizes ? <div><b>Sizes:</b> {wishlist.sizes}</div> : null}
              {wishlist.avoid ? <div><b>Avoid:</b> {wishlist.avoid}</div> : null}
              {wishlist.notes ? <div><b>Note:</b> {wishlist.notes}</div> : null}
            </div>
          ) : null}

          {address && (address.line || address.city) ? (
            <div style={{ marginTop: 12 }}>
              <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1rem', marginBottom: 4 }}>
                Delivery address
              </h3>
              <p style={{ fontSize: '0.84rem', color: '#5d4330', margin: 0 }}>
                {[address.line, address.city, address.pincode].filter(Boolean).join(', ')}
                {address.phone ? ` · ${address.phone}` : ''}
              </p>
              <p style={{ fontSize: '0.74rem', color: '#8a6b4d', margin: '4px 0 0' }}>
                Private to you as the assigned giver.
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <form className="x-card" onSubmit={saveStatus}>
        <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1.02rem', marginBottom: 10 }}>
          Gift tracking
        </h3>

        {actionError ? <div className="alert dark-error">{actionError}</div> : null}
        {notice ? <div className="alert dark-success">{notice}</div> : null}

        <div className="x-field" style={{ marginBottom: 10 }}>
          <label htmlFor="gift-status">Status</label>
          <select
            id="gift-status"
            value={draft.giftStatus}
            onChange={(event) => setDraft({ ...draft, giftStatus: event.target.value })}
          >
            {GIFT_STATUSES.map((status) => (
              <option key={status} value={status}>{GIFT_STATUS_LABELS[status]}</option>
            ))}
          </select>
        </div>

        <div className="x-field" style={{ marginBottom: 10 }}>
          <label htmlFor="tracking">Tracking number <span className="opt">(optional)</span></label>
          <input
            id="tracking"
            value={draft.trackingNumber}
            onChange={(event) => setDraft({ ...draft, trackingNumber: event.target.value })}
            placeholder="Courier AWB"
          />
        </div>

        <div className="x-field" style={{ marginBottom: 14 }}>
          <label htmlFor="gift-note">Private note to the organiser</label>
          <input
            id="gift-note"
            value={draft.giftNote}
            onChange={(event) => setDraft({ ...draft, giftNote: event.target.value })}
            placeholder="Bringing it to the party on the 24th"
          />
        </div>

        <Button type="submit" variant="cream-outline" loading={saving}>
          Update status
        </Button>
      </form>

      {draft.giftStatus === 'DELIVERED' ? (
        <section className="x-card voice-card">
          <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1.02rem', marginBottom: 4 }}>
            Voice note for {recipient.name.split(' ')[0]}
          </h3>
          <p className="x-hint" style={{ marginBottom: 12 }}>
            Say it out loud — Sarvam turns your words into a voice note your recipient can play.
          </p>

          {voiceError ? <div className="alert dark-error">{voiceError}</div> : null}
          {voiceNotice ? <div className="alert dark-success">{voiceNotice}</div> : null}

          {voiceNote ? (
            <div style={{ display: 'grid', gap: 10 }}>
              <audio controls preload="none" src={voiceNoteSrc(voiceNote)} style={{ width: '100%' }} />
              <p className="x-hint" style={{ margin: 0 }}>
                “{voiceNote.text}” · {voiceNote.language}
                {voiceNote.fromGiver ? ' · from your Secret Santa' : ''}
              </p>
              <button
                type="button"
                className="x-btn-small"
                onClick={() => setVoiceNote(null)}
              >
                Record another
              </button>
            </div>
          ) : (
            <form className="x-form" onSubmit={saveVoiceNote}>
              <div className="x-field">
                <label htmlFor="voice-text">What should it say?</label>
                <textarea
                  id="voice-text"
                  value={voiceText}
                  maxLength={600}
                  onChange={(event) => setVoiceText(event.target.value)}
                  placeholder="Merry Christmas! I hope this little gift makes you smile."
                  required
                />
                <div className="x-counter">{voiceText.length}/600</div>
              </div>

              <div className="x-field">
                <label htmlFor="voice-language">Language</label>
                <select
                  id="voice-language"
                  value={voiceLanguage}
                  onChange={(event) => setVoiceLanguage(event.target.value)}
                >
                  {VOICE_LANGUAGES.map((option) => (
                    <option key={option.code} value={option.code}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div className="row" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Button type="submit" variant="santa" loading={voiceBusy} disabled={!voiceText.trim()}>
                  <MicSmallIcon /> Add voice note
                </Button>

                {assignment.hasVoiceNote ? (
                  <Button
                    type="button"
                    variant="cream-outline"
                    loading={voiceBusy}
                    onClick={loadVoiceNote}
                  >
                    Play my saved note
                  </Button>
                ) : null}
              </div>
            </form>
          )}
        </section>
      ) : (
        <div className="x-note">
          Mark the gift as <b>Delivered</b> to record a voice note for your recipient.
        </div>
      )}
    </div>
  );
}
