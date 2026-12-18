// Public Grants Page
// Mirrors backend public grants route

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';

export function PublicGrantsPage() {
  const [grants, setGrants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadGrants();
  }, []);

  const loadGrants = async () => {
    setLoading(true);
    try {
      // const { publicService } = await import('../../services/public/public.service');
      // const response = await publicService.getGrants({});
      // setGrants(response.data || response);
      setGrants([]); // Placeholder
    } catch (err) {
      console.error('Failed to load grants:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = grants.filter(g =>
    g.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="public-page grants-page">
      <header className="page-header">
        <div className="container">
          <h1>Recent Grants</h1>
          <p>Explore awarded grants and funded projects</p>
        </div>
      </header>

      <main className="container">
        <div className="filters-bar">
          <input
            type="text"
            placeholder="Search grants..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="grants-grid">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="grant-card skeleton">
                <div className="skeleton-title"></div>
                <div className="skeleton-text"></div>
                <div className="skeleton-text"></div>
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No grants found</p>
            </div>
          ) : (
            filtered.map(grant => (
              <Link key={grant.id} to={routes.public.grant(grant.id)} className="grant-card">
                <div className="grant-card-header">
                  <h3>{grant.title}</h3>
                  <span className="grant-amount">{formatCurrency(grant.amount, grant.currency)}</span>
                </div>
                <p className="grant-description">{grant.description || 'No description'}</p>
                <div className="grant-meta">
                  <span>🏢 {grant.organisationName}</span>
                  <span>📅 Awarded: {formatDate(grant.awardedDate)}</span>
                  <span>📋 {grant.programmeName}</span>
                </div>
                <div className="grant-footer">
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

export default PublicGrantsPage;