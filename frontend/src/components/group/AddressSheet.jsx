import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sheet from '../common/Sheet.jsx';
import Loader from '../common/Loader.jsx';
import { ChevronIcon, PinIcon, PlusIcon, ShareIcon } from '../common/Icons.jsx';
import { listAddresses } from '../../services/addressService';

/**
 * Amazon-style "Select delivery location" sheet. Used to pick the place for a
 * gift exchange, and to review saved addresses.
 */
export default function AddressSheet({ open, onClose, selectedId, onSelect }) {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const list = await listAddresses();
        if (!cancelled) setAddresses(list);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [open]);

  function choose(address) {
    onSelect?.(address);
    onClose?.();
  }

  return (
    <Sheet open={open} onClose={onClose} title="Select delivery location">
      <div className="addr-list">
        <button type="button" className="addr-action" onClick={() => navigate('/addresses')}>
          <span className="lead"><PlusIcon /></span>
          <span className="grow">Add new address</span>
          <ChevronIcon className="chev" />
        </button>

        <button type="button" className="addr-action">
          <span className="lead" style={{ color: '#25d366' }} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="#25d366">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1-1.7-.6-3.4-2-4.6-3.7-.6-.9-1-1.8-1-2.5 0-.6.3-1.1.7-1.5.2-.2.4-.3.6-.3h.5c.2 0 .4 0 .5.4l.6 1.5c.1.2 0 .4-.1.5l-.4.5c-.1.1-.2.3-.1.5.3.6.9 1.3 1.5 1.7.5.3.9.5 1.1.6.2 0 .4 0 .5-.1l.5-.6c.1-.2.3-.2.5-.1l1.5.7c.2.1.3.2.3.4 0 .2 0 .8-.2 1z" />
            </svg>
          </span>
          <span className="grow">Request address from someone else</span>
          <ChevronIcon className="chev" />
        </button>

        <button type="button" className="addr-action">
          <span
            className="lead"
            aria-hidden="true"
            style={{
              background: '#c0392b',
              color: '#fff',
              borderRadius: 6,
              padding: '2px 4px',
              fontSize: '0.55rem',
              fontWeight: 700,
              letterSpacing: '-0.02em',
            }}
          >
            amazon
          </span>
          <span className="grow">Import your addresses from Amazon</span>
          <ChevronIcon className="chev" />
        </button>
      </div>

      <div className="addr-label">Your saved addresses</div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {loading ? <Loader label="Loading addresses…" /> : null}

      {!loading && !error && addresses.length === 0 ? (
        <p className="addr-line">No saved addresses yet. Add one to start gifting.</p>
      ) : null}

      <div className="addr-list">
        {addresses.map((address) => (
          <button
            type="button"
            key={address.id}
            className={address.id === selectedId ? 'addr-card selected' : 'addr-card'}
            onClick={() => choose(address)}
          >
            <span className="addr-top">
              <span className="addr-pin">
                <PinIcon width="20" height="20" />
                {address.isDefault ? <span className="youre-here">You&apos;re here</span> : null}
              </span>

              <span style={{ flex: 1, minWidth: 0 }}>
                <span className="addr-title">{address.label}</span>
                <span className="addr-line" style={{ display: 'block' }}>{address.line}</span>
                <span className="addr-phone">Phone number: {address.phone}</span>
              </span>
            </span>

            <span className="addr-foot">
              <span className="row" style={{ display: 'flex', gap: 10 }}>
                <span aria-hidden="true">•••</span>
                <ShareIcon />
              </span>
              <span>{address.lastOrdered ? `Last ordered ${address.lastOrdered}` : ''}</span>
            </span>
          </button>
        ))}
      </div>

      {addresses.length > 0 ? (
        <div className="addr-tip">
          <ShareIcon />
          <span>Now share your addresses with friends and family</span>
        </div>
      ) : null}
    </Sheet>
  );
}
