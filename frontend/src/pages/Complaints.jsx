import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['', 'Water Supply', 'Electricity', 'Roads', 'Garbage', 'Sanitation', 'Other'];
const STATUSES = ['', 'Pending', 'In Progress', 'Resolved', 'Rejected'];

const badgeMap = {
  Pending: 'badge-pending',
  'In Progress': 'badge-progress',
  Resolved: 'badge-resolved',
  Rejected: 'badge-rejected',
};

export default function Complaints() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.set('category', category);
      if (status) params.set('status', status);
      const res = await api.get(`/complaints?${params}`);
      setComplaints(res.data.data);
    } catch {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  }, [category, status]);

  useEffect(() => { fetchComplaints(); }, [fetchComplaints]);

  const openDetail = c => { setSelected(c); setNewStatus(c.status); };
  const closeModal = () => setSelected(null);

  const handleStatusUpdate = async () => {
    setUpdating(true);
    try {
      await api.put(`/complaints/${selected._id}`, { status: newStatus });
      toast.success('Status updated');
      fetchComplaints();
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this complaint?')) return;
    try {
      await api.delete(`/complaints/${id}`);
      toast.success('Complaint deleted');
      fetchComplaints();
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="page-enter">
      <header className="page-header">
        <h1 className="page-title">All complaints</h1>
        <p className="page-subtitle">{complaints.length} complaint{complaints.length !== 1 ? 's' : ''} found</p>
      </header>

      <div className="filter-bar" role="search">
        <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter by category">
          {CATEGORIES.map(c => <option key={c} value={c}>{c || 'All categories'}</option>)}
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter by status">
          {STATUSES.map(s => <option key={s} value={s}>{s || 'All statuses'}</option>)}
        </select>
        <button type="button" className="btn btn-secondary btn-sm" onClick={fetchComplaints}>
          Refresh
        </button>
      </div>

      <div className="card card-flush">
        {loading ? (
          <div className="loading-center"><div className="spinner" aria-hidden="true" /><span>Loading…</span></div>
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">🔍</div>
            <h3>No complaints found</h3>
            <p>Try changing your filters</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Title</th>
                  {user?.role === 'admin' && <th scope="col">Filer</th>}
                  <th scope="col">Category</th>
                  <th scope="col">Location</th>
                  <th scope="col">Status</th>
                  <th scope="col">Date</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c._id}>
                    <td style={{ maxWidth: 200 }}>
                      <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.title}
                      </div>
                    </td>
                    {user?.role === 'admin' && (
                      <td>
                        <div style={{ fontWeight: 500 }}>{c.userId?.name || c.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{c.userId?.email || c.email}</div>
                      </td>
                    )}
                    <td><span className="badge badge-medium">{c.category}</span></td>
                    <td>{c.location}</td>
                    <td><span className={`badge ${badgeMap[c.status]}`}>{c.status}</span></td>
                    <td style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openDetail(c)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={closeModal} role="dialog" aria-modal="true" aria-labelledby="complaint-modal-title">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span id="complaint-modal-title">{selected.title}</span>
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Close">×</button>
            </div>

            <div className="modal-meta">
              {user?.role === 'admin' && (
                <>
                  <div><span>Filed by: </span>{selected.userId?.name || selected.name}</div>
                  <div><span>Email: </span>{selected.userId?.email || selected.email}</div>
                </>
              )}
              <div><span>Category: </span>{selected.category}</div>
              <div><span>Location: </span>{selected.location}</div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div className="modal-desc-label">Description</div>
              <p style={{ fontSize: '0.92rem', lineHeight: 1.65 }}>{selected.description}</p>
            </div>

            {selected.aiResponse && (
              <div className="ai-panel" style={{ marginBottom: 16 }}>
                <div className="ai-label">Admin reply</div>
                <p className="ai-response-text" style={{ marginBottom: 0 }}>{selected.aiResponse}</p>
              </div>
            )}

            {user?.role === 'admin' && (
              <div className="modal-actions">
                <select value={newStatus} onChange={e => setNewStatus(e.target.value)} aria-label="New status">
                  {STATUSES.filter(s => s).map(s => <option key={s}>{s}</option>)}
                </select>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleStatusUpdate} disabled={updating}>
                  {updating ? <span className="spinner" aria-hidden="true" /> : 'Update status'}
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(selected._id)}>
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
