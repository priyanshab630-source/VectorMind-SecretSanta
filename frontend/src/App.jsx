import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import useAuth from './hooks/useAuth.js';
import Home from './pages/Home.jsx';
import Groups from './pages/Groups.jsx';
import GroupForm from './pages/GroupForm.jsx';
import GroupDetails from './pages/GroupDetails.jsx';
import JoinGroup from './pages/JoinGroup.jsx';
import Preferences from './pages/Preferences.jsx';
import MyAssignment from './pages/MyAssignment.jsx';
import Addresses from './pages/Addresses.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/groups" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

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

      <Route element={<ProtectedRoute />}>
        <Route path="/groups" element={<Groups />} />
        <Route path="/groups/new" element={<GroupForm />} />
        <Route path="/groups/join" element={<JoinGroup />} />
        <Route path="/groups/:groupId" element={<GroupDetails />} />
        <Route path="/groups/:groupId/edit" element={<GroupForm />} />
        <Route path="/groups/:groupId/preferences" element={<Preferences />} />
        <Route path="/groups/:groupId/assignment" element={<MyAssignment />} />
        <Route path="/addresses" element={<Addresses />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
