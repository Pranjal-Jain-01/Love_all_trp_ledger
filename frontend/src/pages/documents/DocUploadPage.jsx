import { useState, useRef } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { useApi } from '../../hooks/useApi';
import { documentService } from '../../services/document/document.service';
import DataError from '../../components/common/DataError';

const DOCUMENT_TYPES = [
  { value: 'certificate', label: 'Certificate' },
  { value: 'report', label: 'Report' },
  { value: 'receipt', label: 'Receipt' },
  { value: 'evidence', label: 'Evidence' },
  { value: 'other', label: 'Other' },
];

const ENTITY_TYPES = [
  { value: 'ORGANISATION', label: 'Organisation' },
  { value: 'PROGRAMME', label: 'Programme' },
  { value: 'ACTIVITY', label: 'Activity' },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/png',
  'image/gif',
];

const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileIcon = (type) => {
  if (type.includes('pdf')) return '📄';
  if (type.includes('word') || type.includes('document')) return '📝';
  if (type.includes('excel') || type.includes('spreadsheet')) return '📊';
  if (type.includes('image')) return '🖼️';
  return '📎';
};

const getStatusBadge = (status) => {
  const styles = {
    approved: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    rejected: 'bg-red-100 text-red-800',
    draft: 'bg-gray-100 text-gray-800',
  };
  return <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status] || styles.draft}`}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
};

const mapDocument = (doc) => ({
  id: doc.id,
  title: doc.originalName || doc.filename,
  description: doc.description,
  type: doc.mimeType?.includes('pdf') ? 'report' : doc.mimeType?.includes('image') ? 'evidence' : 'other',
  entity: doc.entityType,
  entityName: doc.entityId,
  uploadedBy: doc.uploadedBy?.username || doc.uploadedById,
  uploadDate: doc.createdAt ? new Date(doc.createdAt).toISOString().split('T')[0] : '',
  status: doc.isLatest ? 'approved' : 'draft',
  version: doc.version || 1,
  size: formatFileSize(doc.size),
  icon: getFileIcon(doc.mimeType),
});

export function DocUploadPage() {
  const [activeTab, setActiveTab] = useState('upload');
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    documentType: 'other',
    entityType: 'ORGANISATION',
    entityId: '',
  });
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fileInputRef = useRef(null);

  const { data: remoteDocuments, loading: docsLoading, error: docsError, refetch } = useApi(
    async () => {
      const response = await documentService.list({ limit: 50 });
      const docs = response.data || response.documents || response || [];
      return docs.map(mapDocument);
    },
    []
  );

  const documents = remoteDocuments || [];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = Array.from(e.dataTransfer.files);
    addFiles(files);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    addFiles(files);
    e.target.value = '';
  };

  const addFiles = (files) => {
    const validFiles = files.filter((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        alert(`File "${file.name}" has an unsupported type. Allowed: PDF, DOC, XLS, Images`);
        return false;
      }
      if (file.size > MAX_FILE_SIZE) {
        alert(`File "${file.name}" exceeds 10MB limit.`);
        return false;
      }
      return true;
    });

    const newFiles = validFiles.map((file) => ({
      file,
      id: Date.now() + Math.random(),
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      progress: 0,
      status: 'pending',
    }));

    setSelectedFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (id) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const clearFiles = () => {
    selectedFiles.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));
    setSelectedFiles([]);
  };

  const uploadFiles = async () => {
    if (selectedFiles.length === 0) return;
    if (!formData.entityType || !formData.entityId) {
      alert('Please select Entity Type and enter Entity ID/Name');
      return;
    }

    setIsUploading(true);
    setError('');

    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const fileItem = selectedFiles[i];

        setSelectedFiles((prev) =>
          prev.map((f) => (f.id === fileItem.id ? { ...f, status: 'uploading', progress: 0 } : f))
        );

        const metadata = {
          entityType: formData.entityType,
          entityId: formData.entityId,
          description: formData.description || formData.title || fileItem.file.name,
        };

        await documentService.upload(
          fileItem.file,
          metadata,
          (progress) => {
            setSelectedFiles((prev) =>
              prev.map((f) => (f.id === fileItem.id ? { ...f, progress } : f))
            );
          }
        );

        setSelectedFiles((prev) =>
          prev.map((f) => (f.id === fileItem.id ? { ...f, status: 'completed', progress: 100 } : f))
        );
      }

      // Reload documents to get the updated list
      await loadDocuments();

      clearFiles();
      setFormData({ title: '', description: '', documentType: 'other', entityType: 'ORGANISATION', entityId: '' });
      setActiveTab('list');
    } catch (err) {
      console.error('Upload failed:', err);
      setError(err.message || 'Upload failed');

      setSelectedFiles((prev) =>
        prev.map((f) => (f.status === 'uploading' ? { ...f, status: 'error', progress: 0 } : f))
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      alert('Please select at least one file to upload.');
      return;
    }
    uploadFiles();
  };

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.entityName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || doc.status === filterStatus;
    const matchesType = filterType === 'all' || doc.type === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-umber">Document Upload</h1>
            <p className="text-on-surface-variant mt-1">Upload and manage documents with metadata and version control</p>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-secondary" onClick={refetch} disabled={docsLoading}>
              {docsLoading ? 'Loading...' : '🔄 Refresh'}
            </button>
            <button className="btn btn-primary" disabled={isUploading || selectedFiles.length === 0} onClick={() => fileInputRef.current?.click()}>
              {isUploading ? 'Uploading...' : 'Select Files'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="border-b border-border">
          <nav className="flex gap-6" aria-label="Document tabs">
            <button
              className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'upload' ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}
              onClick={() => setActiveTab('upload')}
            >
              Upload
            </button>
            <button
              className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'list' ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}
              onClick={() => setActiveTab('list')}
            >
              Documents ({documents.length})
            </button>
          </nav>
        </div>

        {activeTab === 'upload' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                  dragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div className="text-5xl mb-4">📁</div>
                <p className="text-lg font-medium text-umber">Drag & drop files here</p>
                <p className="text-on-surface-variant mt-1">or click to browse</p>
                <p className="text-xs text-on-surface-variant mt-2">PDF, DOC, XLS, Images • Max 10MB each</p>
              </div>

              {selectedFiles.length > 0 && (
                <div className="mt-6 space-y-3">
                  <h3 className="font-medium text-umber">Selected Files ({selectedFiles.length})</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selectedFiles.map((fileItem) => (
                      <div
                        key={fileItem.id}
                        className="flex items-center gap-3 p-3 bg-surface-border rounded-lg border"
                      >
                        <span className="text-2xl">{fileItem.preview ? (
                          <img src={fileItem.preview} alt="" className="w-10 h-10 object-cover rounded" />
                        ) : (
                          fileItem.icon || getFileIcon(fileItem.file.type)
                        )}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-umber truncate">{fileItem.file.name}</p>
                          <p className="text-sm text-on-surface-variant">{formatFileSize(fileItem.file.size)}</p>
                          {fileItem.status === 'uploading' && (
                            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                              <div
                                className="bg-primary h-1.5 rounded-full transition-all"
                                style={{ width: `${fileItem.progress}%` }}
                              />
                            </div>
                          )}
                          {fileItem.status === 'completed' && (
                            <p className="text-sm text-green-600 mt-1">Upload complete</p>
                          )}
                          {fileItem.status === 'error' && (
                            <p className="text-sm text-red-600 mt-1">Upload failed</p>
                          )}
                        </div>
                        <button
                          onClick={() => removeFile(fileItem.id)}
                          className="text-on-surface-variant hover:text-error p-1"
                          aria-label="Remove file"
                          disabled={isUploading}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2">
                    <button className="btn btn-secondary" onClick={clearFiles} disabled={isUploading}>
                      Clear All
                    </button>
                    <button className="btn btn-primary" onClick={uploadFiles} disabled={isUploading}>
                      {isUploading ? 'Uploading...' : 'Upload Files'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <form onSubmit={handleSubmit} className="bg-surface-border p-6 rounded-xl border space-y-4">
                <h3 className="font-headline text-headline-sm text-umber">Document Metadata</h3>
                <p className="text-sm text-on-surface-variant">Applies to all selected files</p>

                <div>
                  <label className="block text-sm font-medium text-umber mb-1">Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Document title (optional - defaults to filename)"
                    className="input w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-umber mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Brief description of the document"
                    rows={3}
                    className="input w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-umber mb-1">Document Type *</label>
                  <select
                    value={formData.documentType}
                    onChange={(e) => setFormData({ ...formData, documentType: e.target.value })}
                    className="input w-full"
                  >
                    {DOCUMENT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-umber mb-1">Entity Type *</label>
                  <select
                    value={formData.entityType}
                    onChange={(e) => setFormData({ ...formData, entityType: e.target.value })}
                    className="input w-full"
                  >
                    {ENTITY_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-umber mb-1">Entity ID / Name *</label>
                  <input
                    type="text"
                    value={formData.entityId}
                    onChange={(e) => setFormData({ ...formData, entityId: e.target.value })}
                    placeholder="e.g., LoveAll Foundation, Education Initiative"
                    className="input w-full"
                  />
                </div>

                <button type="submit" className="btn btn-primary w-full" disabled={isUploading || selectedFiles.length === 0}>
                  {isUploading ? 'Uploading...' : 'Upload Files'}
                </button>
              </form>

              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                <h4 className="font-medium text-primary mb-2">💡 Tips</h4>
                <ul className="text-sm text-on-surface-variant space-y-1">
                  <li>• Use descriptive titles for easier search</li>
                  <li>• Select the correct entity type for proper linking</li>
                  <li>• Multiple files can share the same metadata</li>
                  <li>• Version history is tracked automatically</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'list' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input w-full"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="input w-full sm:w-40"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="draft">Draft</option>
              </select>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="input w-full sm:w-40"
              >
                <option value="all">All Types</option>
                {DOCUMENT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-on-surface-variant border-b border-border">
                    <th className="pb-3 font-medium">Document</th>
                    <th className="pb-3 font-medium hidden md:table-cell">Type</th>
                    <th className="pb-3 font-medium hidden lg:table-cell">Entity</th>
                    <th className="pb-3 font-medium hidden lg:table-cell">Uploaded By</th>
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium hidden md:table-cell">Version</th>
                    <th className="pb-3 font-medium hidden md:table-cell">Size</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {docsError ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center">
                        <DataError onRetry={refetch} />
                      </td>
                    </tr>
                  ) : docsLoading ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-on-surface-variant">Loading...</td>
                    </tr>
                  ) : filteredDocuments.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-on-surface-variant">
                        No documents found
                      </td>
                    </tr>
                  ) : (
                    filteredDocuments.map((doc, index) => (
                      <tr key={doc.id} className="animate-slide-up border-b border-border/50 hover:bg-surface-hover transition-colors" style={{ animationDelay: `${index * 50}ms` }}>
                        <td className="py-3">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{doc.icon}</span>
                            <div>
                              <p className="font-medium text-umber">{doc.title}</p>
                              <p className="text-xs text-on-surface-variant">{doc.description || 'No description'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 hidden md:table-cell">
                          <span className="px-2 py-1 text-xs bg-surface-border rounded-full">{doc.type}</span>
                        </td>
                        <td className="py-3 hidden lg:table-cell">
                          <span className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-full">{doc.entity}: {doc.entityName}</span>
                        </td>
                        <td className="py-3 hidden lg:table-cell text-on-surface-variant">{doc.uploadedBy}</td>
                        <td className="py-3 text-on-surface-variant">{doc.uploadDate}</td>
                        <td className="py-3">{getStatusBadge(doc.status)}</td>
                        <td className="py-3 hidden md:table-cell text-on-surface-variant">v{doc.version}</td>
                        <td className="py-3 hidden md:table-cell text-on-surface-variant">{doc.size}</td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <button className="btn btn-ghost btn-sm" aria-label="View">👁️</button>
                            <button className="btn btn-ghost btn-sm" aria-label="Download">⬇️</button>
                            <button className="btn btn-ghost btn-sm" aria-label="History">📜</button>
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

            <div className="flex items-center justify-between text-sm text-on-surface-variant">
              <span>Showing {filteredDocuments.length} of {documents.length} documents</span>
              <div className="flex gap-2">
                <button className="btn btn-ghost btn-sm">Previous</button>
                <button className="btn btn-ghost btn-sm">Next</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}

export default DocUploadPage;