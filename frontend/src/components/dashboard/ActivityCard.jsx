import { Link } from 'react-router-dom';

/**
 * Reusable dashboard activity card.
 *
 * Props:
 * icon - Activity icon
 * title - Main activity text
 * meta - Optional secondary text
 * to - Optional navigation destination
 * cta - Optional action label
 */
export default function ActivityCard({
  icon = '•',
  title,
  meta,
  to,
  cta,
}) {
  const content = (
    <>
      <span className="activity-icon" aria-hidden="true">
        {icon}
      </span>

      <span className="activity-body">
        <strong>{title}</strong>
        {meta && <span className="activity-meta">{meta}</span>}
      </span>

      {cta && <span className="activity-cta">{cta}</span>}
    </>
  );

  if (to) {
    return (
      <Link className="activity-card" to={to}>
        {content}
      </Link>
    );
  }

  return <div className="activity-card">{content}</div>;
}

