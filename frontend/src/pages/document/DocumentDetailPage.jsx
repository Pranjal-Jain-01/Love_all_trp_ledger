// Document Detail Page
// Mirrors backend document detail route

import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { useApi } from '../../hooks/useApi';
import apiClient from '../../services/api';
import { routes } from '../../routes';
import { formatDate, formatFileSize, getFileExtension } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import DataError from '../../components/common/DataError';
import { SlideUp, ScaleIn } from '../../components/animations';
import { DetailPageSkeleton } from '@/components/skeletons';
import { documentService } from '../../services';

export function DocumentDetailPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const navigate = useNavigate();

  const canUpdate = hasPermission('doc:update');
  const canDelete = hasPermission('doc:delete');
  const canShare = hasPermission('doc:share');

  const { data, loading, error, refetch } = useApi(
    async () => {
      if (!id) return null;
      const response = await apiClient.get(`/documents/${id}`);
      return response.data || response;
    },
    [id]
  );

  const { data: versionsData, loading: versionsLoading, refetch: refetchVersions } = useApi(
    async () => {
      if (!id) return [];
      const response = await apiClient.get(`/documents/${id}/versions`);
      return response.data || [];
    },
    [id]
  );

  const doc = data;
  const versions = versionsData || [];
  const isLoading = loading || versionsLoading;

  const handleDownload = async () => {
    if (!doc) return;
    try {
      const blob = await documentService.download(doc.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || 'Download failed');
    }
  };

  const handleDelete = async () => {
    if (!doc) return;
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    try {
      await documentService.delete(doc.id);
      navigate(routes.document.list);
    } catch (err) {
      alert(err.message || 'Delete failed');
    }
  };

  const handleShare = async () => {
    if (!doc) return;
    try {
      const result = await documentService.share(doc.id);
      const shareUrl = result?.shareUrl || result?.url || result;
      if (shareUrl) {
        navigator.clipboard?.writeText(String(shareUrl));
        alert(`Share link copied: ${shareUrl}`);
      } else {
        alert('Share link generated.');
      }
    } catch (err) {
      alert(err.message || 'Share failed');
    }
  };

  const handleRestore = async (versionId) => {
    if (!doc) return;
    if (!window.confirm('Restore this version of the document?')) return;
    try {
      await documentService.restoreVersion(doc.id, versionId);
      refetchVersions();
    } catch (err) {
      alert(err.message || 'Restore failed');
    }
  };

  if (isLoading) return <DetailPageSkeleton />;
  if (error) return <DataError onRetry={() => { refetch(); refetchVersions(); }} />;
  if (!doc) return (
    <div className="min-h-screen bg-surface flex items-center justify-center py-gutter-xl px-gutter-md">
      <div className="font-body text-body-sm text-error">Document not found</div>
    </div>
  );

  const statusVariant = (status) => {
    switch (status) {
      case 'active':
        return 'bg-success/10 text-success border border-success/20';
      case 'archived':
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant/60';
      case 'deleted':
        return 'bg-error/10 text-error border border-error/20';
      default:
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant';
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <Link
                  to={routes.document.list}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">{doc.name}</h1>
                <p className="font-body text-body-sm text-on-surface-variant">{doc.description || 'No description'}</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {canUpdate && (
                  <Link
                    to={routes.document.edit(id)}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
                    Edit
                  </Link>
                )}
                <button
                  onClick={handleDownload}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">file_download</span>
                  Download
                </button>
                {canShare && (
                  <button
                    onClick={handleShare}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">share</span>
                    Share
                  </button>
                )}
                {canDelete && (
                  <button
                    onClick={handleDelete}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-error text-on-error font-label text-label-sm px-3 py-2 hover:bg-error/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>

          <ScaleIn duration={400} delay={50}>
            <div className="p-gutter-lg">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg mb-gutter-lg">
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">File Name</div>
                    <div className="font-body text-body-sm text-on-surface">{doc.fileName}</div>
                  </div>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">File Type</div>
                    <div className="font-mono text-sm text-on-surface">{doc.fileType}</div>
                  </div>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">File Size</div>
                    <div className="font-mono text-sm text-on-surface">{formatFileSize(doc.fileSize)}</div>
                  </div>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Version</div>
                    <div className="font-mono text-sm text-on-surface">v{doc.version}</div>
                  </div>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Uploaded By</div>
                    <div className="font-body text-body-sm text-on-surface">{doc.uploadedBy}</div>
                  </div>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Status</div>
                    <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(doc.status)}`}>
                      {doc.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-md border-b border-outline-variant/60">
                  <h3 className="font-label text-label-md text-umber">Uploaded At</h3>
                </div>
                <div className="p-gutter-lg">
                  <p className="font-body text-body-sm text-on-surface">{formatDate(doc.createdAt)}</p>
                </div>
              </div>

              {versions.length > 0 && (
                <div className="mt-gutter-lg rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                    <h3 className="font-label text-label-md text-umber">Version History</h3>
                  </div>
                  <div className="p-gutter-lg">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-outline-variant">
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Version</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Modified By</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Changes</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {versions.map((version) => (
                            <tr key={version.id || version.version} className="border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150">
                              <td className="p-gutter-sm font-mono text-sm text-on-surface">v{version.version}</td>
                              <td className="p-gutter-sm font-body text-body-sm text-on-surface">{version.modifiedBy}</td>
                              <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{formatDate(version.createdAt)}</td>
                              <td className="p-gutter-sm font-body text-body-sm text-on-surface">{version.changes || 'No changes noted'}</td>
                              <td className="p-gutter-sm text-right">
                                <button
                                  onClick={() => handleRestore(version.id || version.version)}
                                  className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">restore</span>
                                  Restore
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScaleIn>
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

function getFileIcon(ext) {
  const icons = {
    pdf: 'picture_as_pdf',
    doc: 'description',
    docx: 'description',
    xls: 'table_view',
    xlsx: 'table_view',
    jpg: 'image',
    jpeg: 'image',
    png: 'image',
    gif: 'image',
  };
  return icons[ext] || 'insert_drive_file';
}

export default DocumentDetailPage;
