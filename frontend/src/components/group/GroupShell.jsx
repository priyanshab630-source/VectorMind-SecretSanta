import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackIcon, HelpIcon, SoundIcon, SoundOffIcon } from '../common/Icons.jsx';
import { isSoundSupported, playChristmasChime } from '../../lib/christmasSound.js';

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
  const [soundOn, setSoundOn] = useState(false);
  const stopRef = useRef(null);
  const supported = isSoundSupported();

  const stopSound = useCallback(() => {
    if (stopRef.current) {
      stopRef.current();
      stopRef.current = null;
    }
  }, []);

  // Stop the chime when leaving the screen.
  useEffect(() => () => stopSound(), [stopSound]);

  function toggleSound() {
    if (soundOn) {
      stopSound();
      setSoundOn(false);
      return;
    }
    const stop = playChristmasChime();
    if (!stop) return;
    stopRef.current = stop;
    setSoundOn(true);
    // The melody is ~2.5s; flip the icon back when it finishes.
    window.setTimeout(() => {
      stopRef.current = null;
      setSoundOn(false);
    }, 3200);
  }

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

        <button
          type="button"
          className="x-round ghost"
          aria-label={soundOn ? 'Stop the Christmas chime' : 'Play a Christmas chime'}
          aria-pressed={soundOn}
          title={supported ? 'Play a Christmas chime' : 'Audio is not available in this browser'}
          onClick={toggleSound}
          disabled={!supported}
        >
          {soundOn ? <SoundIcon /> : <SoundOffIcon />}
        </button>
        <button type="button" className="x-round ghost" aria-label="Help">
          <HelpIcon />
        </button>
      </div>

      <div className="x-content">{children}</div>
    </div>
  );
}
