// Contribution List Page
// Mirrors backend contribution list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { contributionService } from '../../services';
import { SlideUp, ScaleIn } from '../../components/animations';
import { TableSkeleton } from '@/components/skeletons';

export function ContributionListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const canCreate = hasPermission('contrib:create');

  useEffect(() => {
    loadContributions();
  }, [currentOrganisation?.id]);

  const loadContributions = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      const response = await contributionService.list({ orgId: currentOrganisation.id });
      setContributions(response.data || response || []);
    } catch (err) {
      console.error('Failed to load contributions:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = contributions.filter(c =>
    c.title?.toLowerCase().includes(search.toLowerCase()) &&
    (!statusFilter || c.status === statusFilter)
  );

  const statusVariant = (status) => {
    switch (status) {
      case 'draft':
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant/60';
      case 'submitted':
        return 'bg-info-container text-info border border-info/20';
      case 'under_review':
        return 'bg-warning/10 text-warning border border-warning/20';
      case 'approved':
        return 'bg-success/10 text-success border border-success/20';
      case 'rejected':
        return 'bg-error/10 text-error border border-error/20';
      case 'withdrawn':
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant/60';
      default:
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant';
    }
  };

  const inputClasses = () =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border text-body-sm text-on-surface placeholder:text-on-surface-variant/60
     focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20
     disabled:bg-surface-container-low disabled:text-on-surface-variant/60 disabled:cursor-not-allowed
     transition-colors duration-150 border-outline-variant`;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Contributions</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Manage contributions</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {canCreate && (
                  <Link
                    to={routes.contribution.create}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                    New Contribution
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-gutter-md border-b border-outline-variant/60 flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
                <input
                  type="text"
                  placeholder="Search contributions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={inputClasses()}
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className={inputClasses()}
                >
                  <option value="">All Statuses</option>
                  <option value="draft">Draft</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="withdrawn">Withdrawn</option>
                </select>
              </div>

              <div className="p-gutter-lg">
                {loading ? (
                  <TableSkeleton rowCount={4} />
                ) : filtered.length === 0 ? (
                  <div className="py-gutter-lg text-center">
                    <p className="font-body text-body-sm text-on-surface-variant">No contributions found</p>
                    {canCreate && (
                      <Link
                        to={routes.contribution.create}
                        className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 mt-gutter-md"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                        Create Contribution
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant">
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Title</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Programme</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Amount</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Submitted By</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map(contrib => (
                          <tr key={contrib.id} className="border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150">
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">
                              <Link to={routes.contribution.detail(contrib.id)} className="text-primary hover:underline transition-colors duration-150">
                                {contrib.title}
                              </Link>
                            </td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{contrib.programmeName || 'N/A'}</td>
                            <td className="p-gutter-sm font-mono text-sm text-on-surface text-right">{formatCurrency(contrib.amount, contrib.currency)}</td>
                            <td className="p-gutter-sm">
                              <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(contrib.status)}`}>
                                {contrib.status?.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{contrib.submittedBy}</td>
                            <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{formatDate(contrib.createdAt)}</td>
                            <td className="p-gutter-sm text-right">
                              <Link
                                to={routes.contribution.detail(contrib.id)}
                                className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                              >
                                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">visibility</span>
                                View
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-7xl mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default ContributionListPage;
