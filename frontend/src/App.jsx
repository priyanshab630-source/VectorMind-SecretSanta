
import { Navigate, Route, Routes } from 'react-router-dom';

import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import Loader from './components/common/Loader.jsx';
import useAuth from './hooks/useAuth.js';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CreateGroup from './pages/CreateGroup.jsx';
import JoinGroup from './pages/JoinGroup.jsx';
import GroupDetails from './pages/GroupDetails.jsx';
import Wishlist from './pages/Wishlist.jsx';
import MyAssignment from './pages/MyAssignment.jsx';
import NotFound from './pages/NotFound.jsx';

/**
 * Prevent authenticated users from accessing login/register pages.
 */
function PublicOnly({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader fullPage label="Checking your session..." />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Landing />} />

      <Route
        path="/login"
        element={
          <PublicOnly>
            <Login />
          </PublicOnly>
        }
      />

      <Route
        path="/register"
        element={
          <PublicOnly>
            <Register />
          </PublicOnly>
        }
      />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/groups/new" element={<CreateGroup />} />

        <Route path="/groups/join" element={<JoinGroup />} />

        <Route path="/groups/:groupId" element={<GroupDetails />} />

        <Route
          path="/groups/:groupId/wishlist"
          element={<Wishlist />}
        />

        <Route
          path="/groups/:groupId/assignment"
          element={<MyAssignment />}
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
