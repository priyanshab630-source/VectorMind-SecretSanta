import Button from '../common/Button.jsx';
import { emptyPreferences } from '../../services/preferencesService';

const PRIORITIES = ['Must-have', 'Would love', 'Nice to have'];

/** Gift preferences for one group - seen only by the assigned Secret Santa. */
export default function PreferencesForm({ preferences, onChange, onSave, saving, error, notice }) {
  const value = preferences || emptyPreferences();

  function update(patch) {
    onChange({ ...value, ...patch });
  }

  function updateItem(index, patch) {
    update({ items: value.items.map((item, i) => (i === index ? { ...item, ...patch } : item)) });
  }

  return (
    <form
      className="x-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(value);
      }}
    >
      {error ? <div className="alert dark-error">{error}</div> : null}
      {notice ? <div className="alert dark-success">{notice}</div> : null}

      <div>
        <div className="x-section-head" style={{ margin: '0 2px 10px' }}>
          <h3>Gift ideas</h3>
          <button
            type="button"
            className="x-btn-small"
            onClick={() =>
              update({ items: [...value.items, { title: '', url: '', notes: '', priority: 'Would love' }] })
            }
          >
            + Add idea
          </button>
        </div>

        {value.items.length === 0 ? (
          <p className="x-hint">Add a few ideas with links — your Santa sees this list, not your name.</p>
        ) : null}

        <div style={{ display: 'grid', gap: 10 }}>
          {value.items.map((item, index) => (
            <div className="x-card" key={item.id || index}>
              <div className="x-section-head" style={{ margin: '0 0 8px' }}>
                <h3 style={{ fontSize: '0.9rem' }}>Idea {index + 1}</h3>
                <button
                  type="button"
                  className="x-btn-small"
                  onClick={() => update({ items: value.items.filter((_, i) => i !== index) })}
                >
                  Remove
                </button>
              </div>

              <div className="x-field" style={{ marginBottom: 8 }}>
                <input
                  value={item.title}
                  onChange={(event) => updateItem(index, { title: event.target.value })}
                  placeholder="Wireless earbuds"
                  required
                />
              </div>

              <div className="x-field" style={{ marginBottom: 8 }}>
                <input
                  type="url"
                  value={item.url || ''}
                  onChange={(event) => updateItem(index, { url: event.target.value })}
                  placeholder="https://link-to-the-gift"
                />
              </div>

              <div className="x-field" style={{ marginBottom: 0 }}>
                <select
                  value={item.priority || 'Would love'}
                  onChange={(event) => updateItem(index, { priority: event.target.value })}
                >
                  {PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>{priority}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="x-field">
        <label htmlFor="sizes">Sizes &amp; preferences</label>
        <input
          id="sizes"
          value={value.sizes || ''}
          onChange={(event) => update({ sizes: event.target.value })}
          placeholder="Shirt M, shoe UK 7, no leather"
        />
      </div>

      <div className="x-field">
        <label htmlFor="avoid">Please avoid</label>
        <input
          id="avoid"
          value={value.avoid || ''}
          onChange={(event) => update({ avoid: event.target.value })}
          placeholder="Strong perfumes, dark chocolate"
        />
      </div>

      <div className="x-field">
        <label htmlFor="notes">A note for your Santa</label>
        <textarea
          id="notes"
          value={value.notes || ''}
          onChange={(event) => update({ notes: event.target.value })}
          placeholder="I'm collecting mugs from every city I visit."
        />
      </div>

      <Button type="submit" variant="santa" loading={saving}>
        Save preferences
      </Button>
    </form>
  );
}
