// Document Detail Page
// Mirrors backend document detail route

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { useApi } from '../../hooks/useApi';
import apiClient from '../../services/api';
import { routes } from '../../routes';
import { formatDate, formatFileSize, getFileExtension } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import DataError from '../../components/common/DataError';
import { SlideUp, StaggeredList, ScaleIn } from '../../components/animations';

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
    // const { documentService } = await import('../../services/document/document.service');
    // const blob = await documentService.download(doc.id);
    // const url = window.URL.createObjectURL(blob);
    // const a = document.createElement('a');
    // a.href = url;
    // a.download = doc.fileName;
    // a.click();
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    try {
      // const { documentService } = await import('../../services/document/document.service');
      // await documentService.delete(doc.id);
      navigate(routes.document.list);
    } catch (err) {
      alert(err.message || 'Delete failed');
    }
  };

  if (isLoading) return <div className="page-loading">Loading...</div>;
  if (error) return <DataError onRetry={() => { refetch(); refetchVersions(); }} />;
  if (!doc) return <div className="page-error">Document not found</div>;

  const fileIcon = getFileIcon(getFileExtension(doc.fileName));

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page document-detail-page">
      <div className="page-header">
        <Link to={routes.document.list} className="back-link">← Back</Link>
        <div>
          <h1>{doc.name}</h1>
          <p>{doc.description || 'No description'}</p>
        </div>
        <div className="page-actions">
          {canUpdate && (
            <Link to={routes.document.edit(id)} className="btn btn-secondary">Edit</Link>
          )}
          <button onClick={handleDownload} className="btn btn-primary">Download</button>
          {canShare && <button className="btn btn-secondary">Share</button>}
          {canDelete && <button onClick={handleDelete} className="btn btn-danger">Delete</button>}
        </div>
      </div>

      <StaggeredList className="grid grid-2" stagger={70}>
        <div className="card">
          <div className="card-header">
            <h3>Document Info</h3>
          </div>
          <div className="card-body">
            <dl className="detail-list">
              <dt>File Name</dt>
              <dd>{doc.fileName}</dd>
              <dt>File Type</dt>
              <dd>{doc.fileType}</dd>
              <dt>File Size</dt>
              <dd>{formatFileSize(doc.fileSize)}</dd>
              <dt>Version</dt>
              <dd>v{doc.version}</dd>
              <dt>Uploaded By</dt>
              <dd>{doc.uploadedBy}</dd>
              <dt>Uploaded At</dt>
              <dd>{formatDate(doc.createdAt)}</dd>
              <dt>Status</dt>
              <dd><span className={`badge badge-${doc.status === 'active' ? 'success' : 'secondary'}`}>{doc.status}</span></dd>
            </dl>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Preview</h3>
          </div>
          <div className="card-body file-preview">
            <div className={`file-icon-large ${fileIcon}`}></div>
            <p>{doc.fileName}</p>
            <p className="file-size">{formatFileSize(doc.fileSize)}</p>
          </div>
        </div>
      </StaggeredList>

      {versions.length > 0 && (
        <ScaleIn duration={400} delay={50}>
          <div className="card">
          <div className="card-header">
            <h3>Version History</h3>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Version</th>
                    <th>Modified By</th>
                    <th>Date</th>
                    <th>Changes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {versions.map((version, index) => (
                    <tr key={version.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td>v{version.version}</td>
                      <td>{version.modifiedBy}</td>
                      <td>{formatDate(version.createdAt)}</td>
                      <td>{version.changes || 'No changes noted'}</td>
                      <td>
                        <button className="btn btn-sm btn-outline">Restore</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        </ScaleIn>
      )}
    </div>
    </SlideUp>
  );
}

function getFileIcon(ext) {
  const icons = {
    pdf: 'icon-pdf',
    doc: 'icon-word',
    docx: 'icon-word',
    xls: 'icon-excel',
    xlsx: 'icon-excel',
    jpg: 'icon-image',
    jpeg: 'icon-image',
    png: 'icon-image',
    gif: 'icon-image',
  };
  return icons[ext] || 'icon-file';
}

export default DocumentDetailPage;