import { useState } from 'react';

export function PublicLedgerPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const pools = [
    {
      id: 'EDUCATION',
      label: 'EDUCATION',
      total: 'INR 15,00,000',
      disbursed: 'INR 11,40,000',
      available: 'INR 3,60,000',
      percent: 76,
      color: 'bg-primary',
      colorLabel: 'text-primary-hover'
    },
    {
      id: 'FOOD',
      label: 'FOOD',
      total: 'INR 12,50,000',
      disbursed: 'INR 8,90,000',
      available: 'INR 3,60,000',
      percent: 71,
      color: 'bg-umber',
      colorLabel: 'text-primary-hover'
    },
    {
      id: 'BIO_DIVERSITY',
      label: 'BIO_DIVERSITY',
      total: 'INR 8,00,000',
      disbursed: 'INR 3,85,000',
      available: 'INR 4,15,000',
      percent: 48,
      color: 'bg-success',
      colorLabel: 'text-primary-hover'
    },
    {
      id: 'HEALTHCARE',
      label: 'HEALTHCARE',
      total: 'INR 4,00,000',
      disbursed: 'INR 0',
      available: 'INR 4,00,000',
      percent: 0,
      color: 'bg-outline',
      colorLabel: 'text-on-surface-variant'
    },
    {
      id: 'OPERATIONS',
      label: 'OPERATIONS',
      total: 'INR 3,00,000',
      disbursed: 'INR 2,10,000',
      available: 'INR 90,000',
      percent: 70,
      color: 'bg-secondary',
      colorLabel: 'text-primary-hover'
    }
  ];

  const programmes = [
    {
      id: 'PRG-EDU-02',
      name: 'Rural STEM Bridge Labs',
      partner: 'Sahyadri Rural Trust',
      category: 'EDUCATION',
      allocated: 'INR 18,20,000',
      disbursed: 'INR 11,40,000',
      auditStatus: 'Audited · AUD-2026-309',
      auditClass: 'bg-success-container text-on-success-container',
      auditIcon: 'verified'
    },
    {
      id: 'PRG-FOD-01',
      name: 'Mid-Day Nutrition Drive',
      partner: 'Sahyadri Rural Trust',
      category: 'FOOD',
      allocated: 'INR 14,50,000',
      disbursed: 'INR 8,90,000',
      auditStatus: 'Supervisor Verified',
      auditClass: 'bg-success-container text-on-success-container',
      auditIcon: 'check_circle'
    },
    {
      id: 'PRG-BIO-04',
      name: 'Western Ghats Reforestation',
      partner: 'Sahyadri Rural Trust',
      category: 'BIO_DIVERSITY',
      allocated: 'INR 9,80,000',
      disbursed: 'INR 3,85,000',
      auditStatus: 'Audit Sample Scheduled',
      auditClass: 'bg-warning-container text-on-warning-container',
      auditIcon: 'schedule'
    },
    {
      id: 'PRG-OPS-05',
      name: 'Core Compliance & Field Ops',
      partner: 'Sahyadri Rural Trust',
      category: 'OPERATIONS',
      allocated: 'INR 6,40,000',
      disbursed: 'INR 2,10,000',
      auditStatus: 'Audited · AUD-2026-298',
      auditClass: 'bg-success-container text-on-success-container',
      auditIcon: 'verified'
    }
  ];

  const kpis = [
    {
      label: 'Total Verified Contributions',
      value: 'INR 42,50,000',
      icon: 'savings',
      iconColor: 'text-primary',
      detail: '4 Active Category Grant Pools'
    },
    {
      label: 'Programme Disbursements',
      value: 'INR 24,15,000',
      icon: 'payments',
      iconColor: 'text-umber',
      detail: '56.8% Utilized · Zero Discrepancies'
    },
    {
      label: 'Audited Field Activities',
      value: '18 Verified',
      icon: 'fact_check',
      iconColor: 'text-success',
      detail: '4 Sampled by Independent Verifier'
    },
    {
      label: 'Active Partner NGOs',
      value: '1 Verified',
      icon: 'domain_verification',
      iconColor: 'text-umber',
      detail: 'Sahyadri Rural Trust · ASIP-NGO-042'
    }
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased">
      {/* Public Top Navigation Header */}
      <header className="bg-umber text-on-umber border-b border-umber-hover sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-lg min-w-0">
            <a href="/public-ledger" className="flex items-center gap-gutter-sm shrink-0">
              <div className="w-8 h-8 rounded bg-primary flex items-center justify-center shrink-0" aria-hidden="true">
                <span className="material-symbols-outlined text-[18px] text-on-primary">account_balance</span>
              </div>
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-umber leading-tight">LoveAll Ledger</span>
                <span className="font-label text-label-sm text-umber-container/75 leading-tight">ASIP · Atria Foundation</span>
              </div>
            </a>
            <nav aria-label="Public transparency navigation" className="hidden md:flex items-center gap-1">
              <a href="/public-ledger" aria-current="page" className="px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-md">Public Ledger</a>
              <a href="/public-traceability" className="px-gutter-md py-2 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">Traceability Explorer</a>
            </nav>
          </div>
          <div className="flex items-center gap-gutter-md shrink-0">
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-umber-hover text-umber-container font-label text-label-sm">SIMULATED PUBLIC LEDGER</span>
            <a href="/" className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-md border border-umber-container/30 text-on-umber hover:bg-umber-hover font-label text-label-md transition-colors">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">login</span>
              <span>Partner Portal</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Editorial Hero Band */}
        <section aria-labelledby="ledger-hero-title" className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg pb-gutter-lg border-b border-outline-variant">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">verified</span>
              <span>FY 2026–27 · INDEPENDENTLY AUDITED LEDGER</span>
            </div>
            <h1 id="ledger-hero-title" className="font-headline text-display-md text-umber text-balance">Charitable Fund Transparency Ledger</h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">Publicly verifiable record of incoming charitable contributions, category pool allocations, and independently audited programme outcomes across Atria Foundation partner NGOs.</p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <a href="/public-traceability" className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shadow-sm">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">account_tree</span>
              <span>Trace a Grant</span>
            </a>
          </div>
        </section>

        {/* 4-Column Summary KPI Strip */}
        <section aria-label="Public ledger summary metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          {kpis.map((kpi, i) => (
            <article key={i} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface-variant">{kpi.label}</span>
                <span className={`material-symbols-outlined text-[20px] ${kpi.iconColor}`} aria-hidden="true">{kpi.icon}</span>
              </div>
              <p className="font-headline text-headline-md text-umber tabular-nums">{kpi.value}</p>
              <p className="font-body text-body-sm text-on-surface-variant">{kpi.detail}</p>
            </article>
          ))}
        </section>

        {/* Funding Category Pool Breakdown */}
        <section aria-labelledby="pool-breakdown-title" className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h2 id="pool-breakdown-title" className="font-headline text-headline-md text-umber">Funding Category Pool Allocation</h2>
              <p className="font-body text-body-md text-on-surface-variant">Ring-fenced charitable pools tracked by purpose from donor receipt to field execution.</p>
            </div>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">Updated: 15 Oct 2026</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-gutter-md pt-gutter-xs">
            {pools.map((pool, i) => (
              <div key={i} className="bg-surface-container-low rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-umber">{pool.label}</span>
                  <span className={`font-label text-label-sm ${pool.colorLabel} tabular-nums`}>{pool.percent}%</span>
                </div>
                <div>
                  <p className="font-title text-title-md text-umber tabular-nums">{pool.total}</p>
                  <p className="font-body text-body-sm text-on-surface-variant tabular-nums">Disbursed: {pool.disbursed}</p>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden" role="progressbar" aria-valuenow={pool.percent} aria-valuemin="0" aria-valuemax="100" aria-label={`${pool.label} pool utilization ${pool.percent}%`}>
                  <div className={`h-full ${pool.color} rounded-full`} style={{ width: `${pool.percent}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Active Programmes & Verified Outcomes Table */}
        <section aria-labelledby="programmes-ledger-title" className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
          <div className="p-gutter-lg border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h2 id="programmes-ledger-title" className="font-headline text-headline-md text-umber">Active Programmes &amp; Audit Status</h2>
              <p className="font-body text-body-md text-on-surface-variant">Select any programme to inspect its full contribution-to-outcome chain in the Traceability Explorer.</p>
            </div>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">4 Active Programmes</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Programme</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Partner NGO</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Category</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Allocated</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Disbursed</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Audit Status</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Traceability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {programmes.map((p, i) => (
                  <tr key={i} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="px-gutter-md py-4">
                      <div className="flex flex-col">
                        <span className="font-title text-title-md text-umber">{p.name}</span>
                        <span className="font-mono text-mono-sm text-on-surface-variant">{p.id}</span>
                      </div>
                    </td>
                    <td className="px-gutter-md py-4 font-body text-body-md text-umber">{p.partner}</td>
                    <td className="px-gutter-md py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-surface-container text-umber font-mono text-mono-sm">{p.category}</span>
                    </td>
                    <td className="px-gutter-md py-4 text-right font-mono text-mono-sm text-umber tabular-nums">{p.allocated}</td>
                    <td className="px-gutter-md py-4 text-right font-mono text-mono-sm text-umber tabular-nums">{p.disbursed}</td>
                    <td className="px-gutter-md py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${p.auditClass} font-label text-label-sm`}>
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">{p.auditIcon}</span>
                        <span>{p.auditStatus}</span>
                      </span>
                    </td>
                    <td className="px-gutter-md py-4 text-right">
                      <a href="/public-traceability" className="inline-flex items-center gap-1 font-label text-label-md text-primary-hover hover:underline">
                        <span>Trace Fund</span>
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Public Footer */}
      <footer className="bg-surface-container-low border-t border-outline-variant py-gutter-lg">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
          <p className="font-body text-body-sm text-on-surface-variant">LoveAll Transparency Ledger · ASIP · Atria Foundation Public Standard</p>
          <p className="font-label text-label-sm text-on-surface-variant">SIMULATED DATA · Public-safe aggregated figures only</p>
        </div>
      </footer>
    </div>
  );
}

export default PublicLedgerPage;