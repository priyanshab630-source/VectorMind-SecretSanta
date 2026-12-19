import { initials } from './GroupCard.jsx';

export default function MemberList({ members = [], myRole, onRemove, busyId }) {
  const isAdmin = myRole === 'ADMIN';

  if (!members.length) {
    return <p className="x-hint">No members yet. Share the invite code to get started.</p>;
  }

  return (
    <div>
      {members.map((member) => (
        <div className="x-member" key={member.id}>
          <span className="x-avatar" aria-hidden="true">
            {initials(member.name)}
          </span>

          <span className="who">
            <strong>
              {member.name}
              {member.isMe ? ' (You)' : ''}
            </strong>
            <span>{member.role === 'ADMIN' ? 'Organiser' : 'Member'}</span>
          </span>

          {member.role === 'ADMIN' ? (
            <span className="x-badge">Admin</span>
          ) : isAdmin && onRemove ? (
            <button
              type="button"
              className="x-btn-small"
              onClick={() => onRemove(member)}
              disabled={busyId === member.id}
            >
              {busyId === member.id ? 'Removing…' : 'Remove'}
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}
