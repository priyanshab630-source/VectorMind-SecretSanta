import { useState } from 'react';
import { HeartIcon } from '../common/Icons.jsx';
import GiftArt from './GiftArt.jsx';

const ITEMS = [
  { id: 's1', name: 'Mini Christmas Tree with Base', price: 399, mrp: 799, art: 'tree', badge: 'Trending' },
  { id: 's2', name: 'Santa Hats, Pack of 3', price: 149, mrp: 299, art: 'hat' },
  { id: 's3', name: 'Classic Plum Cake 500 g', price: 349, mrp: 450, art: 'cake' },
  { id: 's4', name: 'Baubles & Ornaments Set of 12', price: 249, mrp: 499, art: 'bauble' },
  { id: 's5', name: 'Scented Candle Gift Set', price: 299, mrp: 599, art: 'candle' },
];

export default function SeasonRail() {
  const [saved, setSaved] = useState([]);

  function toggle(id) {
    setSaved((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  return (
    <section className="season" aria-label="The season's best">
      <h2>The Season&apos;s Best</h2>

      <div className="rail">
        {ITEMS.map((item) => (
          <article className="rail-card" key={item.id}>
            <div className="rail-art">
              {item.badge ? <span className="rail-badge">{item.badge}</span> : null}
              <button
                type="button"
                className="rail-heart"
                aria-label={saved.includes(item.id) ? 'Remove from wishlist' : 'Save for later'}
                onClick={() => toggle(item.id)}
                style={saved.includes(item.id) ? { color: '#c0392b' } : undefined}
              >
                <HeartIcon />
              </button>
              <GiftArt variant={item.art} />
            </div>
            <div className="rail-info">
              <div className="rail-name">{item.name}</div>
              <div className="rail-price">
                ₹{item.price}
                <s>₹{item.mrp}</s>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
