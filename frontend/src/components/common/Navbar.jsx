import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import Button from './Button.jsx';

export function Logo({ light = false, to = '/' }) {
  return (
    <Link
      to={to}
      className={`logo ${light ? 'logo-light' : ''}`}
      aria-label="Secret Santa, Sorted home"
    >
      <svg
        className="brand-mark"
        viewBox="0 0 24 24"
        width="28"
        height="28"
        aria-hidden="true"
      >
        <rect x="3" y="10" width="18" height="11" rx="2" fill="#c1121f" />
        <rect x="2" y="6.5" width="20" height="4.5" rx="1.5" fill="#9b0f19" />
        <rect x="10.5" y="6.5" width="3" height="14.5" fill="#fff" />
        <path
          d="M12 7c-2-4.5-8-3.5-6.5 0M12 7c2-4.5 8-3.5 6.5 0"
          fill="none"
          stroke="#14532d"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>

      <span>
        Secret Santa, <strong>Sorted</strong>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Logo to={user ? '/dashboard' : '/'} />

        <nav className="navbar-links" aria-label="Main navigation">
          {user ? (
            <>
              <NavLink to="/dashboard">Dashboard</NavLink>
              <NavLink to="/groups/new">New exchange</NavLink>
              <NavLink to="/groups/join">Join</NavLink>

              <span className="navbar-user">
                {user.name}
              </span>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
              >
                Log out
              </Button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>

              <Button to="/register" size="sm">
                Get started
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}