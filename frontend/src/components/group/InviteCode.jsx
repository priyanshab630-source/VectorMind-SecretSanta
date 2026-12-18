import { useEffect, useRef, useState } from 'react';
import Button from '../common/Button.jsx';

export default function InviteCode({ code, canShare = true }) {
  const [copied, setCopied] = useState('');
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (!code) return null;

  const link = `${window.location.origin}/groups/join?code=${encodeURIComponent(code)}`;

  function showFeedback(label, duration = 2000) {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }

    setCopied(label);
    timeoutRef.current = window.setTimeout(() => {
      setCopied('');
      timeoutRef.current = null;
    }, duration);
  }

  async function copy(value, label) {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }

      await navigator.clipboard.writeText(value);
      showFeedback(label);
    } catch (error) {
      console.warn('Clipboard unavailable:', error);
      showFeedback('copy-failed', 3000);
    }
  }

  return (
    <div className="invite">
      <div className="invite-code">
        <strong>{code}</strong>

        <span className="spacer" />

        <Button
          variant="ghost"
          size="sm"
          onClick={() => copy(code, 'code')}
        >
          {copied === 'code' ? 'Copied!' : 'Copy code'}
        </Button>

        {canShare && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => copy(link, 'link')}
          >
            {copied === 'link' ? 'Copied!' : 'Copy invite link'}
          </Button>
        )}
      </div>

      {canShare && <span className="invite-link">{link}</span>}

      <span className="small muted" aria-live="polite">
        {copied === 'copy-failed'
          ? 'Clipboard access unavailable. Select the code or link and copy it manually.'
          : copied === 'code'
            ? 'Invite code copied.'
            : copied === 'link'
              ? 'Invite link copied.'
              : ''}
      </span>
    </div>
  );
}
