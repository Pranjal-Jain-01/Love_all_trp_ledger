import { useState, useMemo } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';

const mockAttestations = [
  {
    id: 1,
    activity: 'School Building Renovation',
    programme: 'Education Initiative',
    submittedBy: 'Field Worker A',
    submittedDate: '2024-12-15',
    status: 'pending',
    riskLevel: 'high',
    amount: 50000,
    evidenceCount: 12,
    description: 'Complete renovation of 5 classrooms including roofing, flooring, and painting.',
  },
  {
    id: 2,
    activity: 'Medical Camp - Village B',
    programme: 'Health Programme',
    submittedBy: 'Field Worker B',
    submittedDate: '2024-12-14',
    status: 'pending',
    riskLevel: 'medium',
    amount: 15000,
    evidenceCount: 8,
    description: 'Free medical checkup camp for 200+ villagers with medicine distribution.',
  },
  {
    id: 3,
    activity: 'Women Skills Training Workshop',
    programme: 'Women Empowerment',
    submittedBy: 'Field Worker C',
    submittedDate: '2024-12-13',
    status: 'under_review',
    riskLevel: 'low',
    amount: 25000,
    evidenceCount: 15,
    description: '3-day vocational training for 50 women in tailoring and handicrafts.',
    reviewer: 'Verifier Lead',
    reviewDate: '2024-12-14',
  },
  {
    id: 4,
    activity: 'Tree Plantation Drive',
    programme: 'Environmental Protection',
    submittedBy: 'Field Worker D',
    submittedDate: '2024-12-12',
    status: 'verified',
    riskLevel: 'low',
    amount: 10000,
    evidenceCount: 20,
    description: 'Plantation of 500 saplings across 3 villages with community participation.',
    reviewer: 'Senior Verifier',
    reviewDate: '2024-12-13',
    verifiedDate: '2024-12-13',
  },
  {
    id: 5,
    activity: 'Water Well Construction',
    programme: 'Community Development',
    submittedBy: 'Field Worker E',
    submittedDate: '2024-12-11',
    status: 'rejected',
    riskLevel: 'high',
    amount: 75000,
    evidenceCount: 6,
    description: 'Construction of deep bore well with solar pump for village water supply.',
    reviewer: 'Verifier Lead',
    reviewDate: '2024-12-12',
    rejectionReason: 'Insufficient geological survey documentation',
  },
  {
    id: 6,
    activity: 'Digital Literacy Centre Setup',
    programme: 'Education Initiative',
    submittedBy: 'Field Worker F',
    submittedDate: '2024-12-10',
    status: 'pending',
    riskLevel: 'medium',
    amount: 40000,
    evidenceCount: 10,
    description: 'Setup of computer lab with 20 workstations for student training.',
  },
  {
    id: 7,
    activity: 'Nutrition Supplement Distribution',
    programme: 'Health Programme',
    submittedBy: 'Field Worker G',
    submittedDate: '2024-12-09',
    status: 'verified',
    riskLevel: 'low',
    amount: 20000,
    evidenceCount: 18,
    description: 'Monthly nutrition supplements for 100 malnourished children.',
    reviewer: 'Senior Verifier',
    reviewDate: '2024-12-10',
    verifiedDate: '2024-12-10',
  },
  {
    id: 8,
    activity: 'Microfinance Seed Capital',
    programme: 'Women Empowerment',
    submittedBy: 'Field Worker H',
    submittedDate: '2024-12-08',
    status: 'under_review',
    riskLevel: 'high',
    amount: 100000,
    evidenceCount: 25,
    description: 'Seed capital for 20 women self-help groups to start micro-enterprises.',
    reviewer: 'Verifier Lead',
    reviewDate: '2024-12-09',
  },
];

const mockComplianceIssues = [
  { id: 1, entity: 'Education Initiative', type: 'Missing Financial Report', severity: 'high', date: '2024-12-10', status: 'open' },
  { id: 2, entity: 'Health Programme', type: 'Expired Certifications', severity: 'medium', date: '2024-12-08', status: 'in_progress' },
  { id: 3, entity: 'Community Development', type: 'Incomplete Attestation', severity: 'high', date: '2024-12-05', status: 'open' },
  { id: 4, entity: 'Women Empowerment', type: 'Policy Violation', severity: 'low', date: '2024-12-03', status: 'resolved' },
  { id: 5, entity: 'Environmental Protection', type: 'Documentation Gap', severity: 'medium', date: '2024-11-28', status: 'in_progress' },
];

const mockAuditTrail = [
  { id: 1, action: 'Attestation Verified', entity: 'Tree Plantation Drive', user: 'Senior Verifier', date: '2024-12-13', details: 'All evidence validated, funds confirmed' },
  { id: 2, action: 'Attestation Rejected', entity: 'Water Well Construction', user: 'Verifier Lead', date: '2024-12-12', details: 'Insufficient geological survey documentation' },
  { id: 3, action: 'Compliance Issue Resolved', entity: 'Women Empowerment', user: 'Compliance Officer', date: '2024-12-03', details: 'Policy violation addressed, new controls implemented' },
  { id: 4, action: 'Attestation Under Review', entity: 'Women Skills Training', user: 'Verifier Lead', date: '2024-12-14', details: 'Review initiated, awaiting field verification' },
  { id: 5, action: 'Risk Assessment Updated', entity: 'Microfinance Seed Capital', user: 'Risk Analyst', date: '2024-12-09', details: 'Risk level elevated to high based on amount' },
];

const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-800',
  under_review: 'bg-blue-100 text-blue-800',
  verified: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

const riskStyles = {
  high: 'bg-red-100 text-red-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-green-100 text-green-800',
};

const severityStyles = {
  high: 'bg-red-100 text-red-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-green-100 text-green-800',
};

export function VerifierDashboardPage() {
  const [activeTab, setActiveTab] = useState('queue');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRisk, setFilterRisk] = useState('all');
  const [filterProgramme, setFilterProgramme] = useState('all');
  const [selectedAttestation, setSelectedAttestation] = useState(null);

  const programmes = useMemo(() => [...new Set(mockAttestations.map((a) => a.programme))], []);

  const filteredAttestations = useMemo(() => {
    return mockAttestations.filter((att) => {
      const matchesSearch = att.activity.toLowerCase().includes(searchQuery.toLowerCase()) ||
        att.programme.toLowerCase().includes(searchQuery.toLowerCase()) ||
        att.submittedBy.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'all' || att.status === filterStatus;
      const matchesRisk = filterRisk === 'all' || att.riskLevel === filterRisk;
      const matchesProgramme = filterProgramme === 'all' || att.programme === filterProgramme;
      return matchesSearch && matchesStatus && matchesRisk && matchesProgramme;
    });
  }, [searchQuery, filterStatus, filterRisk, filterProgramme]);

  const pendingCount = mockAttestations.filter((a) => a.status === 'pending').length;
  const underReviewCount = mockAttestations.filter((a) => a.status === 'under_review').length;
  const overdueCount = mockAttestations.filter((a) => a.riskLevel === 'high' && a.status === 'pending').length;
  const complianceScore = 87;

  const StatCard = ({ label, value, icon, color, trend }) => (
    <div className="bg-surface-border rounded-xl p-5 border">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-on-surface-variant">{label}</p>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="font-headline text-headline-lg text-umber">{value}</p>
            {trend && <span className={`text-sm font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>{trend > 0 ? '▲' : '▼'} {Math.abs(trend)}%</span>}
          </div>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
      </div>
    </div>
  );

  const getStatusBadge = (status) => (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[status] || statusStyles.pending}`}>
      {status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
    </span>
  );

  const getRiskBadge = (risk) => (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${riskStyles[risk] || riskStyles.low}`}>
      {risk.charAt(0).toUpperCase() + risk.slice(1)} Risk
    </span>
  );

  const getSeverityBadge = (severity) => (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${severityStyles[severity] || severityStyles.low}`}>
      {severity.charAt(0).toUpperCase() + severity.slice(1)}
    </span>
  );

  const formatAmount = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);

  const handleAttestationAction = (action, attestation) => {
    const actionLabels = { verify: 'verify', reject: 'reject', request_more: 'request more info' };
    if (action === 'reject' && !window.confirm(`Reject attestation for "${attestation.activity}"?`)) return;
    alert(`${actionLabels[action].charAt(0).toUpperCase() + actionLabels[action].slice(1)} action for "${attestation.activity}" - implement API call`);
    setSelectedAttestation(null);
  };

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-umber">Verifier Dashboard</h1>
            <p className="text-on-surface-variant mt-1">Review attestations, monitor compliance, and track audit trail</p>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-secondary">📥 Export Report</button>
            <button className="btn btn-primary">⚙️ Settings</button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Pending Review" value={pendingCount} icon="⏳" color="bg-yellow-100 text-yellow-600" trend={12} />
          <StatCard label="Under Review" value={underReviewCount} icon="🔍" color="bg-blue-100 text-blue-600" trend={-5} />
          <StatCard label="High Risk Items" value={overdueCount} icon="🚨" color="bg-red-100 text-red-600" trend={8} />
          <StatCard label="Compliance Score" value={`${complianceScore}%`} icon="📊" color="bg-green-100 text-green-600" trend={3} />
        </div>

        <div className="border-b border-border">
          <nav className="flex gap-6" aria-label="Verifier dashboard tabs">
            {[
              { id: 'queue', label: 'Attestations Queue', count: mockAttestations.filter(a => a.status === 'pending' || a.status === 'under_review').length },
              { id: 'issues', label: 'Compliance Issues', count: mockComplianceIssues.filter(i => i.status !== 'resolved').length },
              { id: 'audit', label: 'Audit Trail', count: mockAuditTrail.length },
              { id: 'reports', label: 'Reports', count: 0 },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label} {tab.count > 0 && <span className="ml-1 px-2 py-0.5 text-xs bg-primary/10 text-primary rounded-full">{tab.count}</span>}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === 'queue' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search attestations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input w-full"
                />
              </div>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input w-full sm:w-40">
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="under_review">Under Review</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
              <select value={filterRisk} onChange={(e) => setFilterRisk(e.target.value)} className="input w-full sm:w-40">
                <option value="all">All Risk Levels</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <select value={filterProgramme} onChange={(e) => setFilterProgramme(e.target.value)} className="input w-full sm:w-48">
                <option value="all">All Programmes</option>
                {programmes.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-on-surface-variant border-b border-border">
                    <th className="p-3 font-medium">Activity</th>
                    <th className="p-3 font-medium hidden md:table-cell">Programme</th>
                    <th className="p-3 font-medium hidden lg:table-cell">Submitted By</th>
                    <th className="p-3 font-medium">Date</th>
                    <th className="p-3 font-medium">Risk</th>
                    <th className="p-3 font-medium hidden sm:table-cell">Status</th>
                    <th className="p-3 font-medium text-right hidden md:table-cell">Amount</th>
                    <th className="p-3 font-medium hidden lg:table-cell">Evidence</th>
                    <th className="p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAttestations.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-on-surface-variant">No attestations found</td>
                    </tr>
                  ) : (
                    filteredAttestations.map((att) => (
                      <tr key={att.id} className="border-b border-border/50 hover:bg-surface-hover transition-colors">
                        <td className="p-3">
                          <p className="font-medium text-umber">{att.activity}</p>
                          <p className="text-xs text-on-surface-variant line-clamp-1">{att.description}</p>
                        </td>
                        <td className="p-3 hidden md:table-cell text-on-surface-variant">{att.programme}</td>
                        <td className="p-3 hidden lg:table-cell text-on-surface-variant">{att.submittedBy}</td>
                        <td className="p-3 text-on-surface-variant">{att.submittedDate}</td>
                        <td className="p-3">{getRiskBadge(att.riskLevel)}</td>
                        <td className="p-3 hidden sm:table-cell">{getStatusBadge(att.status)}</td>
                        <td className="p-3 text-right hidden md:table-cell font-medium text-umber">{formatAmount(att.amount)}</td>
                        <td className="p-3 hidden lg:table-cell text-on-surface-variant">{att.evidenceCount} files</td>
                        <td className="p-3">
                          <div className="flex items-center gap-1">
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => setSelectedAttestation(att)}
                              aria-label="Review"
                            >
                              👁️
                            </button>
                            {att.status === 'pending' && (
                              <>
                                <button className="btn btn-ghost btn-sm text-blue-600" onClick={() => handleAttestationAction('verify', att)}>✓ Verify</button>
                                <button className="btn btn-ghost btn-sm text-red-600" onClick={() => handleAttestationAction('reject', att)}>✕ Reject</button>
                              </>
                            )}
                            {att.status === 'under_review' && (
                              <button className="btn btn-ghost btn-sm text-blue-600" onClick={() => handleAttestationAction('verify', att)}>Complete Review</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'issues' && (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-on-surface-variant border-b border-border">
                    <th className="p-3 font-medium">Issue</th>
                    <th className="p-3 font-medium">Entity</th>
                    <th className="p-3 font-medium">Severity</th>
                    <th className="p-3 font-medium">Date</th>
                    <th className="p-3 font-medium">Status</th>
                    <th className="p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockComplianceIssues.map((issue) => (
                    <tr key={issue.id} className="border-b border-border/50 hover:bg-surface-hover">
                      <td className="p-3 font-medium text-umber">{issue.type}</td>
                      <td className="p-3 text-on-surface-variant">{issue.entity}</td>
                      <td className="p-3">{getSeverityBadge(issue.severity)}</td>
                      <td className="p-3 text-on-surface-variant">{issue.date}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          issue.status === 'open' ? 'bg-red-100 text-red-800' :
                          issue.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {issue.status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex gap-1">
                          <button className="btn btn-ghost btn-sm">👁️ View</button>
                          {issue.status === 'open' && <button className="btn btn-ghost btn-sm text-blue-600">▶ Start</button>}
                          {issue.status === 'in_progress' && <button className="btn btn-ghost btn-sm text-green-600">✓ Resolve</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="space-y-3">
            {mockAuditTrail.map((entry) => (
              <div key={entry.id} className="bg-surface-border rounded-xl p-4 border hover:bg-surface-hover transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-xl">📋</div>
                    <div>
                      <p className="font-medium text-umber">{entry.action}</p>
                      <p className="text-sm text-on-surface-variant">{entry.entity}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-on-surface-variant">
                    <span>{entry.user}</span>
                    <span className="text-xs px-2 py-1 bg-surface rounded-full">{entry.date}</span>
                  </div>
                </div>
                <p className="text-sm text-on-surface-variant mt-3 pl-10">{entry.details}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: 'Monthly Verification Report', desc: 'Summary of all attestations verified this month', icon: '📊', action: 'Generate' },
              { title: 'Compliance Status Report', desc: 'Current compliance issues across all programmes', icon: '📋', action: 'Generate' },
              { title: 'Risk Assessment Report', desc: 'High-risk activities requiring attention', icon: '⚠️', action: 'Generate' },
              { title: 'Verifier Performance', desc: 'Individual verifier metrics and throughput', icon: '👤', action: 'Generate' },
              { title: 'Audit Trail Export', desc: 'Complete audit log for compliance review', icon: '📁', action: 'Export' },
              { title: 'Fund Utilisation Report', desc: 'Verified fund disbursement by programme', icon: '💰', action: 'Generate' },
            ].map((report) => (
              <div key={report.title} className="bg-surface-border rounded-xl p-5 border hover:bg-surface-hover transition-colors">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-headline text-headline-sm text-umber">{report.title}</p>
                    <p className="text-sm text-on-surface-variant mt-1">{report.desc}</p>
                  </div>
                  <span className="text-3xl">{report.icon}</span>
                </div>
                <button className="btn btn-primary mt-4 w-full">{report.action}</button>
              </div>
            ))}
          </div>
        )}

        {selectedAttestation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedAttestation(null)}>
            <div className="bg-surface rounded-xl max-w-3xl w-full max-h-[85vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-headline text-headline-sm text-umber">Review Attestation</h3>
                <button className="btn btn-ghost" onClick={() => setSelectedAttestation(null)}>✕</button>
              </div>
              <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="font-headline text-headline-md text-umber">{selectedAttestation.activity}</h4>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-full">{selectedAttestation.programme}</span>
                      {getRiskBadge(selectedAttestation.riskLevel)}
                      {getStatusBadge(selectedAttestation.status)}
                    </div>
                  </div>
                  <p className="font-headline text-headline-md text-primary">{formatAmount(selectedAttestation.amount)}</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div><p className="text-on-surface-variant">Submitted By</p><p className="font-medium text-umber">{selectedAttestation.submittedBy}</p></div>
                  <div><p className="text-on-surface-variant">Submission Date</p><p className="font-medium text-umber">{selectedAttestation.submittedDate}</p></div>
                  <div><p className="text-on-surface-variant">Evidence Files</p><p className="font-medium text-umber">{selectedAttestation.evidenceCount} files</p></div>
                  {selectedAttestation.reviewer && (
                    <>
                      <div><p className="text-on-surface-variant">Reviewer</p><p className="font-medium text-umber">{selectedAttestation.reviewer}</p></div>
                      <div><p className="text-on-surface-variant">Review Date</p><p className="font-medium text-umber">{selectedAttestation.reviewDate}</p></div>
                    </>
                  )}
                  {selectedAttestation.verifiedDate && (
                    <div><p className="text-on-surface-variant">Verified Date</p><p className="font-medium text-green-700">{selectedAttestation.verifiedDate}</p></div>
                  )}
                  {selectedAttestation.rejectionReason && (
                    <div className="sm:col-span-2"><p className="text-on-surface-variant">Rejection Reason</p><p className="font-medium text-red-700">{selectedAttestation.rejectionReason}</p></div>
                  )}
                </div>

                <div className="pt-4 border-t border-border">
                  <p className="font-medium text-umber mb-2">Description</p>
                  <p className="text-on-surface-variant">{selectedAttestation.description}</p>
                </div>

                <div className="pt-4 border-t border-border">
                  <p className="font-medium text-umber mb-2">Evidence Files</p>
                  <div className="flex flex-wrap gap-2">
                    {Array.from({ length: Math.min(selectedAttestation.evidenceCount, 5) }, (_, i) => (
                      <button key={i} className="btn btn-ghost btn-sm">📄 Evidence {i + 1}</button>
                    ))}
                    {selectedAttestation.evidenceCount > 5 && (
                      <button className="btn btn-ghost btn-sm">+{selectedAttestation.evidenceCount - 5} more</button>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-border flex gap-3 justify-end">
                  {selectedAttestation.status === 'pending' && (
                    <>
                      <button className="btn btn-secondary" onClick={() => handleAttestationAction('request_more', selectedAttestation)}>💬 Request Info</button>
                      <button className="btn btn-secondary text-red-600 border-red-600 hover:bg-red-50" onClick={() => handleAttestationAction('reject', selectedAttestation)}>✕ Reject</button>
                      <button className="btn btn-primary" onClick={() => handleAttestationAction('verify', selectedAttestation)}>✓ Verify & Approve</button>
                    </>
                  )}
                  {selectedAttestation.status === 'under_review' && (
                    <>
                      <button className="btn btn-secondary" onClick={() => handleAttestationAction('request_more', selectedAttestation)}>💬 Request Info</button>
                      <button className="btn btn-primary" onClick={() => handleAttestationAction('verify', selectedAttestation)}>✓ Complete Review</button>
                    </>
                  )}
                  {(selectedAttestation.status === 'verified' || selectedAttestation.status === 'rejected') && (
                    <button className="btn btn-secondary" onClick={() => setSelectedAttestation(null)}>Close</button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}

export default VerifierDashboardPage;