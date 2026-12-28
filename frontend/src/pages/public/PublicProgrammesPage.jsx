// Public Programmes Page
// Mirrors backend public programmes route
// Loads programmes from the backend (GET /api/public/programmes) via the public service.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { useApi } from '../../hooks/useApi';
import { publicService } from '../../services/public/public.service';
import DataError from '../../components/common/DataError';
import { SlideUp, StaggeredList, Skeleton } from '../../components/animations';

export function PublicProgrammesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('published');

  // Fetch programmes from the backend.
  const {
    data: programmesResponse,
    loading,
    error,
    refetch,
  } = useApi(
    () => publicService.getProgrammes({ status: statusFilter }),
    [statusFilter]
  );

  const programmes = programmesResponse?.data ?? [];

  const filtered = programmes.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="public-page programmes-page">
      <SlideUp duration={600} delay={100}>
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
            {error ? (
              <DataError onRetry={refetch} />
            ) : loading ? (
              <div className="programmes-grid">
                <Skeleton width="100%" height="170px" radius="8px" />
                <Skeleton width="100%" height="170px" radius="8px" />
                <Skeleton width="100%" height="170px" radius="8px" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <p>No programmes found</p>
              </div>
            ) : (
              <StaggeredList stagger={70}>
                {filtered.map(prog => (
                  <Link key={prog.id} to={routes.public.programmes} className="programme-card">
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
                ))}
              </StaggeredList>
            )}
          </div>
        </main>
      </SlideUp>
    </div>
  );
}

export default PublicProgrammesPage;
