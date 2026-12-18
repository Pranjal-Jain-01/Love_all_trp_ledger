// Compliance Reports Page
// Mirrors backend compliance reports route

import { useState } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { Link } from 'react-router-dom';

export function ComplianceReportsPage() {
  const { currentOrganisation } = useOrganisationContext();
  const [reportType, setReportType] = useState('summary');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);

  const reportTypes = [
    { id: 'summary', label: 'Compliance Summary', description: 'Overall compliance status summary' },
    { id: 'findings', label: 'Findings Report', description: 'Detailed findings by severity' },
    { id: 'audit', label: 'Audit Trail', description: 'Complete audit trail' },
    { id: 'trends', label: 'Trends Analysis', description: 'Compliance trends over time' },
    { id: 'entity', label: 'Entity Report', description: 'Compliance by entity type' },
  ];

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // const { complianceService } = await import('../../services/compliance/compliance.service');
      // const response = await complianceService.generateReport(reportType, {
      //   orgId: currentOrganisation.id,
      //   startDate: dateRange.start,
      //   endDate: dateRange.end,
      // });
      // setReportData(response.data || response);
      setReportData({ type: reportType, generatedAt: new Date().toISOString() }); // Placeholder
    } catch (err) {
      alert(err.message || 'Report generation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!reportData) return;
    // Export logic here
    alert('Export functionality coming soon');
  };

  return (
    <div className="page compliance-reports-page">
      <div className="page-header">
        <Link to={routes.compliance.dashboard} className="back-link">← Back</Link>
        <h1>Compliance Reports</h1>
        <p>Generate and view compliance reports</p>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Generate Report</h3>
          </div>
          <div className="card-body">
            <form onSubmit={handleGenerate} className="form">
              <div className="form-group">
                <label>Report Type *</label>
                <div className="radio-group">
                  {reportTypes.map(type => (
                    <label key={type.id} className="radio-label">
                      <input
                        type="radio"
                        name="reportType"
                        value={type.id}
                        checked={reportType === type.id}
                        onChange={e => setReportType(e.target.value)}
                      />
                      <div className="radio-content">
                        <span className="radio-title">{type.label}</span>
                        <span className="radio-desc">{type.description}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="startDate">Start Date</label>
                  <input
                    type="date"
                    id="startDate"
                    value={dateRange.start}
                    onChange={e => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="endDate">End Date</label>
                  <input
                    type="date"
                    id="endDate"
                    value={dateRange.end}
                    onChange={e => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Generating...' : 'Generate Report'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Report Preview</h3>
            {reportData && (
              <div className="card-header-actions">
                <button onClick={handleExport} className="btn btn-sm btn-outline">
                  Export
                </button>
              </div>
            )}
          </div>
          <div className="card-body">
            {reportData ? (
              <div className="report-preview">
                <h4>{reportTypes.find(t => t.id === reportType)?.label || 'Report'}</h4>
                <p className="report-meta">Generated: {new Date(reportData.generatedAt).toLocaleString()}</p>
                <pre>{JSON.stringify(reportData, null, 2)}</pre>
              </div>
            ) : (
              <div className="empty-state">
                <p>Select a report type and click Generate Report</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComplianceReportsPage;