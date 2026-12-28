// Ledger Export Page
// Mirrors backend ledger export route

import { useState } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList, ScaleIn } from '../../components/animations';

export function LedgerExportPage() {
  const { currentOrganisation } = useOrganisationContext();
  const [exportType, setExportType] = useState('csv');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState(null);

  const exportTypes = [
    { id: 'csv', label: 'CSV', description: 'Comma-separated values for spreadsheets' },
    { id: 'excel', label: 'Excel', description: 'Microsoft Excel format' },
    { id: 'pdf', label: 'PDF', description: 'Portable Document Format for printing' },
  ];

  const handleExport = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // const { ledgerService } = await import('../../services/ledger/ledger.service');
      // const response = await ledgerService.export({
      //   orgId: currentOrganisation.id,
      //   format: exportType,
      //   startDate: dateRange.start,
      //   endDate: dateRange.end,
      //   accountIds: accounts,
      // });
      // setDownloadUrl(response.downloadUrl);
      setDownloadUrl('/api/ledger/export/sample.csv'); // Placeholder
      alert('Export ready for download');
    } catch (err) {
      alert(err.message || 'Export failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page ledger-export-page">
        <div className="page-header">
          <Link to={routes.ledger.list} className="back-link">← Back</Link>
          <h1>Export Ledger</h1>
          <p>Download ledger data in various formats</p>
        </div>

        <ScaleIn duration={400} delay={50}>
          <div className="card">
            <div className="card-header">
              <h3>Export Options</h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleExport} className="form">
            <div className="form-group">
              <label>Export Format *</label>
              <div className="radio-group">
                <StaggeredList stagger={70}>
                  {exportTypes.map(type => (
                    <label key={type.id} className="radio-label">
                    <input
                      type="radio"
                      name="exportType"
                      value={type.id}
                      checked={exportType === type.id}
                      onChange={e => setExportType(e.target.value)}
                    />
                    <div className="radio-content">
                      <span className="radio-title">{type.label}</span>
                      <span className="radio-desc">{type.description}</span>
                    </div>
                  </label>
                </StaggeredList>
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

            <div className="form-group">
              <label>Accounts</label>
              <select
                multiple
                value={accounts}
                onChange={e => {
                  const selected = Array.from(e.target.selectedOptions).map(o => o.value);
                  setAccounts(selected);
                }}
              >
                <option value="">All accounts</option>
                {/* Accounts would be loaded from API */}
              </select>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Preparing export...' : 'Export Ledger'}
              </button>
            </div>
          </form>

          {downloadUrl && (
            <div className="export-result">
              <a href={downloadUrl} download className="btn btn-success">
                Download Export
              </a>
            </div>
          )}
        </div>
      </div>
        </ScaleIn>
    </div>
    </SlideUp>
  );
}

export default LedgerExportPage;