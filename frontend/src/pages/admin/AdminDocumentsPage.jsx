import { useState, useMemo } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';

const DOCUMENT_TYPES = [
  'certificate', 'report', 'receipt', 'evidence', 'contract', 'invoice', 'other',
];

const ENTITY_TYPES = ['organisation', 'programme', 'activity', 'disbursement', 'attestation'];

const STATUS_OPTIONS = ['all', 'pending', 'approved', 'rejected', 'draft'];

const mockDocuments = [
  {
    id: 1,
    title: 'Annual Financial Report 2024',
    type: 'report',
    entityType: 'organisation',
    entityName: 'LoveAll Foundation',
    uploadedBy: 'Admin User',
    uploadDate: '2024-12-15',
    status: 'approved',
    version: 1,
    size: '2.4 MB',
    reviewedBy: 'Director',
    reviewedDate: '2024-12-16',
    tags: ['annual', 'finance', 'audit'],
  },
  {
    id: 2,
    title: 'Programme Completion Certificate',
    type: 'certificate',
    entityType: 'programme',
    entityName: 'Education Initiative',
    uploadedBy: 'Field Worker',
    uploadDate: '2024-12-10',
    status: 'pending',
    version: 1,
    size: '512 KB',
    reviewedBy: null,
    reviewedDate: null,
    tags: ['education', 'completion'],
  },
  {
    id: 3,
    title: 'Expense Receipts - Q4 2024',
    type: 'receipt',
    entityType: 'activity',
    entityName: 'Community Workshop',
    uploadedBy: 'Finance Officer',
    uploadDate: '2024-12-08',
    status: 'approved',
    version: 2,
    size: '3.1 MB',
    reviewedBy: 'Finance Lead',
    reviewedDate: '2024-12-09',
    tags: ['expenses', 'quarterly'],
  },
  {
    id: 4,
    title: 'Medical Camp Evidence Photos',
    type: 'evidence',
    entityType: 'activity',
    entityName: 'Health Camp - Village A',
    uploadedBy: 'Field Worker',
    uploadDate: '2024-12-05',
    status: 'pending',
    version: 1,
    size: '15.2 MB',
    reviewedBy: null,
    reviewedDate: null,
    tags: ['health', 'photos', 'evidence'],
  },
  {
    id: 5,
    title: 'Vendor Contract - Supplies',
    type: 'contract',
    entityType: 'programme',
    entityName: 'Women Empowerment',
    uploadedBy: 'Programme Manager',
    uploadDate: '2024-12-01',
    status: 'rejected',
    version: 1,
    size: '845 KB',
    reviewedBy: 'Legal Counsel',
    reviewedDate: '2024-12-03',
    tags: ['legal', 'vendor'],
  },
  {
    id: 6,
    title: 'Invoice - Tree Plantation Materials',
    type: 'invoice',
    entityType: 'disbursement',
    entityName: 'Environmental Protection',
    uploadedBy: 'Procurement Officer',
    uploadDate: '2024-11-28',
    status: 'approved',
    version: 1,
    size: '1.2 MB',
    reviewedBy: 'Finance Lead',
    reviewedDate: '2024-11-29',
    tags: ['procurement', 'environment'],
  },
  {
    id: 7,
    title: 'Attestation Evidence - School Renovation',
    type: 'evidence',
    entityType: 'attestation',
    entityName: 'School Building Repair',
    uploadedBy: 'Verifier',
    uploadDate: '2024-11-25',
    status: 'approved',
    version: 1,
    size: '4.7 MB',
    reviewedBy: 'Senior Verifier',
    reviewedDate: '2024-11-26',
    tags: ['attestation', 'construction'],
  },
  {
    id: 8,
    title: 'Draft Programme Proposal',
    type: 'other',
    entityType: 'programme',
    entityName: 'New Initiative 2025',
    uploadedBy: 'Programme Manager',
    uploadDate: '2024-11-20',
    status: 'draft',
    version: 1,
    size: '2.1 MB',
    reviewedBy: null,
    reviewedDate: null,
    tags: ['draft', 'proposal'],
  },
];

const getStatusBadge = (status) => {
  const styles = {
    approved: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    rejected: 'bg-red-100 text-red-800',
    draft: 'bg-gray-100 text-gray-800',
  };
  return <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status] || styles.draft}`}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
};

const getTypeBadge = (type) => {
  const colors = {
    certificate: 'bg-blue-100 text-blue-800',
    report: 'bg-purple-100 text-purple-800',
    receipt: 'bg-green-100 text-green-800',
    evidence: 'bg-orange-100 text-orange-800',
    contract: 'bg-red-100 text-red-800',
    invoice: 'bg-indigo-100 text-indigo-800',
    other: 'bg-gray-100 text-gray-800',
  };
  return <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[type] || colors.other}`}>{type.charAt(0).toUpperCase() + type.slice(1)}</span>;
};

const getEntityBadge = (entityType) => {
  const colors = {
    organisation: 'bg-primary/10 text-primary',
    programme: 'bg-purple-100 text-purple-800',
    activity: 'bg-green-100 text-green-800',
    disbursement: 'bg-orange-100 text-orange-800',
    attestation: 'bg-blue-100 text-blue-800',
  };
  return <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[entityType] || colors.organisation}`}>{entityType.charAt(0).toUpperCase() + entityType.slice(1)}</span>;
};

export function AdminDocumentsPage() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterEntityType, setFilterEntityType] = useState('all');
  const [sortBy, setSortBy] = useState('uploadDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(null);
  const [showVersionModal, setShowVersionModal] = useState(null);
  const [showAuditModal, setShowAuditModal] = useState(null);

  const filteredDocuments = useMemo(() => {
    let result = mockDocuments.filter((doc) => {
      const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.uploadedBy.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'all' || doc.status === filterStatus;
      const matchesType = filterType === 'all' || doc.type === filterType;
      const matchesEntity = filterEntityType === 'all' || doc.entityType === filterEntityType;
      return matchesSearch && matchesStatus && matchesType && matchesEntity;
    });

    result.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [searchQuery, filterStatus, filterType, filterEntityType, sortBy, sortOrder]);

  const pendingCount = mockDocuments.filter((d) => d.status === 'pending').length;
  const approvedCount = mockDocuments.filter((d) => d.status === 'approved').length;
  const rejectedCount = mockDocuments.filter((d) => d.status === 'rejected').length;
  const draftCount = mockDocuments.filter((d) => d.status === 'draft').length;

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredDocuments.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredDocuments.map((d) => d.id)));
    }
  };

  const handleBulkAction = (action) => {
    if (selectedIds.size === 0) return;
    const actionLabels = {
      approve: 'approve',
      reject: 'reject',
      download: 'download',
      delete: 'delete',
    };
    alert(`Bulk ${actionLabels[action]} ${selectedIds.size} documents - implement API call`);
    setSelectedIds(new Set());
  };

  const StatCard = ({ label, value, color }) => (
    <div className="bg-surface-border rounded-xl p-4 border text-center">
      <p className="text-sm text-on-surface-variant">{label}</p>
      <p className="font-headline text-headline-lg text-umber mt-1" style={{ color }}>{value}</p>
    </div>
  );

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-umber">Document Management</h1>
            <p className="text-on-surface-variant mt-1">Review, approve, and organise organisational documents</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowUploadModal(true)}>
            📤 Upload Document
          </button>
        </div>

        <div className="grid sm:grid-cols-4 gap-4">
          <StatCard label="Total Documents" value={mockDocuments.length} color="inherit" />
          <StatCard label="Pending Review" value={pendingCount} color="#f59e0b" />
          <StatCard label="Approved" value={approvedCount} color="#10b981" />
          <StatCard label="Rejected" value={rejectedCount} color="#ef4444" />
        </div>

        <div className="bg-surface-border rounded-xl p-4 border">
          <div className="flex flex-wrap gap-2 mb-4" role="tablist">
            {STATUS_OPTIONS.map((status) => {
              const count = status === 'all' ? mockDocuments.length :
                status === 'pending' ? pendingCount :
                status === 'approved' ? approvedCount :
                status === 'rejected' ? rejectedCount : draftCount;
              return (
                <button
                  key={status}
                  role="tab"
                  aria-selected={activeTab === status}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === status
                      ? 'bg-primary text-white'
                      : 'text-on-surface-variant hover:bg-surface-hover'
                  }`}
                  onClick={() => setActiveTab(status)}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)} <span className="ml-1 px-2 py-0.5 text-xs bg-white/20 rounded-full">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input sm:col-span-2 lg:col-span-2"
            />
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input">
              <option value="all">All Types</option>
              {DOCUMENT_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
            <select value={filterEntityType} onChange={(e) => setFilterEntityType(e.target.value)} className="input">
              <option value="all">All Entities</option>
              {ENTITY_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input">
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        {selectedIds.size > 0 && (
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="font-medium text-primary">{selectedIds.size} documents selected</span>
            <div className="flex gap-2">
              <button className="btn btn-secondary btn-sm" onClick={() => handleBulkAction('approve')}>✓ Approve</button>
              <button className="btn btn-secondary btn-sm" onClick={() => handleBulkAction('reject')}>✕ Reject</button>
              <button className="btn btn-ghost btn-sm" onClick={() => handleBulkAction('download')}>⬇️ Download</button>
              <button className="btn btn-ghost btn-sm text-error" onClick={() => handleBulkAction('delete')}>🗑️ Delete</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedIds(new Set())}>Clear</button>
            </div>
          </div>
        )}

        <div className="bg-surface-border rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-hover">
                <tr className="text-left text-on-surface-variant border-b border-border">
                  <th className="p-3 w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === filteredDocuments.length && filteredDocuments.length > 0}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 accent-primary"
                    />
                  </th>
                  <th className="p-3 font-medium cursor-pointer hover:text-umber" onClick={() => handleSort('title')}>
                    Document {sortBy === 'title' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="p-3 font-medium hidden sm:table-cell cursor-pointer hover:text-umber" onClick={() => handleSort('type')}>
                    Type {sortBy === 'type' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="p-3 font-medium hidden md:table-cell cursor-pointer hover:text-umber" onClick={() => handleSort('entityType')}>
                    Entity {sortBy === 'entityType' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="p-3 font-medium hidden lg:table-cell cursor-pointer hover:text-umber" onClick={() => handleSort('uploadedBy')}>
                    Uploaded By {sortBy === 'uploadedBy' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="p-3 font-medium cursor-pointer hover:text-umber" onClick={() => handleSort('uploadDate')}>
                    Date {sortBy === 'uploadDate' && (sortOrder === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="p-3 font-medium hidden sm:table-cell">Status</th>
                  <th className="p-3 font-medium hidden md:table-cell">Version</th>
                  <th className="p-3 font-medium hidden md:table-cell">Size</th>
                  <th className="p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocuments.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-12 text-center text-on-surface-variant">No documents found</td>
                  </tr>
                ) : (
                  filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="border-b border-border/50 hover:bg-surface-hover transition-colors">
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(doc.id)}
                          onChange={() => toggleSelect(doc.id)}
                          className="w-4 h-4 accent-primary"
                        />
                      </td>
                      <td className="p-3 font-medium text-umber">{doc.title}</td>
                      <td className="p-3 hidden sm:table-cell">{getTypeBadge(doc.type)}</td>
                      <td className="p-3 hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          {getEntityBadge(doc.entityType)}
                          <span className="text-on-surface-variant">{doc.entityName}</span>
                        </div>
                      </td>
                      <td className="p-3 hidden lg:table-cell text-on-surface-variant">{doc.uploadedBy}</td>
                      <td className="p-3 text-on-surface-variant">{doc.uploadDate}</td>
                      <td className="p-3 hidden sm:table-cell">{getStatusBadge(doc.status)}</td>
                      <td className="p-3 hidden md:table-cell text-on-surface-variant">v{doc.version}</td>
                      <td className="p-3 hidden md:table-cell text-on-surface-variant">{doc.size}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          <button className="btn btn-ghost btn-sm" onClick={() => setShowPreviewModal(doc)} aria-label="Preview">👁️</button>
                          <button className="btn btn-ghost btn-sm" aria-label="Download">⬇️</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setShowVersionModal(doc)} aria-label="Versions">📜</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setShowAuditModal(doc)} aria-label="Audit Trail">📋</button>
                          {doc.status === 'pending' && (
                            <>
                              <button className="btn btn-ghost btn-sm text-green-600" aria-label="Approve">✓</button>
                              <button className="btn btn-ghost btn-sm text-red-600" aria-label="Reject">✕</button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-border flex items-center justify-between text-sm text-on-surface-variant">
            <span>Showing {filteredDocuments.length} of {mockDocuments.length} documents</span>
            <div className="flex gap-2">
              <button className="btn btn-ghost btn-sm">Previous</button>
              <button className="btn btn-ghost btn-sm">Next</button>
            </div>
          </div>
        </div>

        {showPreviewModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowPreviewModal(null)}>
            <div className="bg-surface rounded-xl max-w-3xl w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-headline text-headline-sm text-umber">Document Preview</h3>
                <button className="btn btn-ghost" onClick={() => setShowPreviewModal(null)}>✕</button>
              </div>
              <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                <div className="flex items-start gap-4">
                  <div className="text-6xl">📄</div>
                  <div className="flex-1">
                    <h4 className="font-headline text-headline-md text-umber">{showPreviewModal.title}</h4>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {getTypeBadge(showPreviewModal.type)}
                      {getEntityBadge(showPreviewModal.entityType)}
                      {getStatusBadge(showPreviewModal.status)}
                    </div>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div><p className="text-on-surface-variant">Entity</p><p className="font-medium text-umber">{showPreviewModal.entityName}</p></div>
                  <div><p className="text-on-surface-variant">Uploaded By</p><p className="font-medium text-umber">{showPreviewModal.uploadedBy}</p></div>
                  <div><p className="text-on-surface-variant">Upload Date</p><p className="font-medium text-umber">{showPreviewModal.uploadDate}</p></div>
                  <div><p className="text-on-surface-variant">File Size</p><p className="font-medium text-umber">{showPreviewModal.size}</p></div>
                  <div><p className="text-on-surface-variant">Version</p><p className="font-medium text-umber">v{showPreviewModal.version}</p></div>
                  {showPreviewModal.reviewedBy && (
                    <>
                      <div><p className="text-on-surface-variant">Reviewed By</p><p className="font-medium text-umber">{showPreviewModal.reviewedBy}</p></div>
                      <div><p className="text-on-surface-variant">Review Date</p><p className="font-medium text-umber">{showPreviewModal.reviewedDate}</p></div>
                    </>
                  )}
                </div>
                <div className="pt-4 border-t border-border">
                  <p className="text-on-surface-variant">Tags: {showPreviewModal.tags.join(', ')}</p>
                </div>
                <div className="flex gap-2 pt-4">
                  <button className="btn btn-primary">⬇️ Download</button>
                  <button className="btn btn-secondary">📜 View Versions</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showVersionModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowVersionModal(null)}>
            <div className="bg-surface rounded-xl max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-headline text-headline-sm text-umber">Version History - {showVersionModal.title}</h3>
                <button className="btn btn-ghost" onClick={() => setShowVersionModal(null)}>✕</button>
              </div>
              <div className="p-4 space-y-3">
                {Array.from({ length: showVersionModal.version }, (_, i) => {
                  const v = showVersionModal.version - i;
                  return (
                    <div key={v} className="flex items-center justify-between p-3 bg-surface-border rounded-lg">
                      <div>
                        <p className="font-medium text-umber">Version {v}</p>
                        <p className="text-sm text-on-surface-variant">Updated by {showVersionModal.uploadedBy} • 2024-12-{15 - i}</p>
                      </div>
                      {v !== showVersionModal.version && <button className="btn btn-ghost btn-sm">Restore</button>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {showAuditModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAuditModal(null)}>
            <div className="bg-surface rounded-xl max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-headline text-headline-sm text-umber">Audit Trail - {showAuditModal.title}</h3>
                <button className="btn btn-ghost" onClick={() => setShowAuditModal(null)}>✕</button>
              </div>
              <div className="p-4 space-y-3">
                <div className="border-l-2 border-primary pl-4">
                  <p className="text-sm text-on-surface-variant">Created by {showAuditModal.uploadedBy}</p>
                  <p className="font-medium text-umber">{showAuditModal.uploadDate}</p>
                </div>
                {showAuditModal.reviewedBy && (
                  <div className="border-l-2 border-green-500 pl-4">
                    <p className="text-sm text-on-surface-variant">Reviewed by {showAuditModal.reviewedBy}</p>
                    <p className="font-medium text-green-700">{showAuditModal.reviewedDate} • {showAuditModal.status === 'approved' ? 'Approved' : 'Rejected'}</p>
                  </div>
                )}
                <div className="border-l-2 border-gray-400 pl-4">
                  <p className="text-sm text-on-surface-variant">Version {showAuditModal.version} created</p>
                  <p className="font-medium text-umber">Latest update</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {showUploadModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowUploadModal(false)}>
            <div className="bg-surface rounded-xl max-w-xl w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-headline text-headline-sm text-umber">Upload New Document</h3>
                <button className="btn btn-ghost" onClick={() => setShowUploadModal(false)}>✕</button>
              </div>
              <div className="p-6 space-y-4">
                <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                  <p className="text-lg font-medium text-umber">Drag & drop or click to select</p>
                  <p className="text-sm text-on-surface-variant mt-1">PDF, DOC, XLS, Images • Max 10MB</p>
                  <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" className="hidden" />
                </div>
                <div className="space-y-3">
                  <input type="text" placeholder="Document Title *" className="input w-full" />
                  <textarea placeholder="Description" rows={2} className="input w-full" />
                  <select className="input w-full"><option>Document Type</option>{DOCUMENT_TYPES.map(t => <option key={t}>{t}</option>)}</select>
                  <select className="input w-full"><option>Entity Type</option>{ENTITY_TYPES.map(t => <option key={t}>{t}</option>)}</select>
                  <input type="text" placeholder="Entity Name / ID *" className="input w-full" />
                  <input type="text" placeholder="Tags (comma separated)" className="input w-full" />
                </div>
                <div className="flex gap-2 justify-end pt-4">
                  <button className="btn btn-secondary" onClick={() => setShowUploadModal(false)}>Cancel</button>
                  <button className="btn btn-primary">Upload Document</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}

export default AdminDocumentsPage;