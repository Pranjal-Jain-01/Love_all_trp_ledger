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
import { SlideUp, StaggeredList } from '../../components/animations';
import { CardGridSkeleton } from '@/components/skeletons';

export function PublicGrantsPage() {
  const [search, setSearch] = useState('');
  const [selectedGrant, setSelectedGrant] = useState(null);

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
              <CardGridSkeleton cardCount={3} />
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <p>No grants found</p>
              </div>
            ) : (
              <StaggeredList stagger={70}>
                {filtered.map(grant => (
                  <div key={grant.id} className="grant-card" onClick={() => setSelectedGrant(grant)} style={{ cursor: 'pointer' }}>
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
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedGrant(grant);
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

      {/* In-page grant detail drawer (no registered /public-grants/:id route) */}
      {selectedGrant && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedGrant(null)}>
          <div className="bg-surface rounded-xl max-w-md w-full max-h-[75vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-headline text-headline-sm text-umber">Grant Details</h3>
              <button className="btn btn-ghost" onClick={() => setSelectedGrant(null)}>✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-on-surface-variant">Organisation</p>
                  <p className="font-medium text-umber">{selectedGrant.organisationName}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Amount</p>
                  <p className="font-medium text-umber">{formatCurrency(selectedGrant.amount, selectedGrant.currency)}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Programme</p>
                  <p className="font-medium text-umber">{selectedGrant.programmeName}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Awarded</p>
                  <p className="font-mono text-mono-sm text-umber">{formatDate(selectedGrant.awardedDate)}</p>
                </div>
              </div>
              <div>
                <p className="text-on-surface-variant text-sm">Description</p>
                <p className="font-medium text-umber">{selectedGrant.description || 'No description'}</p>
              </div>
              <div className="pt-4 border-t border-border flex gap-2 justify-end">
                <button className="btn btn-secondary" onClick={() => setSelectedGrant(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PublicGrantsPage;
