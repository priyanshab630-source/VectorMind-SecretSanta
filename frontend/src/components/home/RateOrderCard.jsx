import { useState } from 'react';
import { StarIcon } from '../common/Icons.jsx';

export default function RateOrderCard() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <div className="rate-card">
      <span className="rate-star" aria-hidden="true">
        <StarIcon />
      </span>
      <span className="txt">
        <strong>Rate your order experience</strong>
        <span>Modern Wow Pav +2 more items</span>
      </span>
      <button type="button" className="rate-btn">RATE</button>
      <button type="button" className="rate-close" aria-label="Dismiss" onClick={() => setVisible(false)}>
        ×
      </button>
    </div>
  );
}
