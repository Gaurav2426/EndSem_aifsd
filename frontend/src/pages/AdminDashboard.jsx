import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalComplaints: 0,
    criticalComplaints: 0,
    resolvedComplaints: 0,
    pendingComplaints: 0
  });
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [savingReply, setSavingReply] = useState(false);

  const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

const priorityClass = p => {
  const map = {
    Critical: 'priority-pill--critical',
    High: 'priority-pill--high',
    Medium: 'priority-pill--medium',
    Low: 'priority-pill--low',
  };
  return `priority-pill ${map[p] || 'priority-pill--default'}`;
};

const statusBadgeClass = s => {
  const norm = (s || '').toLowerCase();
  const map = {
    pending: 'badge-pending',
    'in progress': 'badge-progress',
    resolved: 'badge-resolved',
    rejected: 'badge-rejected',
  };
  return `badge ${map[norm] || 'badge-medium'}`;
};

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const complaintsRes = await api.get('/complaints');

      const allComplaints = complaintsRes.data.data || [];
      
      const critical = allComplaints.filter(c => c.aiPriority === 'Critical').length;
      const resolved = allComplaints.filter(c => c.status === 'resolved').length;
      const pending = allComplaints.length - resolved;

      setStats({
        totalComplaints: allComplaints.length,
        criticalComplaints: critical,
        resolvedComplaints: resolved,
        pendingComplaints: pending
      });

      setComplaints(allComplaints);
    } catch (err) {
      toast.error('Failed to fetch admin data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDetail = (complaint) => {
    setSelected(complaint);
    setNewStatus(complaint.status);
    setReplyText(complaint.aiResponse || '');
  };

  const closeModal = () => {
    setSelected(null);
    setReplyText('');
  };

  const handleStatusUpdate = async () => {
    setUpdating(true);
    try {
      await api.put(`/complaints/${selected._id}`, { status: newStatus });
      toast.success('Status updated!');
      fetchAdminData();
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this complaint?')) return;
    try {
      await api.delete(`/complaints/${id}`);
      toast.success('Complaint deleted');
      fetchAdminData();
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleAnalyzeComplaint = async (complaint = selected) => {
    if (!complaint) return;
    setAnalyzing(true);
    try {
      const res = await api.post('/ai/analyze', {
        complaintId: complaint._id,
        title: complaint.title,
        description: complaint.description,
        category: complaint.category
      });
      toast.success('🤖 AI analysis complete!');
      const aiResult = res.data.data;
      const updatedComplaint = {
        ...complaint,
        aiPriority: aiResult.priority,
        aiDepartment: aiResult.department,
        aiSummary: aiResult.summary,
        aiResponse: aiResult.autoResponse,
        aiDetails: {
          priority_reason: aiResult.priority_reason,
          department_reasoning: aiResult.department_reasoning,
          estimated_resolution_time: aiResult.estimated_resolution_time,
          action_items: aiResult.action_items
        }
      };
      setSelected(updatedComplaint);
      setReplyText(aiResult.autoResponse || '');
      fetchAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI analysis failed');
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveAIReply = async () => {
    if (!selected) return;
    if (!replyText.trim()) {
      toast.error('Reply cannot be empty');
      return;
    }

    setSavingReply(true);
    try {
      const res = await api.put(`/complaints/${selected._id}/ai-reply`, {
        aiResponse: replyText
      });

      toast.success('AI reply sent to the user');
      setSelected(res.data.data);
      setReplyText(res.data.data.aiResponse || '');
      fetchAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save reply');
      console.error(err);
    } finally {
      setSavingReply(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-center" role="status">
        <div className="spinner" aria-hidden="true" />
        <span>Loading admin dashboard…</span>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-page page-enter">
      <header className="page-header">
        <h1 className="page-title">Admin dashboard</h1>
        <p className="page-subtitle">Manage complaints, run AI analysis, and update resolution status</p>
      </header>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--accent) 0%, rgba(99, 102, 241, 0.2) 100%)',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid var(--border)',
          textAlign: 'center'
        }}>
          <div style={{ color: '#ffffff', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            Total Complaints
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text)' }}>
            {stats.totalComplaints}
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #ff6b6b 0%, rgba(255, 107, 107, 0.2) 100%)',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid var(--border)',
          textAlign: 'center'
        }}>
          <div style={{ color: '#ffffff', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            🔴 Critical Priority
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ff6b6b' }}>
            {stats.criticalComplaints}
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #51cf66 0%, rgba(81, 207, 102, 0.2) 100%)',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid var(--border)',
          textAlign: 'center'
        }}>
          <div style={{ color: '#ffffff', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            ✓ Resolved
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#51cf66' }}>
            {stats.resolvedComplaints}
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #ffd43b 0%, rgba(255, 212, 59, 0.2) 100%)',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid var(--border)',
          textAlign: 'center'
        }}>
          <div style={{ color: '#ffffff', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            ⏳ Pending Review
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ffd43b' }}>
            {stats.pendingComplaints}
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="admin-table-card">
        <h2 className="card-header" style={{ marginBottom: 16 }}>All complaints</h2>
        
        {complaints.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">📋</div>
            <h3>No complaints yet</h3>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>ID</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Filer</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Title</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Category</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Priority</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Department</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Status</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint, idx) => (
                  <tr 
                    key={complaint._id} 
                    onClick={() => openDetail(complaint)}
                    style={{
                      borderBottom: '1px solid var(--border)',
                      backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.1)',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 0.1)'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = idx % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.1)'}
                  >
                    <td style={{ padding: '1rem', color: 'var(--text)', fontSize: '0.875rem' }}>
                      {complaint._id.slice(-6)}
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text)' }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                        {complaint.userId?.name || complaint.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                        {complaint.userId?.email || complaint.email}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text)' }}>
                      {complaint.title}
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--muted)' }}>
                      {complaint.category}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span className={priorityClass(complaint.aiPriority)}>
                        {complaint.aiPriority || 'Pending'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--muted)', fontSize: '0.875rem' }}>
                      {complaint.aiDepartment || 'TBD'}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span className={statusBadgeClass(complaint.status)}>
                        {complaint.status || 'Pending'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <button
                        type="button"
                        className="btn btn-ai btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          openDetail(complaint);
                          handleAnalyzeComplaint(complaint);
                        }}
                      >
                        AI Analysis
                      </button>
                    </td>
                  </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={closeModal} role="dialog" aria-modal="true">
          <div className="modal modal--wide" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span>{selected.title}</span>
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Close">×</button>
            </div>

            <div className="admin-modal-two-col" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '1rem', marginBottom: '1rem', fontSize: '0.9rem' }}>
              <div><span style={{ color: 'var(--muted)' }}>Filed By: </span>{selected.userId?.name || selected.name}</div>
              <div><span style={{ color: 'var(--muted)' }}>Email: </span>{selected.userId?.email || selected.email}</div>
              <div><span style={{ color: 'var(--muted)' }}>Category: </span>{selected.category}</div>
              <div><span style={{ color: 'var(--muted)' }}>Location: </span>{selected.location}</div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>DESCRIPTION</div>
              <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>{selected.description}</p>
            </div>

            {selected.aiPriority && (
              <div className="admin-ai-block">
                <div className="ai-label">AI analysis & recommendations</div>
                
                <div className="admin-modal-two-col" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '1rem', marginBottom: '1rem', fontSize: '0.9rem' }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>PRIORITY</div>
                    <span style={{
                      display: 'inline-block',
                      padding: '0.3rem 0.6rem',
                      borderRadius: '0.25rem',
                      fontWeight: 'bold',
                      backgroundColor: selected.aiPriority === 'Critical' ? '#ff6b6b' : selected.aiPriority === 'High' ? '#ff922b' : selected.aiPriority === 'Medium' ? '#ffd43b' : '#51cf66',
                      color: '#000',
                      fontSize: '0.75rem'
                    }}>
                      {selected.aiPriority}
                    </span>
                    {selected.aiDetails?.priority_reason && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.5rem' }}>{selected.aiDetails.priority_reason}</div>
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>RECOMMENDED DEPARTMENT</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{selected.aiDepartment}</div>
                    {selected.aiDetails?.department_reasoning && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.5rem' }}>{selected.aiDetails.department_reasoning}</div>
                    )}
                  </div>
                </div>

                {selected.aiDetails?.estimated_resolution_time && (
                  <div style={{ marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--muted)' }}>⏱ Estimated Resolution: </span>{selected.aiDetails.estimated_resolution_time}
                  </div>
                )}

                {selected.aiSummary && (
                  <div style={{ marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                    <div style={{ color: 'var(--muted)', marginBottom: '0.25rem' }}>Summary:</div>
                    <p style={{ margin: 0 }}>{selected.aiSummary}</p>
                  </div>
                )}

                {selected.aiDetails?.action_items && selected.aiDetails.action_items.length > 0 && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>RECOMMENDED ACTIONS:</div>
                    <ul style={{ fontSize: '0.8rem', margin: 0, paddingLeft: '1.5rem' }}>
                      {selected.aiDetails.action_items.map((item, idx) => (
                        <li key={idx} style={{ marginBottom: '0.25rem' }}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="admin-reply-block">
              <div style={{ fontSize: '0.9rem', color: 'var(--text)', marginBottom: '0.75rem', fontWeight: 600 }}>
                {selected.aiPriority
                  ? 'Review or edit the AI reply before sending it to the user.'
                  : 'Generate the AI analysis first, then edit the reply before sending.'}
              </div>
              <div className="admin-modal-stack" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-ai"
                  onClick={() => handleAnalyzeComplaint(selected)}
                  disabled={analyzing}
                >
                  {analyzing && <span className="spinner" aria-hidden="true" />}
                  {analyzing ? 'Analyzing…' : selected.aiPriority ? 'Re-analyze with AI' : 'Analyze with AI'}
                </button>
              </div>

              <div style={{ marginTop: '0.5rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>AI Reply to Send</div>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={6}
                  placeholder="Generate the AI analysis first, then edit the reply here before sending it to the user."
                  style={{
                    width: '100%',
                    padding: '1rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--border)',
                    background: 'var(--surface2)',
                    color: 'var(--text)',
                    resize: 'vertical',
                    fontSize: '0.92rem',
                    lineHeight: 1.6,
                    boxSizing: 'border-box'
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSaveAIReply}
                    disabled={savingReply || !replyText.trim()}
                  >
                    {savingReply ? 'Sending…' : 'Send AI reply'}
                  </button>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <select value={newStatus} onChange={e => setNewStatus(e.target.value)} aria-label="Complaint status">
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleStatusUpdate} disabled={updating}>
                {updating ? 'Updating…' : 'Update status'}
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(selected._id)}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
