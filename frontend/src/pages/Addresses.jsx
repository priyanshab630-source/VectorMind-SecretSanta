import { useCallback, useEffect, useState } from 'react';
import AmazonLayout from '../components/common/AmazonLayout.jsx';
import Sheet from '../components/common/Sheet.jsx';
import Loader from '../components/common/Loader.jsx';
import Button from '../components/common/Button.jsx';
import { ChevronIcon, PinIcon, PlusIcon } from '../components/common/Icons.jsx';
import { createAddress, listAddresses } from '../services/addressService.js';

const EMPTY = { label: '', line: '', city: '', pincode: '', phone: '' };

export default function Addresses() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setAddresses(await listAddresses());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCreate(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      await createAddress({
        ...form,
        line: [form.line, form.city, form.pincode].filter(Boolean).join(', '),
      });
      setFormOpen(false);
      setForm(EMPTY);
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AmazonLayout>
      <div className="az-page-head">
        <div>
          <h1>Your addresses</h1>
          <p>Saved delivery locations for gifts and exchanges.</p>
        </div>
        <Button variant="yellow" onClick={() => setFormOpen(true)}>Add address</Button>
      </div>

      <div className="addr-list" style={{ marginBottom: 14 }}>
        <button type="button" className="addr-action" onClick={() => setFormOpen(true)}>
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
      </div>

      <div className="addr-label">Your saved addresses</div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {loading ? <Loader label="Loading addresses…" /> : null}

      {!loading && !error && addresses.length === 0 ? (
        <div className="empty">
          <h3>No saved addresses</h3>
          <p>Add one so your Secret Santa knows where to send the gift.</p>
        </div>
      ) : null}

      <div className="addr-grid">
        {addresses.map((address) => (
          <div className="addr-card" key={address.id}>
            <div className="addr-top">
              <span className="addr-pin">
                <PinIcon width="20" height="20" />
                {address.isDefault ? <span className="youre-here">You&apos;re here</span> : null}
              </span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span className="addr-title">{address.label}</span>
                <span className="addr-line" style={{ display: 'block' }}>{address.line}</span>
                <span className="addr-phone">Phone number: {address.phone}</span>
              </span>
            </div>
            <div className="addr-foot">
              <span>•••</span>
              <span>{address.lastOrdered ? `Last ordered ${address.lastOrdered}` : ''}</span>
            </div>
          </div>
        ))}
      </div>

      <Sheet open={formOpen} onClose={() => setFormOpen(false)} title="Add new address">
        <form onSubmit={handleCreate}>
          {formError ? <div className="alert alert-error">{formError}</div> : null}

          <div className="field">
            <label htmlFor="label">Label</label>
            <input
              id="label"
              value={form.label}
              onChange={(event) => setForm({ ...form, label: event.target.value })}
              placeholder="Home / Hostel / Office"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="line">Flat, building, street</label>
            <input
              id="line"
              value={form.line}
              onChange={(event) => setForm({ ...form, line: event.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="field">
              <label htmlFor="city">City</label>
              <input
                id="city"
                value={form.city}
                onChange={(event) => setForm({ ...form, city: event.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="pincode">PIN code</label>
              <input
                id="pincode"
                inputMode="numeric"
                value={form.pincode}
                onChange={(event) => setForm({ ...form, pincode: event.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="phone">Phone number</label>
            <input
              id="phone"
              inputMode="tel"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              placeholder="10-digit mobile"
            />
          </div>

          <Button type="submit" variant="yellow" block loading={saving}>Save address</Button>
        </form>
      </Sheet>
    </AmazonLayout>
  );
}
