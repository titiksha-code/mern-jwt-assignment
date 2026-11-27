import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const roleLabel = user.role.charAt(0).toUpperCase() + user.role.slice(1);

  return (
    <header className="navbar">
      <div className="navbar-left">
        <Link to="/dashboard" className="navbar-brand">
          JWT Auth
        </Link>
        <nav className="navbar-links">
          <Link
            to="/dashboard"
            className={location.pathname === '/dashboard' ? 'nav-link active' : 'nav-link'}
          >
            Dashboard
          </Link>
          <Link
            to="/sales"
            className={location.pathname === '/sales' ? 'nav-link active' : 'nav-link'}
          >
            Sales Aggregation
          </Link>
          {(user.role === 'manager' || user.role === 'admin') && (
            <Link
              to="/manager"
              className={location.pathname === '/manager' ? 'nav-link active' : 'nav-link'}
            >
              Manager
            </Link>
          )}
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className={location.pathname === '/admin' ? 'nav-link active' : 'nav-link'}
            >
              Admin
            </Link>
          )}
        </nav>
      </div>

      <div className="navbar-right">
        <span className="welcome-text">
          Welcome, <strong>{user.name}</strong> ({roleLabel})
        </span>
        <button type="button" className="btn-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

