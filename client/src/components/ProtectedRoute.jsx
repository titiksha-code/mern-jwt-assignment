import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Route guard supporting role-based access control via allowedRoles.
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="center-state">
        <div className="spinner" />
        <p>Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="page-container">
        <div className="card error-card">
          <h2>403 — Access Denied</h2>
          <p>
            Your account role is <strong>{user.role}</strong>. This page requires one of:{' '}
            <strong>{allowedRoles.join(', ')}</strong>.
          </p>
          <div className="btn-row" style={{ marginTop: '16px' }}>
            <Link to="/dashboard" className="btn btn-blue">
              Back to User Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

