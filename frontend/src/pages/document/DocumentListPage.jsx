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
import { SlideUp, Skeleton, StaggeredList } from '../../components/animations';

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

  const filteredDocs = documents.filter(doc =>
    doc.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page document-list-page">
      <SlideUp duration={500} delay={60}>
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
            <div className="loading"><Skeleton width="220px" height="16px" /></div>
          ) : error ? (
            <DataError onRetry={refetch} />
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
                  {filteredDocs.map((doc, i) => (
                    <tr
                      key={doc.id}
                      className="animate-slide-up"
                      style={{ animationDelay: `${i * 50}ms` }}
                    >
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
      </SlideUp>
    </div>
  );
}

export default DocumentListPage;