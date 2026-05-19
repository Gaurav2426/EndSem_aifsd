import { useState, useEffect } from 'react';
import api from '../api/axios';

const badgeClass = status => {
  const map = {
    Pending: 'badge-pending',
    'In Progress': 'badge-progress',
    Resolved: 'badge-resolved',
    Rejected: 'badge-rejected',
  };
  return map[status] || 'badge-medium';
};

export default function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get('/complaints?limit=100')
      .then(res => {
        setComplaints(res.data.data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  const total = complaints.length;
  const pending = complaints.filter(c => c.status === 'Pending').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  const inProgress = complaints.filter(c => c.status === 'In Progress').length;

  const byCat = complaints.reduce((acc, c) => {
    acc[c.category] = (acc[c.category] || 0) + 1;
    return acc;
  }, {});

  const recent = [...complaints].slice(0, 5);

  if (loading) {
    return (
      <div className="loading-center" role="status">
        <div className="spinner" aria-hidden="true" />
        <span>Loading dashboard…</span>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <header className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Overview of all civic complaints and resolution progress</p>
      </header>

      {error && (
        <div className="card" style={{ marginBottom: 20, borderColor: 'rgba(239,68,68,0.3)' }} role="alert">
          <p style={{ color: '#fca5a5' }}>Could not load dashboard data. Please refresh the page.</p>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card stat-card--accent">
          <span className="stat-label">Total complaints</span>
          <span className="stat-value" style={{ color: 'var(--accent)' }}>{total}</span>
        </div>
        <div className="stat-card stat-card--warning">
          <span className="stat-label">Pending</span>
          <span className="stat-value" style={{ color: 'var(--warning)' }}>{pending}</span>
        </div>
        <div className="stat-card stat-card--accent">
          <span className="stat-label">In progress</span>
          <span className="stat-value" style={{ color: '#a5b4fc' }}>{inProgress}</span>
        </div>
        <div className="stat-card stat-card--success">
          <span className="stat-label">Resolved</span>
          <span className="stat-value" style={{ color: 'var(--success)' }}>{resolved}</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <h2 className="card-header">Recent complaints</h2>
          {recent.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">📋</div>
              <h3>No complaints yet</h3>
              <p>Registered complaints will appear here</p>
            </div>
          ) : (
            recent.map(c => (
              <div key={c._id} className="recent-item">
                <div>
                  <div className="recent-item-title">{c.title}</div>
                  <div className="recent-item-meta">{c.location} · {c.category}</div>
                </div>
                <span className={`badge ${badgeClass(c.status)}`}>{c.status}</span>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h2 className="card-header">By category</h2>
          {Object.keys(byCat).length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">📊</div>
              <h3>No data yet</h3>
              <p>Category breakdown will appear once complaints are filed</p>
            </div>
          ) : (
            Object.entries(byCat).map(([cat, count]) => (
              <div key={cat} className="progress-row">
                <div className="progress-row-header">
                  <span>{cat}</span>
                  <span style={{ color: 'var(--muted)' }}>{count}</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{ width: total ? `${(count / total) * 100}%` : '0%' }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
