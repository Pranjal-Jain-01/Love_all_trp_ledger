import { useState, useEffect } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function AdminOrganisationsPage() {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Navigation items for Admin sidebar
  const adminNavigationItems = [
    { path: '/admin-dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/admin-organisations', label: 'Organisations', icon: 'corporate_fare' },
    { path: '/admin-users', label: 'Users', icon: 'group' },
    { path: '/admin-programmes', label: 'Programmes', icon: 'folder_open' },
    { path: '/field-submissions', label: 'Activities', icon: 'fact_check' },
    { path: '/admin-assignments', label: 'Assignments', icon: 'assignment_ind' },
    { path: '/finance-contributions', label: 'Contributions', icon: 'savings' },
    { path: '/finance-dashboard', label: 'Fund Management', icon: 'account_balance_wallet' },
    { path: '/admin-org-profile', label: 'Partners', icon: 'handshake' },
    { path: '/verifier-dashboard', label: 'Compliance', icon: 'verified_user' },
    { path: '/admin-documents', label: 'Documents', icon: 'description' },
    { path: '/finance-transfers', label: 'Disbursements', icon: 'swap_horiz' },
    { path: '/public-ledger', label: 'Ledger', icon: 'receipt_long' },
    { path: '/admin-analytics', label: 'Analytics', icon: 'analytics' },
    { path: '/admin-settings', label: 'Settings', icon: 'settings' },
  ];

  const breadcrumbs = [
    { label: 'Admin', href: '/admin-dashboard' },
    { label: 'Organisations' },
  ];

  useEffect(() => {
    loadOrganisations();
  }, []);

  const loadOrganisations = async () => {
    setLoading(true);
    try {
      // Admin API call to fetch all organisations
      // For now using mock data
      const mockOrgs = [
        {
          id: 'org-1',
          name: 'Sahyadri Rural Trust',
          ownerName: 'Priya Nair',
          memberCount: 24,
          programmeCount: 7,
          isActive: true,
          createdAt: '2024-01-15'
        },
        {
          id: 'org-2',
          name: 'Test Organisation',
          ownerName: 'Org Admin',
          memberCount: 3,
          programmeCount: 2,
          isActive: true,
          createdAt: '2024-03-20'
        },
        {
          id: 'org-3',
          name: 'Rural Development Foundation',
          ownerName: 'Admin User',
          memberCount: 12,
          programmeCount: 4,
          isActive: false,
          createdAt: '2024-06-10'
        },
      ];
      setOrgs(mockOrgs);
    } catch (err) {
      console.error('Failed to load organisations:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = orgs.filter(o =>
    o.name?.toLowerCase().includes(search.toLowerCase()) &&
    (!statusFilter || (o.isActive ? 'active' : 'inactive') === statusFilter)
  );

  return (
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute="/admin-organisations"
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Admin Workspace"
      breadcrumbs={breadcrumbs}
      user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-umber">Organisation Management</h1>
          <p className="font-body text-body-md text-on-surface-variant">Manage all organisations in the system</p>
        </div>
        <a href="/org-register" className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors cursor-pointer self-start">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">domain_add</span>
          <span>Register New Organisation</span>
        </a>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="p-gutter-lg border-b border-outline-variant">
          <div className="flex flex-col sm:flex-row gap-gutter-md">
            <div className="flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder="Search organisations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-umber placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              />
            </div>
            <div className="min-w-[180px]">
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-umber focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20">
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div className="p-gutter-lg">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" aria-label="Loading"></div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <span className="material-symbols-outlined text-[48px] text-on-surface-variant/50" aria-hidden="true">business</span>
              <p className="font-body text-body-md text-on-surface-variant mt-4">No organisations found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Name</th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Owner</th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Members</th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Programmes</th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Status</th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Created</th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filtered.map((org, i) => (
                    <tr key={org.id} className="hover:bg-surface-container/50 transition-colors animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
                      <td className="px-gutter-md py-3 font-body text-body-md text-umber font-medium">
                        <Link to={`/admin/organisations/${org.id}`} className="text-primary hover:underline">
                          {org.name}
                        </Link>
                      </td>
                      <td className="px-gutter-md py-3 font-body text-body-md text-on-surface-variant">{org.ownerName}</td>
                      <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber tabular-nums">{org.memberCount || 0}</td>
                      <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface-variant">{org.programmeCount || 0}</td>
                      <td className="px-gutter-md py-3">
                        <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${org.isActive ? 'bg-success-container text-on-success-container' : 'bg-surface-container-high text-on-surface-variant'}`}>
                          {org.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface-variant">{formatDate(org.createdAt)}</td>
                      <td className="px-gutter-md py-3">
                        <div className="flex items-center gap-gutter-sm">
                          <Link to={`/admin/organisations/${org.id}`} className="inline-flex items-center gap-1 px-gutter-sm py-1.5 rounded-md border border-outline-variant bg-surface-container-lowest text-umber font-label text-label-sm hover:bg-surface-container-low transition-colors">
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">visibility</span>
                            <span>View</span>
                          </Link>
                          <button className="inline-flex items-center gap-1 px-gutter-sm py-1.5 rounded-md border border-outline-variant bg-surface-container-lowest text-umber font-label text-label-sm hover:bg-surface-container-low transition-colors">
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
                            <span>Edit</span>
                          </button>
                          <button className="inline-flex items-center gap-1 px-gutter-sm py-1.5 rounded-md border border-error/50 bg-error-container/50 text-error font-label text-label-sm hover:bg-error-container/70 transition-colors">
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{org.isActive ? 'pause_circle' : 'play_circle'}</span>
                            <span>{org.isActive ? 'Suspend' : 'Activate'}</span>
                          </button>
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
    </PageLayout>
  );
}

export default AdminOrganisationsPage;