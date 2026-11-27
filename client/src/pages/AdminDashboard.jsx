import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/admin');
      setAdminData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch protected admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  return (
    <div className="page-container">
      <section className="banner banner-admin">
        <h1>Admin Dashboard</h1>
        <p>Welcome, {user.name}! You have full system control.</p>
      </section>

      {actionMsg && <div className="alert alert-info">{actionMsg}</div>}

      {loading && (
        <div className="card center-state">
          <div className="spinner" />
          <p>Loading protected admin metrics from /api/admin...</p>
        </div>
      )}

      {!loading && error && (
        <div className="card">
          <div className="alert alert-error">{error}</div>
          <button type="button" className="btn btn-blue" onClick={loadAdminData}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && adminData && (
        <>
          <section className="stats-grid-4">
            <div className="stat-card border-blue">
              <div>
                <div className="stat-label">Total Users</div>
                <div className="stat-value">{adminData.stats.totalUsers}</div>
              </div>
              <span className="stat-icon">👤</span>
            </div>

            <div className="stat-card border-purple">
              <div>
                <div className="stat-label">Total Managers</div>
                <div className="stat-value">{adminData.stats.totalManagers}</div>
              </div>
              <span className="stat-icon">👥</span>
            </div>

            <div className="stat-card border-red">
              <div>
                <div className="stat-label">Total Admins</div>
                <div className="stat-value">{adminData.stats.totalAdmins}</div>
              </div>
              <span className="stat-icon">⚡</span>
            </div>

            <div className="stat-card border-green">
              <div>
                <div className="stat-label">System Health</div>
                <div className="stat-value text-green">{adminData.stats.systemHealth}</div>
              </div>
              <span className="stat-icon">✅</span>
            </div>
          </section>

          <section className="two-col">
            <div className="card">
              <h2>Admin Actions</h2>
              <button
                type="button"
                className="action-tile tile-blue"
                onClick={() =>
                  setActionMsg(`User directory active: ${adminData.stats.totalAccounts} total registered accounts.`)
                }
              >
                <strong>Manage Users</strong>
                <span>View registered user accounts ({adminData.stats.totalAccounts})</span>
              </button>
              <button
                type="button"
                className="action-tile tile-purple"
                onClick={() => setActionMsg('System settings verified: CORS & JWT expiration configured via env.')}
              >
                <strong>System Settings</strong>
                <span>Configure system preferences</span>
              </button>
              <button
                type="button"
                className="action-tile tile-green"
                onClick={() => setActionMsg('Protected route GET /api/admin authorized by protect + authorize("admin").')}
              >
                <strong>View Logs</strong>
                <span>Access system audit logs</span>
              </button>
              <button
                type="button"
                className="action-tile tile-red"
                onClick={() => setActionMsg('Security active: bcrypt password hashing + HS256 JWT verification.')}
              >
                <strong>Security Settings</strong>
                <span>Manage security configurations</span>
              </button>
            </div>

            <div className="card">
              <h2>Recent Admin Activities</h2>
              <ul className="activity-list">
                {adminData.recentActivities.map((act, index) => (
                  <li key={index}>
                    <div>{act.title}</div>
                    <small className="muted">{act.time}</small>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="card">
            <h2>Registered Users (from MongoDB)</h2>
            {adminData.users.length === 0 ? (
              <p className="muted">No users found in the database.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminData.users.map((item) => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>{item.email}</td>
                        <td>
                          <span className={`role-badge role-${item.role}`}>{item.role}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <section className="card">
        <h2>Admin Information</h2>
        <div className="info-inline">
          <div>
            Name: <strong>{user.name}</strong>
          </div>
          <div>
            Email: <strong>{user.email}</strong>
          </div>
          <div>
            Role: <span className={`role-badge role-${user.role}`}>{user.role}</span>
          </div>
        </div>
      </section>

      <div className="level-callout callout-red">
        <strong>Admin Access Level:</strong> Protected on both client (<code>{"<ProtectedRoute allowedRoles={['admin']}>"}</code>) and server (<code>{"protect, authorize('admin')"}</code>).
      </div>

      <div className="btn-row">
        <Link to="/dashboard" className="btn btn-blue">
          View User Dashboard
        </Link>
        <Link to="/manager" className="btn btn-purple">
          View Manager Dashboard
        </Link>
        <Link to="/sales" className="btn btn-green">
          View Sales Aggregation
        </Link>
      </div>
    </div>
  );
}

