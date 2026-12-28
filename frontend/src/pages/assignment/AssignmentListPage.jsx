// Assignment List Page
// Mirrors backend assignment list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList } from '../../components/animations';

export function AssignmentListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const canCreate = hasPermission('assign:create');

  useEffect(() => {
    loadAssignments();
  }, [currentOrganisation?.id]);

  const loadAssignments = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { assignmentService } = await import('../../services/assignment/assignment.service');
      // const response = await assignmentService.list({ orgId: currentOrganisation.id });
      // setAssignments(response.data || response);
      setAssignments([]); // Placeholder
    } catch (err) {
      console.error('Failed to load assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = assignments.filter(a =>
    a.title?.toLowerCase().includes(search.toLowerCase())
  );

  const statusColors = {
    pending: 'secondary',
    assigned: 'info',
    in_progress: 'warning',
    submitted: 'primary',
    under_review: 'warning',
    approved: 'success',
    rejected: 'danger',
    completed: 'success',
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page assignment-list-page">
      <div className="page-header">
        <div>
          <h1>Assignments</h1>
          <p>Manage assignments and reviews</p>
        </div>
        {canCreate && (
          <Link to={routes.assignment.create} className="btn btn-primary">
            Create Assignment
          </Link>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <input
            type="text"
            placeholder="Search assignments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading">Loading assignments...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No assignments found</p>
              {canCreate && (
                <Link to={routes.assignment.create} className="btn btn-primary">
                  Create Assignment
                </Link>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Assigned To</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((assign, index) => (
                    <tr key={assign.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td>
                        <Link to={routes.assignment.detail(assign.id)}>
                          {assign.title}
                        </Link>
                      </td>
                      <td>{assign.type}</td>
                      <td>{assign.assignedToName}</td>
                      <td>
                        <span className={`badge badge-${statusColors[assign.status] || 'secondary'}`}>
                          {assign.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{formatDate(assign.dueDate)}</td>
                      <td>
                        <Link to={routes.assignment.detail(assign.id)} className="btn btn-sm btn-outline">View</Link>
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
    </SlideUp>
  );
}

export default AssignmentListPage;