// Public Grants Page
// Mirrors backend public grants route
// Loads grants from the backend (GET /api/public/programmes) via the public service.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { useApi } from '../../hooks/useApi';
import { publicService } from '../../services/public/public.service';
import DataError from '../../components/common/DataError';
import { SlideUp, StaggeredList, Skeleton } from '../../components/animations';

export function PublicGrantsPage() {
  const [search, setSearch] = useState('');

  // Fetch grants from the backend (closest public endpoint: programmes).
  const {
    data: grantsResponse,
    loading,
    error,
    refetch,
  } = useApi(
    () => publicService.getProgrammes({}),
    []
  );

  const grants = grantsResponse?.data ?? [];

  const filtered = grants.filter(g =>
    g.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="public-page grants-page">
      <SlideUp duration={600} delay={100}>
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
            {error ? (
              <DataError onRetry={refetch} />
            ) : loading ? (
              <div className="grants-grid">
                <Skeleton width="100%" height="170px" radius="8px" />
                <Skeleton width="100%" height="170px" radius="8px" />
                <Skeleton width="100%" height="170px" radius="8px" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <p>No grants found</p>
              </div>
            ) : (
              <StaggeredList stagger={70}>
                {filtered.map(grant => (
                  <Link key={grant.id} to={routes.public.grants} className="grant-card">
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
                ))}
              </StaggeredList>
            )}
          </div>
        </main>
      </SlideUp>
    </div>
  );
}

export default PublicGrantsPage;
