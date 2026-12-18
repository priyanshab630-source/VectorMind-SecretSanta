import Button from '../common/Button.jsx';

function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

/**
 * Displays exchange participants.
 * Only organisers can remove participants.
 * Assignment details are never displayed here.
 */
export default function MemberList({
  participants = [],
  myRole,
  currentUserId,
  hasDrawn = false,
  onRemove,
  busyId = null,
}) {
  const isOrganiser = myRole === 'ORGANISER';

  if (!participants.length) {
    return (
      <p className="muted">
        No participants yet. Share the invite code to get started.
      </p>
    );
  }

  return (
    <ul className="member-list">
      {participants.map((participant) => {
        const isCurrentUser =
          participant.userId === currentUserId;

        const isParticipantOrganiser =
          participant.role === 'ORGANISER';

        return (
          <li className="member-row" key={participant.userId}>
            <span className="avatar" aria-hidden="true">
              {initials(participant.name)}
            </span>

            <span className="member-details">
              <span className="member-name">
                {participant.name || 'Unnamed participant'}
                {isCurrentUser ? ' (you)' : ''}
              </span>

              <span className="member-sub">
                {isParticipantOrganiser ? 'Organiser · ' : ''}
                {participant.hasSubmittedWishlist
                  ? 'Wishlist submitted'
                  : 'Wishlist pending'}
              </span>
            </span>

            <span className="spacer" />

            {isOrganiser &&
              !isParticipantOrganiser &&
              !isCurrentUser &&
              onRemove && (
                <Button
                  variant="danger"
                  size="sm"
                  loading={busyId === participant.userId}
                  disabled={hasDrawn}
                  onClick={() => onRemove(participant)}
                >
                  Remove
                </Button>
              )}
          </li>
        );
      })}

      {hasDrawn && (
        <li className="small muted">
          Assignments already exist. Removing a participant may require
          a carefully validated re-draw to avoid invalidating gifts
          already dispatched.
        </li>
      )}
    </ul>
  );
}
