// Assignment List Page
// Mirrors backend assignment list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList } from '../../components/animations';
import { TableSkeleton } from '@/components/skeletons';
import { assignmentService } from '../../services';

export function AssignmentListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const canCreate = hasPermission('assign:create');

  useEffect(() => {
    loadAssignments();
  }, [currentOrganisation?.id]);

  const loadAssignments = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      const response = await assignmentService.list({ orgId: currentOrganisation.id });
      setAssignments(response.data || response || []);
    } catch (err) {
      console.error('Failed to load assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = assignments.filter(a =>
    a.title?.toLowerCase().includes(search.toLowerCase())
  );

  const statusVariant = (status) => {
    switch (status) {
      case 'pending': return 'bg-surface-container-low border border-outline-variant/60 text-secondary';
      case 'assigned': return 'bg-surface-container-low border border-outline-variant/60 text-secondary';
      case 'in_progress': return 'bg-warning-container border border-warning/30 text-warning';
      case 'submitted': return 'bg-primary-container border border-primary/30 text-on-primary-container';
      case 'under_review': return 'bg-warning-container border border-warning/30 text-warning';
      case 'approved': return 'bg-success-container border border-success/30 text-success';
      case 'rejected': return 'bg-error-container border border-error/30 text-error';
      case 'completed': return 'bg-success-container border border-success/30 text-success';
      default: return 'bg-surface-container-low border border-outline-variant/60 text-secondary';
    }
  };

  const inputClasses = (errorKey) =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-on-surface placeholder:text-on-surface-variant/60
     focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20
     transition-colors duration-150`;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Assignments</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Manage assignments and reviews</p>
              </div>
              {canCreate && (
                <Link
                  to={routes.assignment.create}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                  Create Assignment
                </Link>
              )}
            </div>
          </div>

          <ScaleIn duration={400} delay={50}>
            <div className="p-gutter-lg">
              <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-md border-b border-outline-variant/60 flex items-center gap-gutter-md">
                  <input
                    type="text"
                    placeholder="Search assignments..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className={inputClasses()}
                  />
                </div>

                <div className="p-gutter-lg">
                  {loading ? (
                    <TableSkeleton rowCount={4} />
                  ) : filtered.length === 0 ? (
                    <div className="py-gutter-lg text-center">
                      <p className="font-body text-body-sm text-on-surface-variant mb-gutter-md">No assignments found</p>
                      {canCreate && (
                        <Link
                          to={routes.assignment.create}
                          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                          Create Assignment
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-surface-container-low border-b border-outline-variant/60">
                            <th className="p-gutter-md font-label text-label-sm text-umber">Title</th>
                            <th className="p-gutter-md font-label text-label-sm text-umber">Type</th>
                            <th className="p-gutter-md font-label text-label-sm text-umber">Assigned To</th>
                            <th className="p-gutter-md font-label text-label-sm text-umber">Status</th>
                            <th className="p-gutter-md font-label text-label-sm text-umber">Due Date</th>
                            <th className="p-gutter-md font-label text-label-sm text-umber">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filtered.map((assign, index) => (
                            <tr key={assign.id} className="border-b border-outline-variant/30 hover:bg-surface-container-low/50 transition-colors duration-150" style={{ animationDelay: `${index * 50}ms` }}>
                              <td className="p-gutter-md font-body text-body-sm text-on-surface">
                                <Link
                                  to={routes.assignment.detail(assign.id)}
                                  className="font-label text-label-md text-primary hover:text-primary-hover hover:underline transition-colors duration-150"
                                >
                                  {assign.title}
                                </Link>
                              </td>
                              <td className="p-gutter-md font-body text-body-sm text-on-surface">{assign.type}</td>
                              <td className="p-gutter-md font-body text-body-sm text-on-surface">{assign.assignedToName}</td>
                              <td className="p-gutter-md">
                                <span className={`inline-flex items-center justify-center min-w-[60px] rounded-md px-2 py-1 text-[10px] font-label uppercase tracking-wider ${statusVariant(assign.status)}`}>
                                  {assign.status?.replace('_', ' ')}
                                </span>
                              </td>
                              <td className="p-gutter-md font-body text-body-sm text-on-surface">{formatDate(assign.dueDate)}</td>
                              <td className="p-gutter-md">
                                <Link
                                  to={routes.assignment.detail(assign.id)}
                                  className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-2.5 py-1.5 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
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
          </ScaleIn>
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

export default AssignmentListPage;
