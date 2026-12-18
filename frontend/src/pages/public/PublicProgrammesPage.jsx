// Public Programmes Page
// Mirrors backend public programmes route

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';

export function PublicProgrammesPage() {
  const [programmes, setProgrammes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('published');

  useEffect(() => {
    loadProgrammes();
  }, []);

  const loadProgrammes = async () => {
    setLoading(true);
    try {
      // const { publicService } = await import('../../services/public/public.service');
      // const response = await publicService.getProgrammes({ status: statusFilter });
      // setProgrammes(response.data || response);
      setProgrammes([]); // Placeholder
    } catch (err) {
      console.error('Failed to load programmes:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = programmes.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="public-page programmes-page">
      <header className="page-header">
        <div className="container">
          <h1>Available Programmes</h1>
          <p>Explore open funding opportunities</p>
        </div>
      </header>

      <main className="container">
        <div className="filters-bar">
          <input
            type="text"
            placeholder="Search programmes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select">
            <option value="published">Open</option>
            <option value="closed">Closed</option>
            <option value="all">All</option>
          </select>
        </div>

        <div className="programmes-grid">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="programme-card skeleton">
                <div className="skeleton-title"></div>
                <div className="skeleton-text"></div>
                <div className="skeleton-text"></div>
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No programmes found</p>
            </div>
          ) : (
            filtered.map(prog => (
              <Link key={prog.id} to={routes.public.programme(prog.id)} className="programme-card">
                <div className="programme-card-header">
                  <h3>{prog.title}</h3>
                  <span className={`badge badge-${prog.status === 'published' ? 'success' : 'secondary'}`}>
                    {prog.status}
                  </span>
                </div>
                <p className="programme-description">{prog.shortDescription || prog.description || 'No description'}</p>
                <div className="programme-meta">
                  <span>📅 {formatDate(prog.applicationStartDate)} - {formatDate(prog.applicationEndDate)}</span>
                  <span>💰 {formatCurrency(prog.totalBudget, prog.currency)}</span>
                </div>
                <div className="programme-footer">
                  <span>{prog.organisationName}</span>
                  <span className="btn btn-sm btn-outline">View Details</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default PublicProgrammesPage;