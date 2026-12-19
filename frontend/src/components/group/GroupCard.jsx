import { Link } from 'react-router-dom';
import Button from '../common/Button.jsx';

export function formatDateTime(value) {
  if (!value) return 'Date to be decided';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const day = date.getDate();
  const month = date.toLocaleDateString('en-IN', { month: 'short' });
  const time = date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${day} ${month}, ${time}`;
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

/** Cream card with the red-white-green candy stripe border. */
export default function GroupCard({ group, onInvite, asLink = true }) {
  const members = group.members || [];
  const missing = Math.max(0, (group.minMembers || 3) - members.length);
  const isAdmin = group.myRole === 'ADMIN';
  const joined = members.find((member) => member.isMe) || members[0];

  const inner = (
    <div className="candy-inner">
      <h2>{group.name}</h2>
      <div className="eyebrow">{isAdmin ? 'Created by you' : 'You are a member'}</div>

      <div className="meta">
        <span>{formatDateTime(group.exchangeDate)}</span>
        <span className="dot" />
        <span className="avatar-chip">{initials(joined?.name || 'Y')}</span>
        <span>You joined</span>
      </div>

      {missing > 0 ? (
        <>
          <div className="rule">◆ ◆ ◆</div>
          <div className="stamp-row">
            <div className="stamp">
              <div className="stamp-inner">
                <div className="lbl">NEED</div>
                <div className="num">{missing}</div>
                <div className="foot">more</div>
              </div>
            </div>
            <div className="stamp-text">
              <strong>Invite more members</strong>
              <span>You&apos;ll need at least {group.minMembers || 3} members to play</span>
            </div>
          </div>
        </>
      ) : null}

      {onInvite ? (
        <Button variant="santa" onClick={onInvite} style={{ marginTop: 6 }}>
          Invite members
        </Button>
      ) : null}

      {asLink ? (
        <Link to={`/groups/${group.id}`} className="x-link" style={{ color: '#8a3b2a', marginTop: 6 }}>
          View group details ›
        </Link>
      ) : null}
    </div>
  );

  return <div className="candy">{inner}</div>;
}
