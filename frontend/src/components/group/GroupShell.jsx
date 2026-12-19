import { useNavigate } from 'react-router-dom';
import { BackIcon, HelpIcon, SoundIcon } from '../common/Icons.jsx';

const BAUBLES = [
  { left: '18%', top: 46, color: 'radial-gradient(circle at 35% 30%, #f6e6bf, #c0392b)' },
  { left: '47%', top: 66, color: 'radial-gradient(circle at 35% 30%, #f6e6bf, #1e5b3a)' },
  { left: '74%', top: 40, color: 'radial-gradient(circle at 35% 30%, #fff3cf, #d9b45b)' },
];

/**
 * Deep-green Christmas shell used by every group screen:
 * garland + baubles + snow, round gold buttons, centred content column.
 */
export default function GroupShell({ children, brand = 'Santa', onBack, backTo }) {
  const navigate = useNavigate();

  function handleBack() {
    if (onBack) {
      onBack();
      return;
    }
    if (backTo) {
      navigate(backTo);
      return;
    }
    navigate(-1);
  }

  return (
    <div className="x-shell">
      <div className="x-decor" aria-hidden="true">
        <div className="garland" />
        {BAUBLES.map((bauble) => (
          <span
            key={bauble.left}
            className="bauble"
            style={{ left: bauble.left, top: bauble.top, background: bauble.color }}
          />
        ))}
        <div className="snow" />
      </div>

      <div className="x-topbar">
        <button type="button" className="x-round" onClick={handleBack} aria-label="Go back">
          <BackIcon />
        </button>

        <span className="x-brand">
          amazon <b>{brand}</b>
        </span>

        <button type="button" className="x-round ghost" aria-label="Sound">
          <SoundIcon />
        </button>
        <button type="button" className="x-round ghost" aria-label="Help">
          <HelpIcon />
        </button>
      </div>

      <div className="x-content">{children}</div>
    </div>
  );
}
