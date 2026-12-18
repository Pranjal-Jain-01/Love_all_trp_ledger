// Document Detail Page
// Mirrors backend document detail route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatFileSize, getFileExtension } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function DocumentDetailPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [versions, setVersions] = useState([]);

  const canUpdate = hasPermission('doc:update');
  const canDelete = hasPermission('doc:delete');
  const canShare = hasPermission('doc:share');

  useEffect(() => {
    loadDocument();
  }, [id]);

  const loadDocument = async () => {
    setLoading(true);
    try {
      // const { documentService } = await import('../../services/document/document.service');
      // const response = await documentService.getById(id);
      // setDoc(response.data || response);
      // const versionsResponse = await documentService.getVersions(id);
      // setVersions(versionsResponse.data || versionsResponse);
      setDoc(null); // Placeholder
    } catch (err) {
      console.error('Failed to load document:', err);
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) return <div className="page-loading">Loading...</div>;
  if (!doc) return <div className="page-error">Document not found</div>;

  const fileIcon = getFileIcon(getFileExtension(doc.fileName));

  return (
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

      <div className="grid grid-2">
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
      </div>

      {versions.length > 0 && (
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
                  {versions.map(version => (
                    <tr key={version.id}>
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
      )}
    </div>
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