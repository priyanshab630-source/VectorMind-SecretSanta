import { Link } from 'react-router-dom';

import Navbar from '../components/common/Navbar.jsx';
import Footer from '../components/common/Footer.jsx';
import useAuth from '../hooks/useAuth.js';

export default function NotFound() {
  const { user } = useAuth();

  return (
    <div className="app-shell">
      <Navbar />

      <main className="app-main">
        <div className="empty-state">
          <h1>404 — Page not found</h1>

          <p>
            The page you're looking for doesn't exist, may have moved,
            or the link may be incorrect.
          </p>

          <Link
            className="btn btn-primary"
            to={user ? '/dashboard' : '/'}
          >
            {user ? 'Go to dashboard' : 'Go home'}
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
