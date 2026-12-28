// Attestation Detail Page
// Mirrors backend attestation detail route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList } from '../../components/animations';

export function AttestationDetailPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const navigate = useNavigate();
  const [att, setAtt] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const canUpdate = hasPermission('attest:update');
  const canVerify = hasPermission('attest:verify');

  useEffect(() => {
    loadAttestation();
  }, [id]);

  const loadAttestation = async () => {
    setLoading(true);
    try {
      // const { attestationService } = await import('../../services/attestation/attestation.service');
      // const response = await attestationService.getById(id);
      // setAtt(response.data || response);
      // const hist = await attestationService.getHistory(id);
      // setHistory(hist.data || hist);
      setAtt(null); // Placeholder
    } catch (err) {
      console.error('Failed to load attestation:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    try {
      // const { attestationService } = await import('../../services/attestation/attestation.service');
      // await attestationService.verify(id, { notes: '' });
      loadAttestation();
    } catch (err) {
      alert(err.message || 'Verify failed');
    }
  };

  const handleReject = async () => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    try {
      // const { attestationService } = await import('../../services/attestation/attestation.service');
      // await attestationService.reject(id, reason);
      loadAttestation();
    } catch (err) {
      alert(err.message || 'Reject failed');
    }
  };

  if (loading) return <div className="page-loading">Loading...</div>;
  if (!att) return <div className="page-error">Attestation not found</div>;

  const statusColors = {
    pending: 'warning',
    verified: 'success',
    rejected: 'danger',
    expired: 'secondary',
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page attestation-detail-page">
      <div className="page-header">
        <Link to={routes.attestation.list} className="back-link">← Back</Link>
        <div>
          <h1>{att.title}</h1>
          <p>{att.description || 'No description'}</p>
        </div>
        <div className="page-actions">
          {att.status === 'pending' && canVerify && (
            <>
              <button onClick={handleVerify} className="btn btn-success">Verify</button>
              <button onClick={handleReject} className="btn btn-danger">Reject</button>
            </>
          )}
          {canUpdate && att.status === 'pending' && (
            <Link to={routes.attestation.edit(id)} className="btn btn-secondary">Edit</Link>
          )}
        </div>
      </div>

      <div className="tabs">
        <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
          Overview
        </button>
        <button className={activeTab === 'evidence' ? 'active' : ''} onClick={() => setActiveTab('evidence')}>
          Evidence
        </button>
        <button className={activeTab === 'history' ? 'active' : ''} onClick={() => setActiveTab('history')}>
          History
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <StaggeredList stagger={70} className="grid grid-2">
            <div className="card">
              <div className="card-header">
                <h3>Details</h3>
                <span className={`badge badge-${statusColors[att.status] || 'secondary'}`}>
                  {att.status}
                </span>
              </div>
              <div className="card-body">
                <dl className="detail-list">
                  <dt>Contribution</dt>
                  <dd>{att.contributionTitle || 'N/A'}</dd>
                  <dt>Attested By</dt>
                  <dd>{att.attestedByName}</dd>
                  <dt>Verified By</dt>
                  <dd>{att.verifiedByName || '—'}</dd>
                  <dt>Expiry Date</dt>
                  <dd>{att.expiryDate ? formatDate(att.expiryDate) : 'No expiry'}</dd>
                  <dt>Created</dt>
                  <dd>{formatDate(att.createdAt)}</dd>
                </dl>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>Description</h3>
              </div>
              <div className="card-body">
                <p>{att.description || 'No description provided'}</p>
              </div>
            </div>
          </StaggeredList>
        )}

        {activeTab === 'evidence' && (
          <div className="card">
            <div className="card-header">
              <h3>Evidence</h3>
            </div>
            <div className="card-body">
              <pre>{JSON.stringify(att.evidence, null, 2)}</pre>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="card">
            <div className="card-header">
              <h3>History</h3>
            </div>
            <div className="card-body">
              <div className="timeline">
                {history.map((event, index) => (
                  <div key={event.id || index} className="timeline-item">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <div className="timeline-header">
                        <span className="timeline-action">{event.action}</span>
                        <span className="timeline-date">{formatDate(event.createdAt)}</span>
                      </div>
                      <p className="timeline-user">By {event.user}</p>
                      {event.notes && <p className="timeline-notes">{event.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    </SlideUp>
  );
}

export default AttestationDetailPage;