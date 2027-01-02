import { useState, useEffect, useMemo, useCallback } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { StaggeredList, ScaleIn } from '../../components/animations';
import { TableSkeleton } from '@/components/skeletons';
import { documentService } from '../../services/document/document.service';
import { organisationService } from '../../services/organisation/organisation.service';
import { programmeService } from '../../services/programme/programme.service';
import { useAuth } from '../../context/AuthContext';

const DOCUMENT_TYPES = [
  'certificate', 'report', 'receipt', 'evidence', 'contract', 'invoice', 'other',
];

const ENTITY_TYPES = [
  { value: 'ORGANISATION', label: 'Organisation' },
  { value: 'PROGRAMME', label: 'Programme' },
  { value: 'ACTIVITY', label: 'Activity' },
  { value: 'DISBURSEMENT', label: 'Disbursement' },
  { value: 'ATTESTATION', label: 'Attestation' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'draft', label: 'Draft' },
];

const SORT_OPTIONS = [
  { value: 'uploadDate', label: 'Upload Date' },
  { value: 'title', label: 'Title' },
  { value: 'type', label: 'Type' },
  { value: 'entityType', label: 'Entity' },
  { value: 'uploadedBy', label: 'Uploaded By' },
  { value: 'size', label: 'Size' },
];

const getStatusBadge = (status) => {
  if (!status) return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">—</span>;
  const styles = {
    approved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    draft: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  };
  return (
    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${styles[status] || styles.draft}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

const getTypeBadge = (type) => {
  if (!type) return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">—</span>;
  const colors = {
    certificate: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    report: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    receipt: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    evidence: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    contract: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    invoice: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
    other: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  };
  return (
    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${colors[type] || colors.other}`}>
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </span>
  );
};

const getEntityBadge = (entityType) => {
  if (!entityType) return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">—</span>;
  const colors = {
    ORGANISATION: 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-light',
    PROGRAMME: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    ACTIVITY: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    DISBURSEMENT: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    ATTESTATION: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  };
  return (
    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${colors[entityType] || colors.ORGANISATION}`}>
      {entityType.charAt(0).toUpperCase() + entityType.slice(1).toLowerCase()}
    </span>
  );
};

const formatFileSize = (bytes) => {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const StatCard = ({ label, value, color, icon }) => (
  <div className="bg-surface-border rounded-xl p-5 border transition-hover">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-on-surface-variant font-medium">{label}</p>
        <p className="font-headline text-headline-lg text-umber mt-1" style={{ color: color === 'inherit' ? undefined : color }}>
          {value}
        </p>
      </div>
      {icon && <div className="text-2xl opacity-60">{icon}</div>}
    </div>
  </div>
);

export function AdminDocumentsPage() {
  const { isAuthenticated, hasPermission, selectedRole, ROLE_DEFAULT_ROUTES } = useAuth();

  // Data state
  const [documents, setDocuments] = useState([]);
  const [organisations, setOrganisations] = useState([]);
  const [programmes, setProgrammes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterEntityType, setFilterEntityType] = useState('all');
  const [sortBy, setSortBy] = useState('uploadDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Authorisation guard: computed early so it can gate both the early return
  // and the data-fetching effect without skipping any hooks.
  const authorized = isAuthenticated && hasPermission('admin-documents');

  // --- All hooks run unconditionally (Rules of Hooks) ---
  // Placed before every early return so React calls them in the same order on
  // every render, regardless of authorization state.

  // Modal state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(null);
  const [showVersionModal, setShowVersionModal] = useState(null);
  const [showAuditModal, setShowAuditModal] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Upload form state
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    type: '',
    entityType: 'ORGANISATION',
    entityId: '',
    tags: '',
    file: null,
  });
  const [uploadErrors, setUploadErrors] = useState({});
  const [isUploading, setIsUploading] = useState(false);

  // Computed stats
  const stats = useMemo(() => ({
    total: totalCount,
    pending: documents.filter(d => d.status === 'pending').length,
    approved: documents.filter(d => d.status === 'approved').length,
    rejected: documents.filter(d => d.status === 'rejected').length,
    draft: documents.filter(d => d.status === 'draft').length,
  }), [documents, totalCount]);

  // Fetch documents
  const fetchDocuments = useCallback(async () => {
    if (!authorized) return;
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: currentPage,
        limit: pageSize,
        search: searchQuery,
        sortBy,
        sortOrder,
      };
      if (filterStatus !== 'all') params.status = filterStatus;
      if (filterType !== 'all') params.type = filterType;
      if (filterEntityType !== 'all') params.entityType = filterEntityType;
      const response = await documentService.list(params);
      // Handle backend response format: { success, message, data, pagination }
      const docs = response.data || response.documents || [];
      const pagination = response.pagination || {};
      setDocuments(docs);
      setTotalCount(pagination.total || response.total || response.count || 0);
      setTotalPages(pagination.totalPages || Math.ceil((pagination.total || response.total || response.count || 0) / pageSize));
    } catch (err) {
      setError(err.message || 'Failed to load documents');
      console.error('Error fetching documents:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, filterStatus, filterType, filterEntityType, sortBy, sortOrder, authorized]);

  // Fetch organisations and programmes for dropdowns
  const fetchEntities = useCallback(async () => {
    if (!authorized) return;
    try {
      const [orgs, progs] = await Promise.all([
        organisationService.list({ limit: 100 }),
        programmeService.list({ limit: 100 }),
      ]);
      setOrganisations(orgs.data || orgs || []);
      setProgrammes(progs.data || progs || []);
    } catch (err) {
      console.error('Error fetching entities:', err);
    }
  }, [authorized]);

  useEffect(() => {
    if (!authorized) return;
    fetchDocuments();
    fetchEntities();
  }, [fetchDocuments, fetchEntities, authorized]);

  // Get entity options based on selected entityType
  const entityOptions = useMemo(() => {
    switch (uploadForm.entityType) {
      case 'ORGANISATION':
        return organisations.map(o => ({ value: o.id, label: o.name }));
      case 'PROGRAMME':
        return programmes.map(p => ({ value: p.id, label: p.name }));
      default:
        return [];
    }
  }, [uploadForm.entityType, organisations, programmes]);

  // Authorisation guard: do not render the document management UI if the user
  // cannot access this page. Placed after all hooks so hook order is stable.
  if (!authorized) {
    const defaultRoute = ROLE_DEFAULT_ROUTES[selectedRole] || '/';
    return (
      <PageLayout>
        <ScaleIn delay={60} duration={400}>
          <div className="flex items-center justify-center h-64 text-center">
            <div>
              <h2 className="font-headline text-headline-md text-umber mb-2">Access Denied</h2>
            <p className="text-on-surface-variant mb-4">
              You do not have permission to view the Document Management page.
            </p>
            <button
              className="btn btn-primary"
              onClick={() => { window.location.href = defaultRoute; }}
            >
              Go to Dashboard
            </button>
          </div>
        </div>
        </ScaleIn>
      </PageLayout>
    );
  }

  // Handle sort
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Selection handlers
  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === documents.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(documents.map((d) => d.id)));
    }
  };

  // Bulk actions
  const handleBulkAction = async (action) => {
    if (selectedIds.size === 0) return;
    if (action === 'delete') {
      if (!window.confirm(`Delete ${selectedIds.size} selected document(s)?`)) return;
      try {
        await Promise.all([...selectedIds].map(id => documentService.delete(id)));
        setSelectedIds(new Set());
        await fetchDocuments();
      } catch (err) {
        alert(err.message || 'Failed to delete selected documents');
      }
      return;
    }
    // No backend endpoint exists for bulk approve/reject/download; those buttons stay disabled.
  };

  // Upload handlers
  const handleUploadFieldChange = (field, value) => {
    setUploadForm(prev => ({ ...prev, [field]: value }));
    if (uploadErrors[field]) {
      setUploadErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleUploadFieldChange('file', file);
      if (!uploadForm.title) {
        handleUploadFieldChange('title', file.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const validateUploadForm = () => {
    const errors = {};
    if (!uploadForm.title.trim()) errors.title = 'Title is required';
    if (!uploadForm.type) errors.type = 'Document type is required';
    if (!uploadForm.entityId) errors.entityId = 'Entity is required';
    if (!uploadForm.file) errors.file = 'File is required';
    setUploadErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!validateUploadForm()) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const metadata = {
        entityType: uploadForm.entityType,
        entityId: uploadForm.entityId,
        description: uploadForm.description,
        title: uploadForm.title,
        type: uploadForm.type,
        tags: uploadForm.tags.split(',').map(t => t.trim()).filter(Boolean),
      };

      await documentService.upload(
        uploadForm.file,
        metadata,
        (progress) => setUploadProgress(progress)
      );

      // Success - close modal and refresh
      setShowUploadModal(false);
      resetUploadForm();
      await fetchDocuments();
    } catch (err) {
      console.error('Upload error:', err);
      setUploadErrors({ submit: err.message || 'Upload failed. Please try again.' });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const resetUploadForm = () => {
    setUploadForm({
      title: '',
      description: '',
      type: '',
      entityType: 'ORGANISATION',
      entityId: '',
      tags: '',
      file: null,
    });
    setUploadErrors({});
    setUploadProgress(0);
  };

  const handleEntityTypeChange = (entityType) => {
    handleUploadFieldChange('entityType', entityType);
    handleUploadFieldChange('entityId', '');
  };

  // Render functions for modals
  const renderPreviewModal = () => {
    if (!showPreviewModal) return null;
    const doc = showPreviewModal;
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowPreviewModal(null)} role="dialog" aria-modal="true" aria-labelledby="preview-title">
        <div className="bg-surface rounded-xl max-w-3xl w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 id="preview-title" className="font-headline text-headline-sm text-umber">Document Preview</h3>
            <button className="btn btn-ghost" onClick={() => setShowPreviewModal(null)} aria-label="Close">✕</button>
          </div>
          <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
            <div className="flex items-start gap-4">
              <div className="text-6xl">📄</div>
              <div className="flex-1">
                <h4 className="font-headline text-headline-md text-umber">{doc.title || doc.originalName}</h4>
                <div className="flex flex-wrap gap-2 mt-2">
                  {getTypeBadge(doc.type)}
                  {getEntityBadge(doc.entityType)}
                  {getStatusBadge(doc.status)}
                </div>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div><p className="text-on-surface-variant">Entity</p><p className="font-medium text-umber">{doc.entityName || doc.entityId}</p></div>
              <div><p className="text-on-surface-variant">Uploaded By</p><p className="font-medium text-umber">{doc.uploadedBy?.name || doc.uploadedById}</p></div>
              <div><p className="text-on-surface-variant">Upload Date</p><p className="font-medium text-umber">{formatDate(doc.createdAt || doc.uploadDate)}</p></div>
              <div><p className="text-on-surface-variant">File Size</p><p className="font-medium text-umber">{formatFileSize(doc.size)}</p></div>
              <div><p className="text-on-surface-variant">Version</p><p className="font-medium text-umber">v{doc.version}</p></div>
              <div><p className="text-on-surface-variant">MIME Type</p><p className="font-medium text-umber">{doc.mimeType}</p></div>
              {doc.description && (
                <div className="sm:col-span-2"><p className="text-on-surface-variant">Description</p><p className="font-medium text-umber">{doc.description}</p></div>
              )}
            </div>
            <div className="flex gap-2 pt-4 border-t border-border">
              <button className="btn btn-primary" onClick={() => documentService.download(doc.id).then(blob => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = doc.originalName || doc.filename;
                a.click();
                URL.revokeObjectURL(url);
              })}>⬇️ Download</button>
              <button className="btn btn-secondary" onClick={() => { setShowPreviewModal(null); setShowVersionModal(doc); }}>📜 View Versions</button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderVersionModal = () => {
    if (!showVersionModal) return null;
    const doc = showVersionModal;
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowVersionModal(null)} role="dialog" aria-modal="true" aria-labelledby="version-title">
        <div className="bg-surface rounded-xl max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 id="version-title" className="font-headline text-headline-sm text-umber">Version History - {doc.title || doc.originalName}</h3>
            <button className="btn btn-ghost" onClick={() => setShowVersionModal(null)} aria-label="Close">✕</button>
          </div>
          <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
            {Array.from({ length: doc.version }, (_, i) => {
              const v = doc.version - i;
              return (
                <div key={v} className="flex items-center justify-between p-3 bg-surface-border rounded-lg">
                  <div>
                    <p className="font-medium text-umber">Version {v}</p>
                    <p className="text-sm text-on-surface-variant">Updated by {doc.uploadedBy?.name || doc.uploadedById} • {formatDate(doc.updatedAt || doc.createdAt)}</p>
                  </div>
                  {v !== doc.version && <button className="btn btn-ghost btn-sm" disabled title="Restore is not backed by a backend endpoint">Restore</button>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderAuditModal = () => {
    if (!showAuditModal) return null;
    const doc = showAuditModal;
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAuditModal(null)} role="dialog" aria-modal="true" aria-labelledby="audit-title">
        <div className="bg-surface rounded-xl max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 id="audit-title" className="font-headline text-headline-sm text-umber">Audit Trail - {doc.title || doc.originalName}</h3>
            <button className="btn btn-ghost" onClick={() => setShowAuditModal(null)} aria-label="Close">✕</button>
          </div>
          <div className="p-4 space-y-3">
            <div className="border-l-2 border-primary pl-4">
              <p className="text-sm text-on-surface-variant">Created by {doc.uploadedBy?.name || doc.uploadedById}</p>
              <p className="font-medium text-umber">{formatDate(doc.createdAt || doc.uploadDate)}</p>
            </div>
            {doc.reviewedBy && (
              <div className="border-l-2 border-green-500 pl-4">
                <p className="text-sm text-on-surface-variant">Reviewed by {doc.reviewedBy.name || doc.reviewedBy}</p>
                <p className="font-medium text-green-700">{formatDate(doc.reviewedDate)} • {doc.status === 'approved' ? 'Approved' : 'Rejected'}</p>
              </div>
            )}
            <div className="border-l-2 border-gray-400 pl-4">
              <p className="text-sm text-on-surface-variant">Version {doc.version} created</p>
              <p className="font-medium text-umber">Latest update</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderUploadModal = () => {
    if (!showUploadModal) return null;
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => { if (!isUploading) setShowUploadModal(false); }} role="dialog" aria-modal="true" aria-labelledby="upload-title">
        <div className="bg-surface rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 id="upload-title" className="font-headline text-headline-sm text-umber">Upload New Document</h3>
            <button className="btn btn-ghost" onClick={() => { if (!isUploading) { setShowUploadModal(false); resetUploadForm(); } }} aria-label="Close" disabled={isUploading}>✕</button>
          </div>
          <form onSubmit={handleUploadSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            {/* File Drop Zone */}
            <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              uploadForm.file ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
            }`}>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.txt"
                className="hidden"
                id="file-upload"
                onChange={handleFileChange}
                disabled={isUploading}
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                {uploadForm.file ? (
                  <div className="flex items-center justify-center gap-3 text-primary">
                    <span className="text-3xl">✅</span>
                    <div className="text-left">
                      <p className="font-medium text-umber">{uploadForm.file.name}</p>
                      <p className="text-sm text-on-surface-variant">{formatFileSize(uploadForm.file.size)}</p>
                    </div>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleUploadFieldChange('file', null)}>Remove</button>
                  </div>
                ) : (
                  <>
                    <p className="text-lg font-medium text-umber">Drag & drop or click to select</p>
                    <p className="text-sm text-on-surface-variant mt-1">PDF, DOC, XLS, Images, TXT • Max 10MB</p>
                  </>
                )}
              </label>
            </div>

            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Uploading...</span>
                  <span>{Math.round(uploadProgress)}%</span>
                </div>
                <div className="h-2 bg-surface-border rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}

            {/* Form Fields */}
            <div className="space-y-4">
              <div>
                <label className="label">Document Title <span className="text-error">*</span></label>
                <input
                  type="text"
                  placeholder="Enter document title"
                  value={uploadForm.title}
                  onChange={(e) => handleUploadFieldChange('title', e.target.value)}
                  className={`input w-full ${uploadErrors.title ? 'border-error' : ''}`}
                  disabled={isUploading}
                />
                {uploadErrors.title && <p className="text-sm text-error mt-1">{uploadErrors.title}</p>}
              </div>

              <div>
                <label className="label">Description</label>
                <textarea
                  placeholder="Optional description"
                  rows={2}
                  value={uploadForm.description}
                  onChange={(e) => handleUploadFieldChange('description', e.target.value)}
                  className="input w-full"
                  disabled={isUploading}
                />
              </div>

              <div>
                <label className="label">Document Type <span className="text-error">*</span></label>
                <select
                  value={uploadForm.type}
                  onChange={(e) => handleUploadFieldChange('type', e.target.value)}
                  className={`input w-full ${uploadErrors.type ? 'border-error' : ''}`}
                  disabled={isUploading}
                >
                  <option value="">Select type</option>
                  {DOCUMENT_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
                {uploadErrors.type && <p className="text-sm text-error mt-1">{uploadErrors.type}</p>}
              </div>

              <div>
                <label className="label">Entity Type <span className="text-error">*</span></label>
                <select
                  value={uploadForm.entityType}
                  onChange={(e) => handleEntityTypeChange(e.target.value)}
                  className="input w-full"
                  disabled={isUploading}
                >
                  {ENTITY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>

              <div>
                <label className="label">Entity <span className="text-error">*</span></label>
                <select
                  value={uploadForm.entityId}
                  onChange={(e) => handleUploadFieldChange('entityId', e.target.value)}
                  className={`input w-full ${uploadErrors.entityId ? 'border-error' : ''}`}
                  disabled={isUploading || entityOptions.length === 0}
                >
                  <option value="">Select {uploadForm.entityType === 'ORGANISATION' ? 'organisation' : 'programme'}</option>
                  {entityOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
                {entityOptions.length === 0 && uploadForm.entityType && (
                  <p className="text-sm text-on-surface-variant mt-1">No {uploadForm.entityType.toLowerCase()}s found</p>
                )}
                {uploadErrors.entityId && <p className="text-sm text-error mt-1">{uploadErrors.entityId}</p>}
              </div>

              <div>
                <label className="label">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g., finance, annual, audit"
                  value={uploadForm.tags}
                  onChange={(e) => handleUploadFieldChange('tags', e.target.value)}
                  className="input w-full"
                  disabled={isUploading}
                />
              </div>
            </div>

            {uploadErrors.submit && (
              <div className="bg-error/10 border border-error/30 rounded-lg p-3 text-error text-sm">
                {uploadErrors.submit}
              </div>
            )}

            <div className="flex gap-2 justify-end pt-4 border-t border-border">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { setShowUploadModal(false); resetUploadForm(); }}
                disabled={isUploading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isUploading || !uploadForm.file}
              >
                {isUploading ? 'Uploading...' : 'Upload Document'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  if (loading && documents.length === 0) {
    return (
      <PageLayout>
        <TableSkeleton rowCount={4} />
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-umber">Document Management</h1>
            <p className="text-on-surface-variant mt-1">Review, approve, and organise organisational documents</p>
          </div>
          <button className="btn btn-primary" onClick={() => { resetUploadForm(); setShowUploadModal(true); }} disabled={loading}>
            📤 Upload Document
          </button>
        </div>

        {/* Stats Cards */}
        <StaggeredList stagger={70} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard label="Total Documents" value={stats.total} color="inherit" icon="📁" />
          <StatCard label="Pending Review" value={stats.pending} color="#f59e0b" icon="⏳" />
          <StatCard label="Approved" value={stats.approved} color="#10b981" icon="✅" />
          <StatCard label="Rejected" value={stats.rejected} color="#ef4444" icon="❌" />
          <StatCard label="Draft" value={stats.draft} color="#6b7280" icon="📝" />
        </StaggeredList>

        {/* Error Alert */}
        {error && (
          <ScaleIn delay={0} duration={300}>
            <div className="bg-error/10 border border-error/30 rounded-xl p-4 flex items-center gap-3" role="alert">
              <span className="text-error">⚠️</span>
              <p className="text-error flex-1">{error}</p>
              <button className="btn btn-ghost btn-sm text-error" onClick={fetchDocuments}>Retry</button>
            </div>
          </ScaleIn>
        )}

        {/* Filters */}
        <div className="bg-surface-border rounded-xl p-4 border">
          {/* Status Tabs */}
          <div className="flex flex-wrap gap-2 mb-4" role="tablist" aria-label="Filter by status">
            {STATUS_OPTIONS.map((status) => {
              const count = status.value === 'all' ? stats.total :
                status.value === 'pending' ? stats.pending :
                status.value === 'approved' ? stats.approved :
                status.value === 'rejected' ? stats.rejected : stats.draft;
              return (
                <button
                  key={status.value}
                  role="tab"
                  aria-selected={filterStatus === status.value}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === status.value
                      ? 'bg-primary text-white'
                      : 'text-on-surface-variant hover:bg-surface-hover'
                  }`}
                  onClick={() => { setFilterStatus(status.value); setCurrentPage(1); }}
                >
                  {status.label} <span className="ml-1 px-2 py-0.5 text-xs bg-white/20 rounded-full">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Search & Filters */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="sm:col-span-2 lg:col-span-2 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">🔍</span>
              <input
                type="text"
                placeholder="Search documents by title, entity, or uploader..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                className="input pl-10"
                aria-label="Search documents"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}
              className="input"
              aria-label="Filter by type"
            >
              <option value="all">All Types</option>
              {DOCUMENT_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
            <select
              value={filterEntityType}
              onChange={(e) => { setFilterEntityType(e.target.value); setCurrentPage(1); }}
              className="input"
              aria-label="Filter by entity type"
            >
              <option value="all">All Entities</option>
              {ENTITY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => handleSort(e.target.value)}
                className="input flex-1"
                aria-label="Sort by"
              >
                {SORT_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
              <button
                className="btn btn-ghost"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                aria-label={`Sort ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
              >
                {sortOrder === 'asc' ? '▲' : '▼'}
              </button>
            </div>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {selectedIds.size > 0 && (
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="font-medium text-primary">{selectedIds.size} document{selectedIds.size !== 1 ? 's' : ''} selected</span>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-secondary btn-sm" disabled title="Bulk approve is not backed by a backend endpoint">✓ Approve</button>
              <button className="btn btn-secondary btn-sm" disabled title="Bulk reject is not backed by a backend endpoint">✕ Reject</button>
              <button className="btn btn-ghost btn-sm" disabled title="Bulk download is not backed by a backend endpoint">⬇️ Download</button>
              <button className="btn btn-ghost btn-sm text-error" onClick={() => handleBulkAction('delete')}>🗑️ Delete</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedIds(new Set())}>Clear</button>
            </div>
          </div>
        )}

        {/* Documents Table */}
        <div className="bg-surface-border rounded-xl border overflow-hidden">
          {documents.length === 0 && !loading ? (
            <div className="py-16 text-center">
              <div className="text-5xl mb-4">📄</div>
              <h3 className="font-headline text-headline-sm text-umber mb-2">No documents found</h3>
              <p className="text-on-surface-variant mb-4">
                {searchQuery || filterStatus !== 'all' || filterType !== 'all' || filterEntityType !== 'all'
                  ? 'Try adjusting your filters or search query'
                  : 'Upload your first document to get started'}
              </p>
              {(searchQuery || filterStatus !== 'all' || filterType !== 'all' || filterEntityType !== 'all') && (
                <button className="btn btn-secondary" onClick={() => {
                  setSearchQuery('');
                  setFilterStatus('all');
                  setFilterType('all');
                  setFilterEntityType('all');
                }}>
                  Clear Filters
                </button>
              )}
              {(!searchQuery && filterStatus === 'all' && filterType === 'all' && filterEntityType === 'all') && (
                <button className="btn btn-primary ml-2" onClick={() => { resetUploadForm(); setShowUploadModal(true); }}>
                  📤 Upload Document
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm" role="grid">
                  <thead className="bg-surface-hover">
                    <tr className="text-left text-on-surface-variant border-b border-border">
                      <th className="p-3 w-10">
                        <input
                          type="checkbox"
                          checked={selectedIds.size === documents.length && documents.length > 0}
                          onChange={toggleSelectAll}
                          className="w-4 h-4 accent-primary"
                          aria-label="Select all documents"
                        />
                      </th>
                      <th className="p-3 font-medium cursor-pointer hover:text-umber select-none" onClick={() => handleSort('title')}>
                        Document {sortBy === 'title' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}
                      </th>
                      <th className="p-3 font-medium hidden sm:table-cell cursor-pointer hover:text-umber select-none" onClick={() => handleSort('type')}>
                        Type {sortBy === 'type' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}
                      </th>
                      <th className="p-3 font-medium hidden md:table-cell cursor-pointer hover:text-umber select-none" onClick={() => handleSort('entityType')}>
                        Entity {sortBy === 'entityType' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}
                      </th>
                      <th className="p-3 font-medium hidden lg:table-cell cursor-pointer hover:text-umber select-none" onClick={() => handleSort('uploadedBy')}>
                        Uploaded By {sortBy === 'uploadedBy' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}
                      </th>
                      <th className="p-3 font-medium cursor-pointer hover:text-umber select-none" onClick={() => handleSort('uploadDate')}>
                        Date {sortBy === 'uploadDate' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}
                      </th>
                      <th className="p-3 font-medium hidden sm:table-cell">Status</th>
                      <th className="p-3 font-medium hidden md:table-cell cursor-pointer hover:text-umber select-none" onClick={() => handleSort('size')}>
                        Size {sortBy === 'size' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}
                      </th>
                      <th className="p-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map((doc, i) => (
                      <tr key={doc.id} className="border-b border-border/50 hover:bg-surface-hover transition-colors animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(doc.id)}
                            onChange={() => toggleSelect(doc.id)}
                            className="w-4 h-4 accent-primary"
                            aria-label={`Select ${doc.title || doc.originalName}`}
                          />
                        </td>
                        <td className="p-3 font-medium text-umber max-w-xs truncate" title={doc.title || doc.originalName}>
                          {doc.title || doc.originalName}
                        </td>
                        <td className="p-3 hidden sm:table-cell">{getTypeBadge(doc.type)}</td>
                        <td className="p-3 hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            {getEntityBadge(doc.entityType)}
                            <span className="text-on-surface-variant truncate max-w-xs">{doc.entityName || doc.entityId}</span>
                          </div>
                        </td>
                        <td className="p-3 hidden lg:table-cell text-on-surface-variant">
                          {doc.uploadedBy?.name || doc.uploadedById || '—'}
                        </td>
                        <td className="p-3 text-on-surface-variant whitespace-nowrap">{formatDate(doc.createdAt || doc.uploadDate)}</td>
                        <td className="p-3 hidden sm:table-cell">{getStatusBadge(doc.status)}</td>
                        <td className="p-3 hidden md:table-cell text-on-surface-variant">{formatFileSize(doc.size)}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-1">
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => setShowPreviewModal(doc)}
                              aria-label={`Preview ${doc.title || doc.originalName}`}
                            >👁️</button>
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => documentService.download(doc.id).then(blob => {
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = doc.originalName || doc.filename;
                                a.click();
                                URL.revokeObjectURL(url);
                              })}
                              aria-label={`Download ${doc.title || doc.originalName}`}
                            >⬇️</button>
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => setShowVersionModal(doc)}
                              aria-label={`View versions of ${doc.title || doc.originalName}`}
                            >📜</button>
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => setShowAuditModal(doc)}
                              aria-label={`View audit trail for ${doc.title || doc.originalName}`}
                            >📋</button>
                            {doc.status === 'pending' && (
                              <>
                                <button className="btn btn-ghost btn-sm text-green-600" aria-label="Approve" disabled title="Document approve is not backed by a backend endpoint">✓</button>
                                <button className="btn btn-ghost btn-sm text-red-600" aria-label="Reject" disabled title="Document reject is not backed by a backend endpoint">✕</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="p-4 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-on-surface-variant">
                <span>Showing {documents.length} of {totalCount} documents</span>
                <div className="flex gap-2">
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1 || loading}
                  >
                    Previous
                  </button>
                  <span className="flex items-center px-3">
                    Page {currentPage} of {totalPages || 1}
                  </span>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages || loading}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modals */}
        {renderPreviewModal()}
        {renderVersionModal()}
        {renderAuditModal()}
        {renderUploadModal()}
      </div>
    </PageLayout>
  );
}

export default AdminDocumentsPage;