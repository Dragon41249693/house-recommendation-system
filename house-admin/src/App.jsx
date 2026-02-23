import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import ListingModeration from './pages/ListingModeration';
import LandlordVerification from './pages/LandlordVerification';
import UserManagement from './pages/UserManagement';
import ReportCenter from './pages/ReportCenter';
import Settings from './pages/Settings';
import AdminLogin from './pages/AdminLogin';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('admin_token');
  const role = localStorage.getItem('admin_role');
  const location = useLocation();

  if (!token || role !== 'admin') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<AdminLogin />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="listings" element={<ListingModeration />} />
        <Route path="landlords" element={<LandlordVerification />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="reports" element={<ReportCenter />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
