import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { IconSparkles } from '../components/Icons';

const CATEGORIES = ['Water Supply', 'Electricity', 'Roads', 'Garbage', 'Sanitation', 'Other'];

const priorityBadge = {
  Critical: 'badge-critical',
  High: 'badge-high',
  Medium: 'badge-medium',
  Low: 'badge-low',
};

export default function RegisterComplaint() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', title: '',
    description: '', category: '', location: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  useEffect(() => {
    if (user) {
      setForm(f => ({ ...f, name: user.name, email: user.email }));
    }
  }, [user]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(err => ({ ...err, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.category) next.category = 'Please select a category';
    if (!form.location.trim()) next.location = 'Location is required';
    if (!form.description.trim()) next.description = 'Description is required';
    else if (form.description.trim().length < 20) {
      next.description = 'Please provide at least 20 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleGetSuggestion = async () => {
    if (!form.title || !form.description || !form.category) {
      toast.error('Please fill in title, description, and category first');
      return;
    }
    setAnalyzing(true);
    try {
      const aiRes = await api.post('/ai/suggest', {
        title: form.title,
        description: form.description,
        category: form.category,
      });
      setAiResult(aiRes.data.data);
      toast.success('AI suggestion generated');
    } catch {
      toast.error('Failed to get AI suggestion');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the highlighted fields');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/complaints', form);
      const id = res.data.data._id;
      toast.success('Complaint registered successfully');

      if (!aiResult) {
        setAnalyzing(true);
        try {
          const aiRes = await api.post('/ai/analyze', {
            complaintId: id,
            title: form.title,
            description: form.description,
            category: form.category,
          });
          setAiResult(aiRes.data.data);
          toast.success('AI analysis complete');
        } catch {
          toast.error('AI analysis failed, but your complaint was saved.');
        } finally {
          setAnalyzing(false);
        }
      } else {
        try {
          await api.post('/ai/analyze', {
            complaintId: id,
            title: form.title,
            description: form.description,
            category: form.category,
          });
        } catch {
          /* silent */
        }
      }

      if (user) {
        setForm(f => ({ ...f, title: '', description: '', category: '', location: '' }));
      } else {
        setForm({ name: '', email: '', title: '', description: '', category: '', location: '' });
      }
      setAiResult(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-enter">
      <header className="page-header">
        <h1 className="page-title">Register complaint</h1>
        <p className="page-subtitle">Submit a new civic complaint for review and AI-assisted routing</p>
      </header>

      <div className="card" style={{ maxWidth: 780 }}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange}
                placeholder="Rahul Kumar" required readOnly />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange}
                placeholder="rahul@gmail.com" required readOnly />
            </div>
            <div className={`form-group form-full ${errors.title ? 'has-error' : ''}`}>
              <label htmlFor="title">Complaint title</label>
              <input id="title" name="title" value={form.title} onChange={handleChange}
                placeholder="Brief title of the complaint" aria-invalid={!!errors.title} />
              {errors.title && <span className="form-error" role="alert">{errors.title}</span>}
            </div>
            <div className={`form-group ${errors.category ? 'has-error' : ''}`}>
              <label htmlFor="category">Category</label>
              <select id="category" name="category" value={form.category} onChange={handleChange} aria-invalid={!!errors.category}>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <span className="form-error" role="alert">{errors.category}</span>}
            </div>
            <div className={`form-group ${errors.location ? 'has-error' : ''}`}>
              <label htmlFor="location">Location</label>
              <input id="location" name="location" value={form.location} onChange={handleChange}
                placeholder="e.g. Ghaziabad" aria-invalid={!!errors.location} />
              {errors.location && <span className="form-error" role="alert">{errors.location}</span>}
            </div>
            <div className={`form-group form-full ${errors.description ? 'has-error' : ''}`}>
              <label htmlFor="description">Description</label>
              <textarea id="description" name="description" value={form.description} onChange={handleChange}
                placeholder="Describe the issue in detail…" aria-invalid={!!errors.description} />
              {errors.description && <span className="form-error" role="alert">{errors.description}</span>}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-ai" onClick={handleGetSuggestion}
              disabled={submitting || analyzing}>
              {analyzing ? <><span className="spinner" aria-hidden="true" /> Analyzing…</> : <><IconSparkles /> Get AI suggestion</>}
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting || analyzing}>
              {submitting ? <><span className="spinner" aria-hidden="true" /> Submitting…</> : 'Submit complaint'}
            </button>
          </div>
        </form>

        {analyzing && !aiResult && (
          <div className="ai-panel" role="status">
            <div className="ai-label">AI analysis</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)' }}>
              <span className="spinner" aria-hidden="true" />
              Analyzing complaint with AI…
            </div>
          </div>
        )}

        {aiResult && (
          <AiResultPanel aiResult={aiResult} priorityBadge={priorityBadge} />
        )}
      </div>
    </div>
  );
}

function AiResultPanel({ aiResult, priorityBadge }) {
  return (
    <div className="ai-panel">
      <div className="ai-label">AI analysis result</div>
      <div className="ai-grid">
        <div>
          <div className="ai-meta-label">Priority</div>
          <span className={`badge ${priorityBadge[aiResult.priority]}`}>{aiResult.priority}</span>
          {aiResult.priority_reason && (
            <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 6 }}>{aiResult.priority_reason}</p>
          )}
        </div>
        <div>
          <div className="ai-meta-label">Recommended department</div>
          <p style={{ fontWeight: 600 }}>{aiResult.department}</p>
          {aiResult.department_reasoning && (
            <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 6 }}>{aiResult.department_reasoning}</p>
          )}
        </div>
      </div>
      {aiResult.estimated_resolution_time && (
        <div style={{ marginBottom: 12 }}>
          <div className="ai-meta-label">Estimated resolution time</div>
          <p>{aiResult.estimated_resolution_time}</p>
        </div>
      )}
      <div style={{ marginBottom: 12 }}>
        <div className="ai-meta-label">Summary</div>
        <p>{aiResult.summary}</p>
      </div>
      {aiResult.action_items?.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <div className="ai-meta-label">Recommended actions</div>
          <ul style={{ paddingLeft: 20, fontSize: '0.9rem' }}>
            {aiResult.action_items.map((item, idx) => (
              <li key={idx} style={{ marginBottom: 4 }}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="ai-divider">
        <div className="ai-meta-label">Auto-response to citizen</div>
        <p className="ai-response-text">{aiResult.autoResponse}</p>
      </div>
    </div>
  );
}
