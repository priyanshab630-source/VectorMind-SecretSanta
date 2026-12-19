import GiftArt from './GiftArt.jsx';

const CARDS = [
  {
    key: 'decor',
    tall: true,
    title: 'Christmas Decor Trees Starting at ₹69',
    strike: '₹499',
    price: '₹69',
    caption: 'Wreath',
    art: 'wreath',
  },
  { key: 'cakes', pill: 'Starting at ₹59', title: 'Cakes & Chocolates', art: 'cake' },
  { key: 'kids', pill: 'Up to 70% OFF', title: 'Kids Corner', art: 'hat' },
  { key: 'gifting', pill: 'Up to 70% OFF', title: 'Gifting Specials', art: 'hamper' },
  { key: 'party', pill: 'Up to 60% OFF', title: 'Party Essentials', art: 'candle' },
];

export default function PromoGrid() {
  return (
    <section className="promo-wrap" aria-label="Christmas offers">
      <div className="promo-grid">
        {CARDS.map((card) => (
          <article className={card.tall ? 'promo-card tall' : 'promo-card'} key={card.key}>
            {card.pill ? <span className="promo-pill">{card.pill}</span> : null}
            <h3 className="promo-title">{card.title}</h3>

            {card.tall ? (
              <div className="promo-price">
                <s>{card.strike}</s>
                <span className="big">{card.price}</span>
                <div style={{ marginTop: 6 }}>{card.caption}</div>
              </div>
            ) : null}

            <div className="promo-art">
              <GiftArt variant={card.art} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
