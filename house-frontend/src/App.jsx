import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Dashboard from './pages/Dashboard';
import LandlordDashboard from './pages/LandlordDashboard';
import VerificationPortal from './pages/VerificationPortal';
import ListingVerification from './pages/ListingVerification';
import { SearchProvider } from './context/SearchContext';
import MiaChatbot from './components/MiaChatbot';

// Simple Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    return <Navigate to="/search" replace />;
  }

  return children;
};

function App() {
  return (
    <SearchProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route element={<Layout />}>
            <Route
              path="/search"
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/upload"
              element={
                <ProtectedRoute allowedRoles={['landlord', 'admin']}>
                  <Navigate to="/dashboard/landlord?tab=add" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/verify"
              element={
                <ProtectedRoute allowedRoles={['landlord']}>
                  <VerificationPortal />
                </ProtectedRoute>
              }
            />
            <Route
              path="/verify/listing/:id"
              element={
                <ProtectedRoute allowedRoles={['landlord']}>
                  <ListingVerification />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['landlord', 'admin']}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/landlord"
              element={
                <ProtectedRoute allowedRoles={['landlord']}>
                  <LandlordDashboard />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
        <MiaChatbot />
      </BrowserRouter>
    </SearchProvider>
  );
}

export default App;
