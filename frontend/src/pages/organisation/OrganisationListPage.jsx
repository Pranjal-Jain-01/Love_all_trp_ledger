// Organisation List Page
// Mirrors backend organisation list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp } from '../../components/animations';
import { TableSkeleton } from '@/components/skeletons';

export function OrganisationListPage() {
  const { organisations, currentOrganisation, switchOrganisation, loading, refreshOrganisations } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [search, setSearch] = useState('');

  const canCreate = hasPermission('org:create');
  const filteredOrgs = organisations.filter(org =>
    org.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSwitch = (orgId) => {
    switchOrganisation(orgId);
  };

  const roleVariant = (role) => {
    switch (role) {
      case 'owner':
        return 'bg-warning/10 text-warning border border-warning/20';
      case 'admin':
        return 'bg-error/10 text-error border border-error/20';
      case 'manager':
        return 'bg-info-container text-info border border-info/20';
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
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Organisations</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Manage your organisations</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {canCreate && (
                  <Link
                    to={routes.organisation.create}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                    Create Organisation
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-gutter-md border-b border-outline-variant/60 flex items-center gap-gutter-md">
                <input
                  type="text"
                  placeholder="Search organisations..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={inputClasses()}
                />
              </div>

              <div className="p-gutter-lg">
                {loading ? (
                  <div className="flex flex-col items-center gap-gutter-sm py-gutter-xl">
                    <TableSkeleton rowCount={4} />
                  </div>
                ) : filteredOrgs.length === 0 ? (
                  <div className="py-gutter-lg text-center">
                    <p className="font-body text-body-sm text-on-surface-variant">No organisations found</p>
                    {canCreate && (
                      <Link
                        to={routes.organisation.create}
                        className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 mt-gutter-md"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                        Create Your First Organisation
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant">
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Name</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Role</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Members</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Created</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrgs.map((org, i) => (
                          <tr key={org.id} className={`border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150 ${currentOrganisation?.id === org.id ? 'bg-surface-container-low/40' : ''}`}>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">
                              <div className="flex items-center gap-gutter-sm">
                                <span className="flex items-center justify-center w-6 h-6 rounded-md bg-primary text-on-primary font-mono text-[11px] font-semibold">
                                  {org.name?.charAt(0)?.toUpperCase()}
                                </span>
                                <span>{org.name}</span>
                              </div>
                            </td>
                            <td className="p-gutter-sm">
                              <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${roleVariant(org.userRole)}`}>
                                {org.userRole}
                              </span>
                            </td>
                            <td className="p-gutter-sm">
                              <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${org.isActive ? 'bg-success/10 text-success border border-success/20' : 'bg-surface-container-low text-on-surface-variant border border-outline-variant/60'}`}>
                                {org.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="p-gutter-sm font-mono text-sm text-on-surface text-right">{org.memberCount || 0}</td>
                            <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{formatDate(org.createdAt)}</td>
                            <td className="p-gutter-sm text-right">
                              <div className="flex items-center gap-gutter-xs">
                                {currentOrganisation?.id !== org.id && (
                                  <button
                                    onClick={() => handleSwitch(org.id)}
                                    className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                                  >
                                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">logout</span>
                                    Switch
                                  </button>
                                )}
                                <Link
                                  to={routes.organisation.detail(org.id)}
                                  className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">visibility</span>
                                  View
                                </Link>
                              </div>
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

export default OrganisationListPage;
