import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ManagerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchManagerData = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get('/admin/manager');
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load manager dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchManagerData();
  }, []);

  return (
    <div className="page-container">
      <section className="banner banner-manager">
        <h1>Manager Dashboard</h1>
        <p>Welcome, {user.name}! Manage your team efficiently.</p>
      </section>

      {loading && (
        <div className="card center-state">
          <div className="spinner" />
          <p>Loading manager metrics...</p>
        </div>
      )}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && data && (
        <>
          <section className="stats-grid-3">
            <div className="stat-card border-blue">
              <div>
                <div className="stat-label">Team Members</div>
                <div className="stat-value">{data.stats.teamMembers}</div>
              </div>
              <span className="stat-icon">👥</span>
            </div>

            <div className="stat-card border-green">
              <div>
                <div className="stat-label">Active Projects</div>
                <div className="stat-value">{data.stats.activeProjects}</div>
              </div>
              <span className="stat-icon">📊</span>
            </div>

            <div className="stat-card border-amber">
              <div>
                <div className="stat-label">Pending Approvals</div>
                <div className="stat-value">{data.stats.pendingApprovals}</div>
              </div>
              <span className="stat-icon">⏳</span>
            </div>
          </section>

          <section className="two-col">
            <div className="card">
              <h2>Recent Activities</h2>
              {data.recentActivities.length === 0 ? (
                <p className="muted">No recent activities recorded.</p>
              ) : (
                <ul className="activity-list">
                  {data.recentActivities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card">
              <h2>Manager Information</h2>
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
              </div>
            </div>
          </section>
        </>
      )}

      <div className="level-callout callout-blue">
        <strong>Manager Access Level:</strong> You can manage team members, approve requests, and oversee projects.
      </div>

      <div className="btn-row">
        <Link to="/dashboard" className="btn btn-blue">
          View User Dashboard
        </Link>
        <Link to="/admin" className="btn btn-red">
          Go to Admin Dashboard
        </Link>
      </div>
    </div>
  );
}

