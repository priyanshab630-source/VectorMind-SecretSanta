import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import GroupShell from '../components/group/GroupShell.jsx';
import AddressSheet from '../components/group/AddressSheet.jsx';
import Button from '../components/common/Button.jsx';
import Loader from '../components/common/Loader.jsx';
import useAuth from '../hooks/useAuth.js';
import { PinIcon } from '../components/common/Icons.jsx';
import { createGroup, getGroup, updateGroup } from '../services/groupService.js';

const BUDGETS = ['No limit', 'Under ₹500', 'Under ₹2,000', 'Under ₹5,000'];
const NOTES = ['Let the gifting begin!', 'Good vibes and great gifts only!', 'Less guessing, more gifting!'];

function toLocalInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function GroupForm() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = Boolean(groupId);

  const [form, setForm] = useState({
    name: '',
    yourName: user?.name || '',
    exchangeDate: '',
    placeLabel: '',
    placeAddressId: null,
    budgetLabel: '',
    note: '',
  });
  const [customBudget, setCustomBudget] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [addressOpen, setAddressOpen] = useState(false);

  const load = useCallback(async () => {
    if (!isEdit) return;
    setLoading(true);
    try {
      const group = await getGroup(groupId);
      setForm({
        name: group.name || '',
        yourName: user?.name || '',
        exchangeDate: toLocalInput(group.exchangeDate),
        placeLabel: group.placeLabel || '',
        placeAddressId: group.placeAddressId || null,
        budgetLabel: group.budgetLabel || '',
        note: group.note || '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [groupId, isEdit, user]);

  useEffect(() => { load(); }, [load]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError('Give your group a name.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        exchangeDate: form.exchangeDate ? new Date(form.exchangeDate).toISOString() : null,
        placeLabel: form.placeLabel || null,
        placeAddressId: form.placeAddressId,
        budgetLabel: form.budgetLabel || null,
        note: form.note || null,
      };

      const group = isEdit
        ? await updateGroup(groupId, payload)
        : await createGroup({ ...payload, yourName: form.yourName.trim() });

      navigate(`/groups/${group.id}`, { replace: true, state: { created: !isEdit } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <GroupShell brand="Santa" backTo={isEdit ? `/groups/${groupId}` : '/groups'}>
      <h1 className="x-title">{isEdit ? 'Group Details' : 'New group'}</h1>

      {loading ? <Loader dark full label="Loading group…" /> : null}

      {!loading ? (
        <form className="x-form" onSubmit={handleSubmit}>
          {error ? <div className="alert dark-error">{error}</div> : null}

          <div className="x-field">
            <label htmlFor="group-name">Name your group</label>
            <input
              id="group-name"
              value={form.name}
              maxLength={50}
              onChange={(event) => update('name', event.target.value)}
              placeholder="eg. Office elves"
              required
            />
            <div className="x-counter">{form.name.length}/50</div>
          </div>

          {!isEdit ? (
            <div className="x-field">
              <label htmlFor="your-name">Enter your name</label>
              <input
                id="your-name"
                value={form.yourName}
                maxLength={50}
                onChange={(event) => update('yourName', event.target.value)}
                placeholder="Priyansha"
              />
              <div className="x-counter">{form.yourName.length}/50</div>
              <span className="x-hint">Full name, please! Help Santa identify you easily</span>
            </div>
          ) : null}

          <div className="x-field">
            <label htmlFor="exchange-date">Exchange date and time</label>
            <label className="pill-input" htmlFor="exchange-date">
              <input
                id="exchange-date"
                type="datetime-local"
                value={form.exchangeDate}
                onChange={(event) => update('exchangeDate', event.target.value)}
              />
              <span aria-hidden="true">✎</span>
            </label>
          </div>

          <div className="x-field">
            <label>
              Place for gift exchange <span className="opt">(Optional)</span>
            </label>
            <button type="button" className="select-like" onClick={() => setAddressOpen(true)}>
              <PinIcon width="18" height="18" />
              <span className={form.placeLabel ? '' : 'placeholder'}>
                {form.placeLabel || 'Select address'}
              </span>
              <span style={{ marginLeft: 'auto' }}>▾</span>
            </button>
          </div>

          <div className="x-field">
            <label>
              Gift budget <span className="opt">(Optional)</span>
            </label>
            <div className="chips">
              {BUDGETS.map((budget) => (
                <button
                  type="button"
                  key={budget}
                  className={form.budgetLabel === budget ? 'chip selected' : 'chip'}
                  onClick={() => update('budgetLabel', budget)}
                >
                  {budget}
                </button>
              ))}
              <button
                type="button"
                className={customBudget ? 'chip selected' : 'chip'}
                onClick={() => {
                  const value = window.prompt('Custom budget (₹)', customBudget.replace(/[^0-9]/g, ''));
                  if (value) {
                    setCustomBudget(`Under ₹${value}`);
                    update('budgetLabel', `Under ₹${value}`);
                  }
                }}
              >
                + Custom
              </button>
            </div>
          </div>

          <div className="x-field">
            <label htmlFor="group-note">
              A note for everyone <span className="opt">(Optional)</span>
            </label>
            <textarea
              id="group-note"
              value={form.note}
              onChange={(event) => update('note', event.target.value)}
              placeholder="We'll exchange gifts at the office."
            />
          </div>

          <div className="chips">
            {NOTES.map((suggestion) => (
              <button
                type="button"
                key={suggestion}
                className="suggest"
                onClick={() => update('note', suggestion)}
              >
                + {suggestion}
              </button>
            ))}
          </div>

          <Button type="submit" variant="santa" loading={saving}>
            {isEdit ? 'Save changes' : 'Create group'}
          </Button>
        </form>
      ) : null}

      <AddressSheet
        open={addressOpen}
        onClose={() => setAddressOpen(false)}
        selectedId={form.placeAddressId}
        onSelect={(address) => {
          update('placeLabel', address.label);
          update('placeAddressId', address.id);
        }}
      />
    </GroupShell>
  );
}
