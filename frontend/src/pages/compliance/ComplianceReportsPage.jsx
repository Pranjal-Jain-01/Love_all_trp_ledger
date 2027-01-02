// Compliance Reports Page
// Mirrors backend compliance reports route

import { useState } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { Link } from 'react-router-dom';
import { complianceService } from '../../services';
import { SlideUp, ScaleIn } from '../../components/animations';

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
      const response = await complianceService.generateReport(reportType, {
        orgId: currentOrganisation.id,
        startDate: dateRange.start,
        endDate: dateRange.end,
      });
      setReportData(response.data || response);
    } catch (err) {
      alert(err.message || 'Report generation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!reportData) return;
    // No export endpoint exists on complianceService; keep Export disabled
    // with a helpful explanation instead of faking a download.
  };

  const inputClasses = () =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border text-body-sm text-on-surface placeholder:text-on-surface-variant/60
     focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20
     disabled:bg-surface-container-low disabled:text-on-surface-variant/60 disabled:cursor-not-allowed
     transition-colors duration-150 border-outline-variant`;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <Link
              to={routes.compliance.dashboard}
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              ← Back
            </Link>
            <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Compliance Reports</h1>
            <p className="font-body text-body-sm text-on-surface-variant">Generate and view compliance reports</p>
          </div>

          <div className="p-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-gutter-md border-b border-outline-variant/60">
                <h3 className="font-label text-label-md text-umber">Generate Report</h3>
              </div>
              <div className="p-gutter-lg">
                <ScaleIn duration={400} delay={50}>
                  <form onSubmit={handleGenerate} className="space-y-gutter-lg">
                    <div className="space-y-gutter-sm">
                      <label className="block font-label text-label-md text-umber">Report Type *</label>
                      <div className="space-y-gutter-xs">
                        {reportTypes.map(type => (
                          <label
                            key={type.id}
                            className="flex items-center gap-gutter-sm p-gutter-sm rounded-md border border-outline-variant/60 hover:border-primary/50 hover:bg-surface-container-low/30 transition-colors duration-150 cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="reportType"
                              value={type.id}
                              checked={reportType === type.id}
                              onChange={e => setReportType(e.target.value)}
                              className="rounded border-primary text-primary focus:ring-primary"
                            />
                            <div>
                              <span className="font-body text-body-sm text-on-surface">{type.label}</span>
                              <p className="font-body text-body-xs text-on-surface-variant">{type.description}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                      <div className="space-y-gutter-xs">
                        <label htmlFor="startDate" className="font-label text-label-sm text-umber">Start Date</label>
                        <input
                          type="date"
                          id="startDate"
                          className={inputClasses()}
                          value={dateRange.start}
                          onChange={e => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-gutter-xs">
                        <label htmlFor="endDate" className="font-label text-label-sm text-umber">End Date</label>
                        <input
                          type="date"
                          id="endDate"
                          className={inputClasses()}
                          value={dateRange.end}
                          onChange={e => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="pt-gutter-md border-t border-outline-variant/60 flex justify-end">
                      <button
                        type="submit"
                        disabled={loading}
                        className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                      >
                        {loading ? 'Generating...' : 'Generate Report'}
                      </button>
                    </div>
                  </form>
                </ScaleIn>
              </div>
            </div>

            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                <h3 className="font-label text-label-md text-umber">Report Preview</h3>
                {reportData && (
                  <button
                    onClick={handleExport}
                    disabled
                    className="inline-flex items-center gap-1 rounded-md border border-outline-variant/60 bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 opacity-50 cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                    title="Export is not yet backed by a backend endpoint"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">file_download</span>
                    Export
                  </button>
                )}
              </div>
              <div className="p-gutter-lg">
                {reportData ? (
                  <div className="rounded-md border border-outline-variant bg-surface-container-low p-gutter-md overflow-x-auto">
                    <h4 className="font-label text-label-md text-umber mb-gutter-xs">{reportTypes.find(t => t.id === reportType)?.label || 'Report'}</h4>
                    <p className="font-mono text-xs text-on-surface-variant mb-gutter-md">Generated: {new Date(reportData.generatedAt).toLocaleString()}</p>
                    <pre className="font-mono text-xs text-on-surface-variant">{JSON.stringify(reportData, null, 2)}</pre>
                  </div>
                ) : (
                  <div className="py-gutter-lg text-center">
                    <p className="font-body text-body-sm text-on-surface-variant">Select a report type and click Generate Report</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-6xl mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default ComplianceReportsPage;
