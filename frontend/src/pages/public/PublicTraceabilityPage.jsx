import { useState, useMemo } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';

const mockTransactions = [
  { id: 1, date: '2024-12-15', type: 'donation', from: 'Global Fund', to: 'LoveAll Foundation', amount: 500000, currency: 'USD', status: 'completed', reference: 'TXN-2024-001', programme: 'Education Initiative', activity: 'School Supplies Distribution' },
  { id: 2, date: '2024-12-10', type: 'allocation', from: 'LoveAll Foundation', to: 'Education Programme', amount: 200000, currency: 'USD', status: 'completed', reference: 'ALLOC-2024-045', programme: 'Education Initiative', activity: 'Teacher Training' },
  { id: 3, date: '2024-12-08', type: 'disbursement', from: 'Education Programme', to: 'Community School A', amount: 50000, currency: 'USD', status: 'completed', reference: 'DISP-2024-112', programme: 'Education Initiative', activity: 'Classroom Renovation' },
  { id: 4, date: '2024-12-05', type: 'donation', from: 'Corporate Partner Inc', to: 'LoveAll Foundation', amount: 150000, currency: 'USD', status: 'completed', reference: 'TXN-2024-002', programme: 'Health Programme', activity: 'Medical Camp' },
  { id: 5, date: '2024-12-01', type: 'allocation', from: 'LoveAll Foundation', to: 'Health Programme', amount: 100000, currency: 'USD', status: 'completed', reference: 'ALLOC-2024-046', programme: 'Health Programme', activity: 'Vaccination Drive' },
  { id: 6, date: '2024-11-28', type: 'disbursement', from: 'Health Programme', to: 'Rural Clinic B', amount: 30000, currency: 'USD', status: 'completed', reference: 'DISP-2024-113', programme: 'Health Programme', activity: 'Medicine Supply' },
  { id: 7, date: '2024-11-25', type: 'donation', from: 'Individual Donor', to: 'LoveAll Foundation', amount: 25000, currency: 'USD', status: 'completed', reference: 'TXN-2024-003', programme: 'Women Empowerment', activity: 'Skills Workshop' },
  { id: 8, date: '2024-11-20', type: 'allocation', from: 'LoveAll Foundation', to: 'Women Empowerment', amount: 75000, currency: 'USD', status: 'completed', reference: 'ALLOC-2024-047', programme: 'Women Empowerment', activity: 'Microfinance Training' },
  { id: 9, date: '2024-11-18', type: 'disbursement', from: 'Women Empowerment', to: 'Women Cooperative C', amount: 20000, currency: 'USD', status: 'completed', reference: 'DISP-2024-114', programme: 'Women Empowerment', activity: 'Equipment Purchase' },
  { id: 10, date: '2024-11-15', type: 'donation', from: 'Government Grant', to: 'LoveAll Foundation', amount: 300000, currency: 'USD', status: 'completed', reference: 'TXN-2024-004', programme: 'Environmental Protection', activity: 'Tree Plantation' },
];

const mockStats = {
  totalFunds: 1150000,
  totalOrganisations: 12,
  totalProgrammes: 8,
  totalActivities: 34,
  totalBeneficiaries: 12500,
};

const typeColors = {
  donation: 'bg-blue-100 text-blue-800 border-blue-200',
  allocation: 'bg-purple-100 text-purple-800 border-purple-200',
  disbursement: 'bg-green-100 text-green-800 border-green-200',
  expense: 'bg-orange-100 text-orange-800 border-orange-200',
};

const typeIcons = {
  donation: '💰',
  allocation: '📦',
  disbursement: '🚚',
  expense: '💸',
};

const statusStyles = {
  completed: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  failed: 'bg-red-100 text-red-800',
};

export function PublicTraceabilityPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterProgramme, setFilterProgramme] = useState('all');
  const [filterDateRange, setFilterDateRange] = useState('all');
  const [expandedRow, setExpandedRow] = useState(null);
  const [showFlowDiagram, setShowFlowDiagram] = useState(true);

  const programmes = useMemo(() => [...new Set(mockTransactions.map((t) => t.programme))], []);

  const filteredTransactions = useMemo(() => {
    return mockTransactions.filter((txn) => {
      const matchesSearch = txn.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
        txn.to.toLowerCase().includes(searchQuery.toLowerCase()) ||
        txn.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
        txn.programme.toLowerCase().includes(searchQuery.toLowerCase()) ||
        txn.activity.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'all' || txn.type === filterType;
      const matchesProgramme = filterProgramme === 'all' || txn.programme === filterProgramme;
      return matchesSearch && matchesType && matchesProgramme;
    });
  }, [searchQuery, filterType, filterProgramme]);

  const formatAmount = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 0 }).format(amount);
  };

  const getStatusBadge = (status) => (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[status] || statusStyles.pending}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );

  const getTypeBadge = (type) => (
    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${typeColors[type] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
      {typeIcons[type] || ''} {type.charAt(0).toUpperCase() + type.slice(1)}
    </span>
  );

  const StatCard = ({ label, value, icon, color }) => (
    <div className="bg-surface-border rounded-xl p-5 border">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-on-surface-variant">{label}</p>
          <p className="font-headline text-headline-md text-umber mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
      </div>
    </div>
  );

  return (
    <PageLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-headline text-headline-lg text-umber">Traceability Explorer</h1>
          <p className="text-on-surface-variant mt-1">Transparent fund flow tracking from donor to beneficiary</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard label="Total Funds Tracked" value={formatAmount(mockStats.totalFunds)} icon="💰" color="bg-primary/10 text-primary" />
          <StatCard label="Organisations" value={mockStats.totalOrganisations} icon="🏢" color="bg-blue-100 text-blue-600" />
          <StatCard label="Programmes" value={mockStats.totalProgrammes} icon="📋" color="bg-purple-100 text-purple-600" />
          <StatCard label="Activities" value={mockStats.totalActivities} icon="⚡" color="bg-green-100 text-green-600" />
          <StatCard label="Beneficiaries" value={mockStats.totalBeneficiaries.toLocaleString()} icon="👥" color="bg-orange-100 text-orange-600" />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search transactions, references, entities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input w-full"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input w-full sm:w-40">
              <option value="all">All Types</option>
              <option value="donation">Donations</option>
              <option value="allocation">Allocations</option>
              <option value="disbursement">Disbursements</option>
            </select>
            <select value={filterProgramme} onChange={(e) => setFilterProgramme(e.target.value)} className="input w-full sm:w-48">
              <option value="all">All Programmes</option>
              {programmes.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <select value={filterDateRange} onChange={(e) => setFilterDateRange(e.target.value)} className="input w-full sm:w-40">
              <option value="all">All Time</option>
              <option value="month">Last Month</option>
              <option value="quarter">Last Quarter</option>
              <option value="year">This Year</option>
            </select>
            <div className="flex gap-2">
              <button className="btn btn-secondary" onClick={() => alert('CSV export functionality')}>📥 CSV</button>
              <button className="btn btn-secondary" onClick={() => alert('PDF export functionality')}>📄 PDF</button>
            </div>
          </div>
        </div>

        {showFlowDiagram && (
          <div className="bg-surface-border rounded-xl p-6 border">
            <h3 className="font-headline text-headline-sm text-umber mb-4">Fund Flow Visualization</h3>
            <div className="overflow-x-auto">
              <div className="flex items-center gap-2 min-w-max px-4 py-4">
                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 rounded-xl bg-blue-100 flex items-center justify-center text-4xl border-2 border-blue-300">💰</div>
                  <p className="text-center text-sm font-medium mt-2 text-umber">Donors</p>
                  <p className="text-center text-xs text-on-surface-variant">Global Fund, Corporate, Government</p>
                </div>
                <div className="text-2xl text-primary">→</div>
                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 rounded-xl bg-primary/10 flex items-center justify-center text-4xl border-2 border-primary">🏦</div>
                  <p className="text-center text-sm font-medium mt-2 text-umber">Fund Pools</p>
                  <p className="text-center text-xs text-on-surface-variant">Consolidated Funds</p>
                </div>
                <div className="text-2xl text-primary">→</div>
                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 rounded-xl bg-purple-100 flex items-center justify-center text-4xl border-2 border-purple-300">📋</div>
                  <p className="text-center text-sm font-medium mt-2 text-umber">Programmes</p>
                  <p className="text-center text-xs text-on-surface-variant">Education, Health, Women, Environment</p>
                </div>
                <div className="text-2xl text-primary">→</div>
                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 rounded-xl bg-green-100 flex items-center justify-center text-4xl border-2 border-green-300">⚡</div>
                  <p className="text-center text-sm font-medium mt-2 text-umber">Activities</p>
                  <p className="text-center text-xs text-on-surface-variant">Workshops, Camps, Training, Plantation</p>
                </div>
                <div className="text-2xl text-primary">→</div>
                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 rounded-xl bg-orange-100 flex items-center justify-center text-4xl border-2 border-orange-300">👥</div>
                  <p className="text-center text-sm font-medium mt-2 text-umber">Beneficiaries</p>
                  <p className="text-center text-xs text-on-surface-variant">Communities, Schools, Clinics</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-surface-border rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-hover">
                <tr className="text-left text-on-surface-variant border-b border-border">
                  <th className="p-4 font-medium w-10"></th>
                  <th className="p-4 font-medium">Date</th>
                  <th className="p-4 font-medium hidden sm:table-cell">Type</th>
                  <th className="p-4 font-medium">From → To</th>
                  <th className="p-4 font-medium hidden md:table-cell">Programme</th>
                  <th className="p-4 font-medium hidden lg:table-cell">Activity</th>
                  <th className="p-4 font-medium text-right">Amount</th>
                  <th className="p-4 font-medium hidden sm:table-cell">Status</th>
                  <th className="p-4 font-medium hidden md:table-cell">Reference</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-on-surface-variant">No transactions found matching your filters</td>
                  </tr>
                ) : (
                  filteredTransactions.map((txn) => (
                    <>
                      <tr
                        key={txn.id}
                        className="border-b border-border/50 hover:bg-surface-hover transition-colors cursor-pointer"
                        onClick={() => setExpandedRow(expandedRow === txn.id ? null : txn.id)}
                      >
                        <td className="p-4 text-center">
                          {expandedRow === txn.id ? '▲' : '▼'}
                        </td>
                        <td className="p-4 text-on-surface-variant">{txn.date}</td>
                        <td className="p-4 hidden sm:table-cell">{getTypeBadge(txn.type)}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2 text-sm">
                            <span className="font-medium text-umber">{txn.from}</span>
                            <span className="text-primary">→</span>
                            <span className="text-on-surface-variant">{txn.to}</span>
                          </div>
                        </td>
                        <td className="p-4 hidden md:table-cell text-on-surface-variant">{txn.programme}</td>
                        <td className="p-4 hidden lg:table-cell text-on-surface-variant">{txn.activity}</td>
                        <td className="p-4 text-right font-medium text-umber">{formatAmount(txn.amount, txn.currency)}</td>
                        <td className="p-4 hidden sm:table-cell">{getStatusBadge(txn.status)}</td>
                        <td className="p-4 hidden md:table-cell text-on-surface-variant font-mono text-xs">{txn.reference}</td>
                      </tr>
                      {expandedRow === txn.id && (
                        <tr>
                          <td colSpan={9} className="p-0">
                            <div className="bg-surface p-6 border-t border-border">
                              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div>
                                  <p className="text-xs text-on-surface-variant">Transaction Type</p>
                                  <p className="font-medium text-umber">{txn.type.charAt(0).toUpperCase() + txn.type.slice(1)}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-on-surface-variant">Reference ID</p>
                                  <p className="font-medium text-umber font-mono">{txn.reference}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-on-surface-variant">Programme</p>
                                  <p className="font-medium text-umber">{txn.programme}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-on-surface-variant">Activity</p>
                                  <p className="font-medium text-umber">{txn.activity}</p>
                                </div>
                                <div className="sm:col-span-2">
                                  <p className="text-xs text-on-surface-variant">Flow Path</p>
                                  <p className="font-medium text-umber">{txn.from} → {txn.to}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-on-surface-variant">Amount</p>
                                  <p className="font-headline text-headline-sm text-primary">{formatAmount(txn.amount, txn.currency)}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-on-surface-variant">Status</p>
                                  <p className="font-medium text-umber">{getStatusBadge(txn.status)}</p>
                                </div>
                                <div className="sm:col-span-2">
                                  <p className="text-xs text-on-surface-variant">Date</p>
                                  <p className="font-medium text-umber">{txn.date}</p>
                                </div>
                                <div className="sm:col-span-4">
                                  <p className="text-xs text-on-surface-variant">Linked Documents</p>
                                  <div className="flex flex-wrap gap-2 mt-2">
                                    <button className="btn btn-ghost btn-sm">📄 View Receipt</button>
                                    <button className="btn btn-ghost btn-sm">📋 View Contract</button>
                                    <button className="btn btn-ghost btn-sm">📊 View Report</button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-border flex items-center justify-between text-sm text-on-surface-variant">
            <span>Showing {filteredTransactions.length} of {mockTransactions.length} transactions</span>
            <div className="flex gap-2">
              <button className="btn btn-ghost btn-sm">Previous</button>
              <button className="btn btn-ghost btn-sm">Next</button>
            </div>
          </div>
        </div>

        <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
          <h3 className="font-headline text-headline-sm text-primary mb-3">🔍 About Traceability</h3>
          <div className="grid sm:grid-cols-3 gap-4 text-sm text-on-surface-variant">
            <div>
              <p className="font-medium text-umber mb-1">Full Transparency</p>
              <p>Every fund movement is recorded with timestamps, references, and linked documents for complete auditability.</p>
            </div>
            <div>
              <p className="font-medium text-umber mb-1">Donor to Beneficiary</p>
              <p>Track funds from initial donation through allocations, disbursements, to final impact on communities.</p>
            </div>
            <div>
              <p className="font-medium text-umber mb-1">Verified Data</p>
              <p>All transactions are verified through our attestation workflow before appearing in the public ledger.</p>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

export default PublicTraceabilityPage;