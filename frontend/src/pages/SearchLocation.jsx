import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { IconSearch } from '../components/Icons';

const badgeMap = {
  Pending: 'badge-pending',
  'In Progress': 'badge-progress',
  Resolved: 'badge-resolved',
  Rejected: 'badge-rejected',
};

export default function SearchLocation() {
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async e => {
    e.preventDefault();
    const q = location.trim();
    if (!q) {
      setError('Please enter a location');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.get(`/complaints/search?location=${encodeURIComponent(q)}`);
      setResults(res.data.data);
      setSearched(true);
    } catch {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-enter">
      <header className="page-header">
        <h1 className="page-title">Search complaints</h1>
        <p className="page-subtitle">Admin tool — find and review complaints filed in a specific area</p>
      </header>

      <div className="card" style={{ maxWidth: 640, marginBottom: 24 }}>
        <form onSubmit={handleSearch} className="search-form" noValidate>
          <div className={`form-group ${error ? 'has-error' : ''}`} style={{ flex: 1, margin: 0 }}>
            <label htmlFor="location-search" className="sr-only">Location</label>
            <input
              id="location-search"
              value={location}
              onChange={e => { setLocation(e.target.value); setError(''); }}
              placeholder="Enter location (e.g. Ghaziabad)"
              aria-invalid={!!error}
            />
            {error && <span className="form-error" role="alert">{error}</span>}
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <span className="spinner" aria-hidden="true" /> : <><IconSearch /> Search</>}
          </button>
        </form>
      </div>

      {searched && (
        <div className="card card-flush">
          <div className="card-section-header">
            {results.length} result{results.length !== 1 ? 's' : ''} for &ldquo;{location.trim()}&rdquo;
          </div>
          {results.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">📍</div>
              <h3>No complaints found</h3>
              <p>Try a different location name</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Title</th>
                    <th scope="col">Filer</th>
                    <th scope="col">Category</th>
                    <th scope="col">Location</th>
                    <th scope="col">Status</th>
                    <th scope="col">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map(c => (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 500 }}>{c.title}</td>
                      <td>
                          <div style={{ fontWeight: 500 }}>{c.userId?.name || c.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{c.userId?.email || c.email}</div>
                      </td>
                      <td>{c.category}</td>
                      <td>{c.location}</td>
                      <td><span className={`badge ${badgeMap[c.status]}`}>{c.status}</span></td>
                      <td style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
