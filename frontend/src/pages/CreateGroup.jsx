import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import Button from '../components/common/Button.jsx';
import { createExchange } from '../services/groupService.js';

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'];

function localISODate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

const initialForm = {
  name: '',
  description: '',
  budget: '500',
  currency: 'INR',
  exchangeDate: localISODate(14),
  revealDate: localISODate(16),
  giftingMode: 'IN_PERSON',
};

export default function CreateGroup() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const budget = Number(form.budget);

    if (!form.name.trim()) {
      setError('Please enter an exchange name.');
      return;
    }

    if (!Number.isFinite(budget) || budget <= 0) {
      setError('Please enter a valid budget greater than zero.');
      return;
    }

    if (!form.exchangeDate || form.exchangeDate < localISODate()) {
      setError('The exchange date cannot be in the past.');
      return;
    }

    if (!form.revealDate || form.revealDate < form.exchangeDate) {
      setError('The reveal date must be on or after the exchange date.');
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      budget,
    };

    try {
      setSaving(true);

      const exchange = await createExchange(payload);

      if (!exchange?.id) {
        throw new Error('The exchange was created, but no exchange ID was returned.');
      }

      navigate(`/groups/${exchange.id}`, {
        state: { justCreated: true },
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        'Could not create the exchange. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout
      title="Create an exchange"
      subtitle="Set up your Secret Santa event and invite your friends."
    >
      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Exchange name</label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Office Secret Santa 2026"
            maxLength={80}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Add a message or some details for participants."
            rows={3}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="budget">Gift budget</label>
            <input
              id="budget"
              name="budget"
              type="number"
              min="1"
              step="0.01"
              value={form.budget}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="currency">Currency</label>
            <select
              id="currency"
              name="currency"
              value={form.currency}
              onChange={handleChange}
            >
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="giftingMode">Gifting mode</label>
          <select
            id="giftingMode"
            name="giftingMode"
            value={form.giftingMode}
            onChange={handleChange}
          >
            <option value="IN_PERSON">In person</option>
            <option value="ONLINE">Online delivery</option>
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="exchangeDate">Exchange date</label>
            <input
              id="exchangeDate"
              name="exchangeDate"
              type="date"
              min={localISODate()}
              value={form.exchangeDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="revealDate">Reveal date</label>
            <input
              id="revealDate"
              name="revealDate"
              type="date"
              min={form.exchangeDate}
              value={form.revealDate}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="form-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/dashboard')}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button type="submit" loading={saving} disabled={saving}>
            Create exchange
          </Button>
        </div>
      </form>
    </DashboardLayout>
  );
}
