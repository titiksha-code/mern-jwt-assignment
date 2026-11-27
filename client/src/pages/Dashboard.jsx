import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import withAuth from '../hoc/withAuth';

function Dashboard() {
  const { user, token } = useAuth();

  return (
    <div className="page-container">
      <section className="banner banner-user">
        <h1>User Dashboard</h1>
        <p>Welcome, {user.name}!</p>
      </section>

      <section className="stats-grid-2">
        <div className="stat-card grad-blue">
          <div>
            <div className="stat-label">My Tasks</div>
            <div className="stat-value">5</div>
          </div>
          <span className="stat-icon">📋</span>
        </div>

        <div className="stat-card grad-green">
          <div>
            <div className="stat-label">Notifications</div>
            <div className="stat-value">3</div>
          </div>
          <span className="stat-icon">🔔</span>
        </div>
      </section>

      <section className="card">
        <h2>Your Information</h2>
        <div className="info-list">
          <div className="info-row">
            <span className="info-label">Name:</span>
            <span>{user.name}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Email:</span>
            <span>{user.email}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Role:</span>
            <span className={`role-badge role-${user.role}`}>{user.role}</span>
          </div>
          <div className="info-row">
            <span className="info-label">JWT Status:</span>
            <span className="muted">
              {token ? 'Stored in localStorage ("token") & attached by Axios' : 'Not stored'}
            </span>
          </div>
        </div>
      </section>

      <div className="level-callout callout-yellow">
        <strong>User Access Level:</strong> This page is wrapped with the{' '}
        <code>withAuth(Dashboard)</code> higher-order component for reusable authentication protection.
      </div>

      <div className="btn-row">
        <Link to="/sales" className="btn btn-green">
          Open Sales Aggregation (MongoDB)
        </Link>
        <Link to="/manager" className="btn btn-purple">
          Go to Manager Dashboard
        </Link>
        <Link to="/admin" className="btn btn-red">
          Go to Admin Dashboard
        </Link>
      </div>
    </div>
  );
}

export default withAuth(Dashboard);

