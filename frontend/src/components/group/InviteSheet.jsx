import { useState } from 'react';
import Sheet from '../common/Sheet.jsx';
import Button from '../common/Button.jsx';

export default function InviteSheet({ open, onClose, group }) {
  const [copied, setCopied] = useState('');
  const code = group?.inviteCode || '';
  const link = `${window.location.origin}/groups/join?code=${encodeURIComponent(code)}`;

  async function copy(value, label) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(''), 2000);
    } catch (error) {
      console.warn('Clipboard blocked:', error.message);
      setCopied('failed');
      window.setTimeout(() => setCopied(''), 3000);
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Invite members" theme="dark">
      <p className="x-hint" style={{ marginTop: -6 }}>
        Anyone with this code can join once, with their own account.
      </p>

      <div
        style={{
          background: 'var(--x-cream)',
          borderRadius: 10,
          padding: '16px 14px',
          textAlign: 'center',
          margin: '14px 0',
        }}
      >
        <div style={{ fontSize: '0.7rem', color: '#8a6b4d', letterSpacing: '0.14em' }}>INVITE CODE</div>
        <div
          style={{
            fontFamily: 'monospace',
            fontSize: '1.7rem',
            letterSpacing: '0.22em',
            color: '#3c2313',
            fontWeight: 700,
          }}
        >
          {code || '—'}
        </div>
      </div>

      <div className="stack" style={{ display: 'grid', gap: 10 }}>
        <Button variant="santa" onClick={() => copy(code, 'code')}>
          {copied === 'code' ? 'Code copied' : 'Copy code'}
        </Button>
        <Button variant="cream-outline" onClick={() => copy(link, 'link')}>
          {copied === 'link' ? 'Link copied' : 'Copy invite link'}
        </Button>
      </div>

      <p className="x-hint" style={{ marginTop: 12, wordBreak: 'break-all' }}>
        {link}
      </p>

      {copied === 'failed' ? (
        <p className="x-hint">Your browser blocked clipboard access — select the code above to copy it.</p>
      ) : null}
    </Sheet>
  );
}
