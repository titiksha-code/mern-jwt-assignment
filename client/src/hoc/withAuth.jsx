import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Higher-Order Component (HOC) that wraps a component with reusable authentication logic.
 * Usage: const PrivateComponent = withAuth(MyComponent);
 */
const withAuth = (WrappedComponent) => {
  function AuthenticatedComponent(props) {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
      return (
        <div className="center-state">
          <div className="spinner" />
          <p>Checking authentication...</p>
        </div>
      );
    }

    if (!isAuthenticated) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <WrappedComponent {...props} />;
  }

  AuthenticatedComponent.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
  return AuthenticatedComponent;
};

export default withAuth;

