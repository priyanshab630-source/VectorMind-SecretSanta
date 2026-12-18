import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import { Logo } from '../common/Navbar.jsx';
import Footer from '../common/Footer.jsx';

export default function DashboardLayout({
  title,
  subtitle,
  actions,
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `side-link ${isActive ? 'active' : ''}`;

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo light />

        <nav className="side-nav" aria-label="Main navigation">
          <NavLink to="/dashboard" className={linkClass}>
            My groups
          </NavLink>

          <NavLink to="/groups/new" className={linkClass}>
            Create a group
          </NavLink>

          <NavLink to="/groups/join" className={linkClass}>
            Join a group
          </NavLink>
        </nav>

        <div className="side-user">
          <strong>{user?.name || 'User'}</strong>
          <span>{user?.email || ''}</span>

          <button
            type="button"
            className="side-signout"
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
      </aside>

      <div className="dashboard-content">
        <main className="app-main">
          {(title || subtitle || actions) && (
            <div className="page-head">
              <div>
                {title && <h1>{title}</h1>}
                {subtitle && <p>{subtitle}</p>}
              </div>

              {actions && (
                <div className="page-head-actions">
                  {actions}
                </div>
              )}
            </div>
          )}

          {children || <Outlet />}
        </main>

        <Footer />
      </div>
    </div>
  );
}
