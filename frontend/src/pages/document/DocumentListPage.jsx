// Document List Page
// Mirrors backend document list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatFileSize } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function DocumentListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const canCreate = hasPermission('doc:create');

  useEffect(() => {
    loadDocuments();
  }, [currentOrganisation?.id]);

  const loadDocuments = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { documentService } = await import('../../services/document/document.service');
      // const response = await documentService.list({ orgId: currentOrganisation.id });
      // setDocuments(response.data || response);
      setDocuments([]); // Placeholder
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredDocs = documents.filter(doc =>
    doc.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page document-list-page">
      <div className="page-header">
        <div>
          <h1>Documents</h1>
          <p>Manage your documents</p>
        </div>
        <div className="page-actions">
          {canCreate && (
            <Link to={routes.document.upload} className="btn btn-primary">
              Upload Document
            </Link>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search documents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading">Loading documents...</div>
          ) : filteredDocs.length === 0 ? (
            <div className="empty-state">
              <p>No documents found</p>
              {canCreate && (
                <Link to={routes.document.upload} className="btn btn-primary">
                  Upload Your First Document
                </Link>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Size</th>
                    <th>Version</th>
                    <th>Uploaded By</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.map(doc => (
                    <tr key={doc.id}>
                      <td>
                        <Link to={routes.document.detail(doc.id)}>
                          {doc.name}
                        </Link>
                      </td>
                      <td>{doc.fileType}</td>
                      <td>{formatFileSize(doc.fileSize)}</td>
                      <td>v{doc.version}</td>
                      <td>{doc.uploadedBy}</td>
                      <td>{formatDate(doc.createdAt)}</td>
                      <td>
                        <div className="action-buttons">
                          <Link to={routes.document.detail(doc.id)} className="btn btn-sm btn-outline">View</Link>
                          <button className="btn btn-sm btn-outline">Download</button>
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
  );
}

export default DocumentListPage;