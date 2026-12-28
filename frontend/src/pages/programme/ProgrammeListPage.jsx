// Programme List Page
// Mirrors backend programme list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList } from '../../components/animations';

export function ProgrammeListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [programmes, setProgrammes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const canCreate = hasPermission('prog:create');

  useEffect(() => {
    loadProgrammes();
  }, [currentOrganisation?.id]);

  const loadProgrammes = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { programmeService } = await import('../../services/programme/programme.service');
      // const response = await programmeService.list({ orgId: currentOrganisation.id });
      // setProgrammes(response.data || response);
      setProgrammes([]); // Placeholder
    } catch (err) {
      console.error('Failed to load programmes:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = programmes.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase())
  );

  const statusColors = {
    draft: 'secondary',
    published: 'success',
    archived: 'warning',
    closed: 'danger',
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page programme-list-page">
      <div className="page-header">
        <div>
          <h1>Programmes</h1>
          <p>Manage programmes and grants</p>
        </div>
        {canCreate && (
          <Link to={routes.programme.create} className="btn btn-primary">
            Create Programme
          </Link>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <input
            type="text"
            placeholder="Search programmes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading">Loading programmes...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No programmes found</p>
              {canCreate && (
                <Link to={routes.programme.create} className="btn btn-primary">
                  Create Your First Programme
                </Link>
              )}
            </StaggeredList>
          ) : (
            <StaggeredList stagger={70} className="grid grid-cards">
              {filtered.map(prog => (
                <Link key={prog.id} to={routes.programme.detail(prog.id)} className="programme-card">
                  <div className="programme-card-header">
                    <h3>{prog.title}</h3>
                    <span className={`badge badge-${statusColors[prog.status] || 'secondary'}`}>
                      {prog.status}
                    </span>
                  </div>
                  <p className="programme-description">{prog.shortDescription || prog.description || 'No description'}</p>
                  <div className="programme-meta">
                    <span>{prog.applicationStartDate} - {prog.applicationEndDate}</span>
                    <span>{formatDate(prog.createdAt)}</span>
                  </div>
                  <div className="programme-stats">
                    <span>Budget: {prog.totalBudget}</span>
                    <span>Applications: {prog.applicationCount || 0}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  </SlideUp>
  );
}

export default ProgrammeListPage;