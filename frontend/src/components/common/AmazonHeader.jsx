import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import { CartIcon, MicIcon, SearchIcon, Smile } from './Icons.jsx';

const CATEGORIES = ['All', 'Winter', 'Electronics', 'Beauty', 'Pharmacy'];

export default function AmazonHeader({ location = 'Varanasi 221005' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const firstName = (user?.name || '').split(' ')[0];

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="az-header">
      <div className="az-top">
        <Link to="/" className="az-logo" aria-label="Amazon Santa home">
          <span>amazon</span>
          <Smile />
        </Link>

        <Link to="/addresses" className="az-loc">
          Deliver to {firstName || 'you'}
          <b>{location}</b>
        </Link>

        <form className="az-search" onSubmit={(event) => event.preventDefault()} role="search">
          <input
            type="search"
            placeholder="Search for gifts, cakes, decor and more"
            aria-label="Search Amazon Santa"
          />
          <button type="button" className="icon-btn" aria-label="Search by voice">
            <MicIcon />
          </button>
          <button type="submit" className="search-go" aria-label="Search">
            <SearchIcon />
          </button>
        </form>

        {user ? (
          <div className="az-account">
            <Link to="/groups" className="az-account-link">
              Hello, {firstName || 'there'}
              <b>Account &amp; Groups</b>
            </Link>
            <button type="button" className="az-account-link as-button" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        ) : (
          <div className="az-account">
            <Link to="/login" className="az-account-link">
              Hello, sign in
              <b>Account &amp; Groups</b>
            </Link>
          </div>
        )}

        <Link to="/groups" className="az-cart" aria-label="Your groups">
          <CartIcon />
          <span className="az-cart-count">2</span>
        </Link>
      </div>

      <nav className="az-subnav" aria-label="Categories">
        {CATEGORIES.map((category, index) => (
          <a
            key={category}
            href="#top"
            className={index === 0 ? 'az-chip active' : 'az-chip'}
          >
            {category}
          </a>
        ))}
        <NavLink to="/groups" className="az-chip">
          Secret Santa
        </NavLink>
        <NavLink to="/addresses" className="az-chip">
          Addresses
        </NavLink>
      </nav>
    </header>
  );
}
