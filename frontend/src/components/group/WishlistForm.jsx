import Button from '../common/Button.jsx';
import { emptyWishlist } from '../../services/wishlistService.js';

const PRIORITIES = ['Must-have', 'Would love', 'Nice to have'];

export default function WishlistForm({
  wishlist,
  onChange,
  onSave,
  saving = false,
  error = '',
  notice = '',
}) {
  const defaults = emptyWishlist();

  const value = {
    ...defaults,
    ...wishlist,
    items: Array.isArray(wishlist?.items) ? wishlist.items : [],
    deliveryAddress: {
      ...defaults.deliveryAddress,
      ...(wishlist?.deliveryAddress || {}),
    },
  };

  function update(patch) {
    onChange({ ...value, ...patch });
  }

  function updateAddress(patch) {
    update({
      deliveryAddress: {
        ...value.deliveryAddress,
        ...patch,
      },
    });
  }

  function updateItem(index, patch) {
    const items = value.items.map((item, i) =>
      i === index ? { ...item, ...patch } : item
    );

    update({ items });
  }

  function addItem() {
    update({
      items: [
        ...value.items,
        {
          title: '',
          url: '',
          notes: '',
          priority: 'Would love',
        },
      ],
    });
  }

  function removeItem(index) {
    update({
      items: value.items.filter((_, i) => i !== index),
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSave(value);
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      <section className="stack-sm">
        <div className="row-between">
          <h2 className="section-title">Gift ideas</h2>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={saving}
            onClick={addItem}
          >
            + Add idea
          </Button>
        </div>

        {value.items.length === 0 && (
          <p className="muted small">
            Add a few gift ideas with links. Your Secret Santa can use
            these suggestions to choose a gift.
          </p>
        )}

        <div className="wishlist-items">
          {value.items.map((item, index) => (
            <div className="wishlist-item" key={item.id || index}>
              <div className="item-head">
                <span>Idea {index + 1}</span>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={saving}
                  onClick={() => removeItem(index)}
                >
                  Remove
                </Button>
              </div>

              <div className="field">
                <label htmlFor={`item-title-${index}`}>Gift / item</label>
                <input
                  id={`item-title-${index}`}
                  value={item.title || ''}
                  onChange={(e) =>
                    updateItem(index, { title: e.target.value })
                  }
                  placeholder="Wireless earbuds"
                  required
                  disabled={saving}
                />
              </div>

              <div className="form-row">
                <div className="field">
                  <label htmlFor={`item-url-${index}`}>Link (optional)</label>
                  <input
                    id={`item-url-${index}`}
                    type="url"
                    value={item.url || ''}
                    onChange={(e) =>
                      updateItem(index, { url: e.target.value })
                    }
                    placeholder="https://"
                    disabled={saving}
                  />
                </div>

                <div className="field">
                  <label htmlFor={`item-priority-${index}`}>Priority</label>
                  <select
                    id={`item-priority-${index}`}
                    value={item.priority || 'Would love'}
                    onChange={(e) =>
                      updateItem(index, { priority: e.target.value })
                    }
                    disabled={saving}
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor={`item-notes-${index}`}>Note</label>
                <input
                  id={`item-notes-${index}`}
                  value={item.notes || ''}
                  onChange={(e) =>
                    updateItem(index, { notes: e.target.value })
                  }
                  placeholder="Colour, size, where to buy"
                  disabled={saving}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="form-row">
        <div className="field">
          <label htmlFor="interests">Interests &amp; hobbies</label>
          <textarea
            id="interests"
            value={value.interests || ''}
            onChange={(e) => update({ interests: e.target.value })}
            placeholder="Reading, filter coffee, badminton"
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="sizes">Sizes &amp; preferences</label>
          <textarea
            id="sizes"
            value={value.sizes || ''}
            onChange={(e) => update({ sizes: e.target.value })}
            placeholder="Shirt M, shoe UK 7, no leather"
            disabled={saving}
          />
        </div>
      </section>

      <div className="field">
        <label htmlFor="wish-notes">Anything else</label>
        <textarea
          id="wish-notes"
          value={value.notes || ''}
          onChange={(e) => update({ notes: e.target.value })}
          placeholder="Things to avoid, gift-card ideas, etc."
          disabled={saving}
        />
      </div>

      <section className="stack-sm">
        <h2 className="section-title">Delivery address</h2>

        <p className="small muted">
          Your delivery details should only be accessible to your assigned
          giver, as enforced by the backend.
        </p>

        <div className="field">
          <label htmlFor="addr1">Address line 1</label>
          <input
            id="addr1"
            value={value.deliveryAddress.line1 || ''}
            onChange={(e) => updateAddress({ line1: e.target.value })}
            placeholder="House / flat, street"
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="addr2">Address line 2</label>
          <input
            id="addr2"
            value={value.deliveryAddress.line2 || ''}
            onChange={(e) => updateAddress({ line2: e.target.value })}
            placeholder="Landmark, area"
            disabled={saving}
          />
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="city">City</label>
            <input
              id="city"
              value={value.deliveryAddress.city || ''}
              onChange={(e) => updateAddress({ city: e.target.value })}
              disabled={saving}
            />
          </div>

          <div className="field">
            <label htmlFor="state">State</label>
            <input
              id="state"
              value={value.deliveryAddress.state || ''}
              onChange={(e) => updateAddress({ state: e.target.value })}
              disabled={saving}
            />
          </div>

          <div className="field">
            <label htmlFor="pincode">PIN code</label>
            <input
              id="pincode"
              inputMode="numeric"
              value={value.deliveryAddress.pincode || ''}
              onChange={(e) => updateAddress({ pincode: e.target.value })}
              disabled={saving}
            />
          </div>

          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              value={value.deliveryAddress.phone || ''}
              onChange={(e) => updateAddress({ phone: e.target.value })}
              disabled={saving}
            />
          </div>
        </div>
      </section>

      <div className="form-actions">
        <Button type="submit" loading={saving} disabled={saving}>
          Save wishlist
        </Button>
      </div>
    </form>
  );
}
