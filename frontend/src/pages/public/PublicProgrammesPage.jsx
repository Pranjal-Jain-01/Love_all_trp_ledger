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
import { SlideUp, StaggeredList } from '../../components/animations';
import { CardGridSkeleton } from '@/components/skeletons';

export function PublicProgrammesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('published');
  const [selectedProg, setSelectedProg] = useState(null);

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
              <CardGridSkeleton cardCount={3} />
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <p>No programmes found</p>
              </div>
            ) : (
              <StaggeredList stagger={70}>
                {filtered.map(prog => (
                  <div key={prog.id} className="programme-card" onClick={() => setSelectedProg(prog)} style={{ cursor: 'pointer' }}>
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
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProg(prog);
                        }}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </StaggeredList>
            )}
          </div>
        </main>
      </SlideUp>

      {/* In-page programme detail drawer (no registered /public-programmes/:id route) */}
      {selectedProg && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedProg(null)}>
          <div className="bg-surface rounded-xl max-w-md w-full max-h-[75vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-headline text-headline-sm text-umber">Programme Details</h3>
              <button className="btn btn-ghost" onClick={() => setSelectedProg(null)}>✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-on-surface-variant">Status</p>
                  <p className="font-medium text-umber">{selectedProg.status}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Organisation</p>
                  <p className="font-medium text-umber">{selectedProg.organisationName}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Budget</p>
                  <p className="font-mono text-mono-sm text-umber tabular-nums">{formatCurrency(selectedProg.totalBudget, selectedProg.currency)}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Currency</p>
                  <p className="font-mono text-mono-sm text-umber">{selectedProg.currency}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Application Starts</p>
                  <p className="font-mono text-mono-sm text-umber">{formatDate(selectedProg.applicationStartDate)}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Application Ends</p>
                  <p className="font-mono text-mono-sm text-umber">{formatDate(selectedProg.applicationEndDate)}</p>
                </div>
              </div>
              <div>
                <p className="text-on-surface-variant text-sm">Description</p>
                <p className="font-medium text-umber">{selectedProg.shortDescription || selectedProg.description || 'No description'}</p>
              </div>
              <div className="pt-4 border-t border-border flex gap-2 justify-end">
                <button className="btn btn-secondary" onClick={() => setSelectedProg(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PublicProgrammesPage;
