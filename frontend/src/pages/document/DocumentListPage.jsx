// Document List Page
// Mirrors backend document list route

import { useState } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { useApi } from '../../hooks/useApi';
import apiClient from '../../services/api';
import { routes } from '../../routes';
import { formatDate, formatFileSize } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import DataError from '../../components/common/DataError';
import { SlideUp } from '../../components/animations';
import { TableSkeleton } from '@/components/skeletons';
import { documentService } from '../../services';

export function DocumentListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [search, setSearch] = useState('');

  const canCreate = hasPermission('doc:create');

  const { data, loading, error, refetch } = useApi(
    async () => {
      if (!currentOrganisation?.id) return [];
      const response = await apiClient.get('/documents');
      return response.data || [];
    },
    [currentOrganisation?.id]
  );

  const documents = data || [];
  const [downloadBusy, setDownloadBusy] = useState({});

  const handleDownload = async (id, name) => {
    setDownloadBusy((prev) => ({ ...prev, [id]: true }));
    try {
      const blob = await documentService.download(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name || `document-${id}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || 'Download failed');
    } finally {
      setDownloadBusy((prev) => ({ ...prev, [id]: false }));
    }
  };

  const filteredDocs = documents.filter(doc =>
    doc.name?.toLowerCase().includes(search.toLowerCase())
  );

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
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Documents</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Manage your documents</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {canCreate && (
                  <Link
                    to={routes.document.upload}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                    Upload Document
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
                  placeholder="Search documents..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={inputClasses()}
                />
              </div>

              <div className="p-gutter-lg">
                {loading ? (
                  <TableSkeleton rowCount={4} />
                ) : error ? (
                  <DataError onRetry={refetch} />
                ) : filteredDocs.length === 0 ? (
                  <div className="py-gutter-lg text-center">
                    <p className="font-body text-body-sm text-on-surface-variant">No documents found</p>
                    {canCreate && (
                      <Link
                        to={routes.document.upload}
                        className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 mt-gutter-md"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                        Upload Your First Document
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant">
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Name</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Type</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Size</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Version</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Uploaded By</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDocs.map((doc) => (
                          <tr key={doc.id} className="border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150">
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">
                              <Link to={routes.document.detail(doc.id)} className="text-primary hover:underline transition-colors duration-150">
                                {doc.name}
                              </Link>
                            </td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{doc.fileType}</td>
                            <td className="p-gutter-sm font-mono text-sm text-on-surface text-right">{formatFileSize(doc.fileSize)}</td>
                            <td className="p-gutter-sm font-mono text-sm text-on-surface">v{doc.version}</td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{doc.uploadedBy}</td>
                            <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{formatDate(doc.createdAt)}</td>
                            <td className="p-gutter-sm text-right">
                              <div className="flex items-center gap-gutter-xs">
                                <Link
                                  to={routes.document.detail(doc.id)}
                                  className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">visibility</span>
                                  View
                                </Link>
                                <button
                                  onClick={() => handleDownload(doc.id, doc.name)}
                                  disabled={downloadBusy[doc.id]}
                                  className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">file_download</span>
                                  {downloadBusy[doc.id] ? 'Downloading…' : 'Download'}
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

export default DocumentListPage;
