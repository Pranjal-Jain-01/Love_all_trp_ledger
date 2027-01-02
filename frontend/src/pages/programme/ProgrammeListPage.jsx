// Programme List Page
// Mirrors backend programme list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList } from '../../components/animations';
import { CardGridSkeleton } from '@/components/skeletons';
import { programmeService } from '../../services/programme/programme.service';
import DataError from '../../components/common/DataError';

export function ProgrammeListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [programmes, setProgrammes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const canCreate = hasPermission('prog:create');

  useEffect(() => {
    loadProgrammes();
  }, [currentOrganisation?.id]);

  const loadProgrammes = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    setError('');
    try {
      const response = await programmeService.list({ orgId: currentOrganisation.id });
      setProgrammes(response.data || response || []);
    } catch (err) {
      setError(err.message || 'Failed to load programmes');
      console.error('Failed to load programmes:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = programmes.filter((p) =>
    p.title?.toLowerCase().includes(search.toLowerCase())
  );

  const statusColors = {
    draft: 'bg-surface-container-low text-umber border border-outline-variant/60',
    published: 'bg-success/10 text-success border border-success/20',
    archived: 'bg-warning/10 text-warning border border-warning/20',
    closed: 'bg-error/10 text-error border border-error/20',
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Programmes</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Manage programmes and grants</p>
              </div>
              {canCreate && (
                <Link
                  to={routes.programme.create}
                  className="inline-flex items-center justify-center gap-gutter-xs rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                  Create Programme
                </Link>
              )}
            </div>
          </div>

          <div className="p-gutter-lg">
            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-gutter-md border-b border-outline-variant/60">
                <input
                  type="text"
                  placeholder="Search programmes..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-colors duration-150"
                />
              </div>

              <div className="p-gutter-lg">
                {error ? (
                  <DataError onRetry={loadProgrammes} />
                ) : loading ? (
                  <CardGridSkeleton cardCount={4} />
                ) : filtered.length === 0 ? (
                  <div className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-lg text-center">
                    <p className="font-body text-body-sm text-on-surface-variant">No programmes found</p>
                    {canCreate && (
                      <Link
                        to={routes.programme.create}
                        className="inline-flex items-center justify-center gap-gutter-xs mt-gutter-md rounded-md bg-primary text-on-primary font-label text-label-sm px-4 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                        Create Your First Programme
                      </Link>
                    )}
                  </div>
                ) : (
                  <StaggeredList stagger={70} className="grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((prog) => (
                      <Link
                        key={prog.id}
                        to={routes.programme.detail(prog.id)}
                        className="block rounded-md border border-outline-variant bg-surface-container-low hover:border-primary/60 transition-colors duration-150 group"
                      >
                        <div className="p-gutter-md">
                          <div className="flex items-center justify-between mb-gutter-sm">
                            <h3 className="font-headline text-headline-sm text-umber group-hover:text-primary transition-colors duration-150">{prog.title}</h3>
                            <span className={`inline-flex items-center justify-center min-w-[56px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusColors[prog.status] || statusColors.draft}`}>
                              {prog.status}
                            </span>
                          </div>
                          <p className="font-body text-body-sm text-on-surface-variant line-clamp-2">{prog.shortDescription || prog.description || 'No description'}</p>
                          <div className="mt-gutter-md border-t border-outline-variant/60 pt-gutter-sm">
                            <div className="flex gap-gutter-sm text-xs font-mono text-on-surface-variant">
                              <span>{prog.applicationStartDate} - {prog.applicationEndDate}</span>
                              <span>{formatDate(prog.createdAt)}</span>
                            </div>
                            <div className="mt-gutter-sm flex gap-gutter-sm text-xs font-mono text-on-surface-variant">
                              <span>Budget: {prog.totalBudget}</span>
                              <span>Applications: {prog.applicationCount || 0}</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </StaggeredList>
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
    <div className="max-w-6xl mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default ProgrammeListPage;
