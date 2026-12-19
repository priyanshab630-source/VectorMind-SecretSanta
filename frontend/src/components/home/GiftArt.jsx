/** Flat SVG illustrations for promos and product tiles - no image requests. */
export default function GiftArt({ variant = 'tree', className = '' }) {
  const common = { viewBox: '0 0 100 100', className, role: 'presentation' };

  switch (variant) {
    case 'tree':
      return (
        <svg {...common}>
          <path d="M50 8l16 22H34z" fill="#1f6b45" />
          <path d="M50 24l20 26H30z" fill="#22804f" />
          <path d="M50 42l24 30H26z" fill="#1b6b41" />
          <rect x="45" y="72" width="10" height="12" rx="2" fill="#7a4a22" />
          <circle cx="50" cy="12" r="4" fill="#f2c14e" />
          <circle cx="40" cy="34" r="2.4" fill="#e0563f" />
          <circle cx="62" cy="46" r="2.4" fill="#e0b23f" />
          <circle cx="46" cy="58" r="2.4" fill="#e0563f" />
        </svg>
      );
    case 'wreath':
      return (
        <svg {...common}>
          <circle cx="50" cy="54" r="30" fill="none" stroke="#1f6b45" strokeWidth="16" />
          <circle cx="50" cy="54" r="30" fill="none" stroke="#2b8a5a" strokeWidth="6" strokeDasharray="4 8" />
          <circle cx="30" cy="30" r="3" fill="#e0563f" />
          <circle cx="70" cy="32" r="3" fill="#e0b23f" />
          <circle cx="26" cy="62" r="3" fill="#e0b23f" />
          <path d="M50 84l-10-6 10-6 10 6z" fill="#a3241f" />
        </svg>
      );
    case 'cake':
      return (
        <svg {...common}>
          <rect x="20" y="52" width="60" height="30" rx="6" fill="#f3e3cf" />
          <rect x="20" y="52" width="60" height="10" rx="5" fill="#8b3a2b" />
          <rect x="26" y="38" width="48" height="16" rx="5" fill="#fdf6ea" />
          <rect x="26" y="38" width="48" height="6" rx="3" fill="#c94f3d" />
          <rect x="48" y="20" width="4" height="16" fill="#e8c46a" />
          <circle cx="50" cy="17" r="4" fill="#f2a03d" />
          <circle cx="34" cy="66" r="2" fill="#c94f3d" />
          <circle cx="66" cy="66" r="2" fill="#c94f3d" />
        </svg>
      );
    case 'hat':
      return (
        <svg {...common}>
          <path d="M50 16c10 8 16 26 18 42H32c2-16 8-34 18-42z" fill="#c0392b" />
          <rect x="26" y="56" width="48" height="12" rx="6" fill="#fdf6ea" />
          <circle cx="50" cy="14" r="6" fill="#fdf6ea" />
        </svg>
      );
    case 'hamper':
      return (
        <svg {...common}>
          <path d="M28 44h44l-6 34H34z" fill="#b07a3f" />
          <rect x="24" y="38" width="52" height="10" rx="4" fill="#8a5c2a" />
          <path d="M50 38V20" stroke="#8a5c2a" strokeWidth="4" fill="none" />
          <path d="M36 20h28" stroke="#8a5c2a" strokeWidth="4" fill="none" />
          <rect x="38" y="26" width="10" height="12" rx="2" fill="#c0392b" />
          <rect x="54" y="24" width="10" height="14" rx="2" fill="#2b8a5a" />
        </svg>
      );
    case 'bauble':
      return (
        <svg {...common}>
          <circle cx="50" cy="58" r="26" fill="#c0392b" />
          <ellipse cx="42" cy="48" rx="8" ry="10" fill="#e07a5f" opacity="0.6" />
          <rect x="45" y="24" width="10" height="8" rx="2" fill="#d9b45b" />
          <path d="M50 24V14" stroke="#d9b45b" strokeWidth="3" />
        </svg>
      );
    case 'candle':
      return (
        <svg {...common}>
          <rect x="36" y="40" width="28" height="40" rx="4" fill="#f3e3cf" />
          <rect x="36" y="40" width="28" height="8" rx="4" fill="#c94f3d" />
          <path d="M50 18c6 6 6 12 0 16-6-4-6-10 0-16z" fill="#f2a03d" />
          <path d="M50 26c2 3 2 6 0 8-2-2-2-5 0-8z" fill="#f7d070" />
          <rect x="46" y="34" width="8" height="6" fill="#7a4a22" />
        </svg>
      );
    case 'star':
      return (
        <svg {...common}>
          <path d="M50 12l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#e0b23f" />
        </svg>
      );
    case 'sock':
      return (
        <svg {...common}>
          <path d="M34 18h24v38c0 14-10 24-24 24-10 0-16-6-16-14 0-6 4-10 10-12V18z" fill="#c0392b" />
          <rect x="32" y="16" width="28" height="10" rx="4" fill="#fdf6ea" />
          <path d="M42 34h10M42 46h10" stroke="#fdf6ea" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="22" y="38" width="56" height="42" rx="4" fill="#c0392b" />
          <rect x="18" y="30" width="64" height="12" rx="4" fill="#a3241f" />
          <rect x="45" y="30" width="10" height="50" fill="#f2c14e" />
          <path d="M50 31c-6-12-18-9-14 0M50 31c6-12 18-9 14 0" fill="none" stroke="#f2c14e" strokeWidth="4" />
        </svg>
      );
  }
}
