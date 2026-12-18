import { Link } from 'react-router-dom';
import Button from '../common/Button.jsx';

import {
  formatDate,
  formatMoney,
  STATUS_LABELS,
} from '../../utils/format.js';


export default function GroupCard({ group }) {
  const isDrawCompleted = group.status === 'DRAW_COMPLETED';

  const statusLabel =
    STATUS_LABELS[group.status] || group.status || 'Unknown';

  return (
    <article className={`group-row ${isDrawCompleted ? 'is-done' : ''}`}>
      <div className="group-row-main">
        <h3>{group.name}</h3>

        <p className="muted">
          {group.memberCount}{' '}
          {group.memberCount === 1 ? 'participant' : 'participants'}
          {' · '}
          Exchange on {formatDate(group.exchangeDate)}
          {' · '}
          Budget {formatMoney(group.budget)}
        </p>
      </div>

      <span
        className={`pill ${isDrawCompleted ? 'pill-gold' : 'pill-green'}`}
      >
        {statusLabel}
      </span>

      <div className="group-row-actions">
        {isDrawCompleted && (
          <Button
            to={`/groups/${group.groupId}/assignment`}
            size="sm"
          >
            See my person
          </Button>
        )}

        <Button
          to={`/groups/${group.groupId}`}
          variant="secondary"
          size="sm"
        >
          Open group
        </Button>
      </div>
    </article>
  );
}
