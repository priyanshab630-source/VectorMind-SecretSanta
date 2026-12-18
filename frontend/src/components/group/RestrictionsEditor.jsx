
import { useEffect, useState } from 'react';
import Button from '../common/Button.jsx';

export default function RestrictionsEditor({
  members = [],
  pairs = [],
  onSave,
  saving = false,
}) {
  const [list, setList] = useState(pairs);
  const [a, setA] = useState('');
  const [b, setB] = useState('');

  // Keep local state synchronized when restrictions are loaded or refreshed.
  useEffect(() => {
    setList(pairs);
  }, [pairs]);

  function nameOf(id) {
    return members.find((member) => member.userId === id)?.name || 'Unknown';
  }

  function exists(x, y) {
    return list.some(
      (pair) =>
        (pair.userA === x && pair.userB === y) ||
        (pair.userA === y && pair.userB === x)
    );
  }

  const canAdd =
    a &&
    b &&
    a !== b &&
    !exists(a, b) &&
    members.some((member) => member.userId === a) &&
    members.some((member) => member.userId === b);

  function addPair() {
    if (!canAdd) return;

    setList((current) => [
      ...current,
      { userA: a, userB: b },
    ]);

    setA('');
    setB('');
  }

  function removePair(pairToRemove) {
    setList((current) =>
      current.filter((pair) => pair !== pairToRemove)
    );
  }

  return (
    <div className="stack">
      <p className="muted">
        Select two people who should not be matched with each other,
        such as partners or housemates. Restrictions work both ways.
      </p>

      <div className="pair-row">
        <select
          aria-label="First person"
          value={a}
          onChange={(e) => setA(e.target.value)}
          disabled={saving}
        >
          <option value="">First person</option>
          {members.map((member) => (
            <option key={member.userId} value={member.userId}>
              {member.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Second person"
          value={b}
          onChange={(e) => setB(e.target.value)}
          disabled={saving}
        >
          <option value="">Second person</option>
          {members.map((member) => (
            <option key={member.userId} value={member.userId}>
              {member.name}
            </option>
          ))}
        </select>

        <Button
          type="button"
          variant="secondary"
          disabled={!canAdd || saving}
          onClick={addPair}
        >
          Add pair
        </Button>
      </div>

      {list.length > 0 ? (
        <ul className="pairs">
          {list.map((pair, index) => (
            <li key={`${pair.userA}-${pair.userB}-${index}`}>
              <span>
                {nameOf(pair.userA)} and {nameOf(pair.userB)}
              </span>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={saving}
                onClick={() => removePair(pair)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="small muted">No restrictions added yet.</p>
      )}

      <Button
        type="button"
        loading={saving}
        disabled={saving}
        onClick={() => onSave(list)}
      >
        Save restrictions
      </Button>
    </div>
  );
}
