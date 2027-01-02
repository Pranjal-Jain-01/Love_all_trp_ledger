// Ledger Export Page
// Mirrors backend ledger export route

import { useState } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { Link } from 'react-router-dom';
import { SlideUp, ScaleIn } from '../../components/animations';
import { ledgerService } from '../../services';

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
      const response = await ledgerService.export({
        orgId: currentOrganisation.id,
        format: exportType,
        startDate: dateRange.start,
        endDate: dateRange.end,
        accountIds: accounts,
      });
      setDownloadUrl(response.downloadUrl);
    } catch (err) {
      alert(err.message || 'Export failed');
    } finally {
      setLoading(false);
    }
  };

  const inputClasses = (errorKey) =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border text-body-sm text-on-surface placeholder:text-on-surface-variant/60
     border-outline-variant focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20
     disabled:bg-surface-container-low disabled:text-on-surface-variant/60 disabled:cursor-not-allowed
     transition-colors duration-150`;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <Link
                  to={routes.ledger.list}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Export Ledger</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Download ledger data in various formats</p>
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            <ScaleIn duration={400} delay={50}>
              <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-md border-b border-outline-variant/60">
                  <h3 className="font-label text-label-md text-umber">Export Options</h3>
                </div>
                <div className="p-gutter-lg">
                  <form onSubmit={handleExport} className="space-y-gutter-lg">
                    <div className="form-group">
                      <label className="block mb-gutter-xs font-label text-label-md text-umber">
                        Export Format <span className="text-error">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                        {exportTypes.map((type) => (
                          <label
                            key={type.id}
                            className={`flex flex-col items-center justify-between gap-gutter-xs rounded-md border p-gutter-sm cursor-pointer transition-colors duration-150 ${exportType === type.id ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                          >
                            <input
                              type="radio"
                              name="exportType"
                              value={type.id}
                              checked={exportType === type.id}
                              onChange={(e) => setExportType(e.target.value)}
                              className="sr-only"
                              aria-label={type.label}
                            />
                            <div className="text-center">
                              <span className="font-label text-label-sm font-semibold">{type.label}</span>
                              <span className="font-body text-xs text-on-surface-variant">{type.description}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                      <div className="form-group">
                        <label htmlFor="startDate" className="block mb-gutter-xs font-label text-label-md text-umber">
                          Start Date
                        </label>
                        <input
                          type="date"
                          id="startDate"
                          value={dateRange.start}
                          onChange={(e) => setDateRange((prev) => ({ ...prev, start: e.target.value }))}
                          className={inputClasses('startDate')}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="endDate" className="block mb-gutter-xs font-label text-label-md text-umber">
                          End Date
                        </label>
                        <input
                          type="date"
                          id="endDate"
                          value={dateRange.end}
                          onChange={(e) => setDateRange((prev) => ({ ...prev, end: e.target.value }))}
                          className={inputClasses('endDate')}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="block mb-gutter-xs font-label text-label-md text-umber">Accounts</label>
                      <select
                        multiple
                        value={accounts}
                        onChange={(e) => {
                          const selected = Array.from(e.target.selectedOptions).map((o) => o.value);
                          setAccounts(selected);
                        }}
                        className={inputClasses('accounts')}
                      >
                        <option value="">All accounts</option>
                        {/* Accounts would be loaded from API */}
                      </select>
                    </div>

                    <div className="flex gap-gutter-sm pt-gutter-md">
                      <button
                        type="submit"
                        className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                        disabled={loading}
                      >
                        {loading ? 'Preparing export...' : 'Export Ledger'}
                      </button>
                    </div>
                  </form>

                  {downloadUrl && (
                    <div className="mt-gutter-lg rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                      <div className="p-gutter-md border-b border-outline-variant/60">
                        <h3 className="font-label text-label-md text-umber">Export Ready</h3>
                      </div>
                      <div className="p-gutter-lg">
                        <a
                          href={downloadUrl}
                          download
                          className="inline-flex items-center justify-center gap-2 rounded-md bg-success text-on-success font-label text-label-sm px-3 py-2 hover:bg-success/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success/30"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">file_download</span>
                          Download Export
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </ScaleIn>
          </div>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-lg mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default LedgerExportPage;
