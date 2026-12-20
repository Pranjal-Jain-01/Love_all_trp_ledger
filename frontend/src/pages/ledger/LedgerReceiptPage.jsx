import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { PageLayout } from '../../components/layout/PageLayout';
import apiClient from '../../services/api';

// Ledger Receipt Page - Prototype
// Displays a receipt proving ledger inclusion of a simulated event.
// Shows: receipt ID, Merkle proof, containing block, and the day's block hash.
// A receipt proves ledger inclusion only - it does not independently verify
// field activity or spending. All values are simulated prototype data.

export function LedgerReceiptPage() {
  const { eventId } = useParams();

  // Navigation items for Admin sidebar (receipt page included)
  const adminNavigationItems = [
    { path: '/admin-dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/admin-organisations', label: 'Organisations', icon: 'corporate_fare' },
    { path: '/admin-users', label: 'Users', icon: 'group' },
    { path: '/admin-programmes', label: 'Programmes', icon: 'folder_open' },
    { path: '/field-submissions', label: 'Activities', icon: 'fact_check' },
    { path: '/admin-assignments', label: 'Assignments', icon: 'assignment_ind' },
    { path: '/finance-contributions', label: 'Contributions', icon: 'savings' },
    { path: '/finance-dashboard', label: 'Fund Management', icon: 'account_balance_wallet' },
    { path: '/admin-org-profile', label: 'Partners', icon: 'handshake' },
    { path: '/verifier-dashboard', label: 'Compliance', icon: 'verified_user' },
    { path: '/admin-documents', label: 'Documents', icon: 'description' },
    { path: '/finance-transfers', label: 'Disbursements', icon: 'swap_horiz' },
    { path: '/public-ledger', label: 'Ledger', icon: 'receipt_long' },
    { path: '/admin-analytics', label: 'Analytics', icon: 'analytics' },
    { path: '/admin-settings', label: 'Settings', icon: 'settings' },
    {
      path: '/ledger-receipt/EVT-SIM-001',
      label: 'Ledger Receipt',
      icon: 'receipt',
      badge: 'SIMULATED',
      badgeClass: 'bg-warning-container text-on-warning-container',
    },
  ];

  const breadcrumbs = [
    { label: 'Admin', href: '/admin-dashboard' },
    { label: 'Ledger Receipt' },
  ];

  const [receipt, setReceipt] = useState(null);
  const [dailyHash, setDailyHash] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReceipt = async () => {
    if (!eventId) return;
    try {
      const data = await apiClient.get(`/prototype-ledger/receipt/${eventId}`);
      setReceipt(data);
    } catch (err) {
      setError(err.message || 'Failed to load receipt');
    } finally {
      setLoading(false);
    }
  };

  const fetchDailyHash = async () => {
    try {
      const data = await apiClient.get('/prototype-ledger/daily-block-hash');
      setDailyHash(data);
    } catch (err) {
      // Daily hash is supplementary; don't fail the page on it
      console.warn('Daily block hash unavailable:', err.message);
    }
  };

  useEffect(() => {
    fetchReceipt();
    fetchDailyHash();
  }, [eventId]);

  const handleVerify = () => {
    fetchReceipt();
    fetchDailyHash();
  };

  const truncateHash = (hash, keep = 12) => {
    if (!hash) return '-';
    return hash.length > keep * 2 + 1
      ? `${hash.slice(0, keep)}…${hash.slice(-keep)}`
      : hash;
  };

  if (loading) {
    return (
      <PageLayout
        navigationItems={adminNavigationItems}
        activeRoute="/ledger-receipt"
        organisation={{ name: 'Sahyadri Rural Trust' }}
        sidebarTitle="Admin Workspace"
        breadcrumbs={breadcrumbs}
        user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
      >
        <div className="flex flex-col items-center justify-center min-h-[300px] gap-gutter-md">
          <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
            hourglass_empty
          </span>
          <p className="font-body text-body-md text-on-surface-variant">Loading receipt…</p>
        </div>
      </PageLayout>
    );
  }

  if (error || !receipt) {
    return (
      <PageLayout
        navigationItems={adminNavigationItems}
        activeRoute="/ledger-receipt"
        organisation={{ name: 'Sahyadri Rural Trust' }}
        sidebarTitle="Admin Workspace"
        breadcrumbs={breadcrumbs}
        user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
      >
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col items-center justify-center gap-gutter-md min-h-[300px]">
          <span className="material-symbols-outlined text-[40px] text-error" aria-hidden="true">
            error
          </span>
          <h2 className="font-title text-title-lg text-umber">Receipt Not Found</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {error || `No ledger receipt found for event ${eventId}.`}
          </p>
          {eventId && (
            <a
              href="/ledger-receipt/EVT-SIM-001"
              className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                receipt
              </span>
              <span>View sample receipt (EVT-SIM-001)</span>
            </a>
          )}
        </section>
      </PageLayout>
    );
  }

  const { verified, verificationNote, block, proof, eventsInBlock, receiptId, simulated } = receipt;

  return (
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute={`/ledger-receipt/${eventId}`}
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Admin Workspace"
      breadcrumbs={breadcrumbs}
      user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
    >
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-xs">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">receipt</span>
            <span>LEDGER RECEIPT · PROTOTYPE</span>
          </div>
          <h1 className="font-headline text-headline-lg text-umber">Receipt {receiptId}</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Proof of ledger inclusion for simulated event{' '}
            <span className="font-mono text-mono-sm text-umber">{eventId}</span>.{' '}
            {simulated ? '(SIMULATED data)' : ''}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-gutter-sm">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm ${
              verified
                ? 'bg-success-container text-on-success-container'
                : 'bg-error-container text-on-error-container'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              {verified ? 'verified' : 'error'}
            </span>
            <span>{verified ? 'VERIFIED' : 'INVALID'}</span>
          </span>
          <button
            onClick={handleVerify}
            className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md border border-outline-variant bg-surface-container-lowest text-umber font-label text-label-md hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              refresh
            </span>
            <span>Verify receipt</span>
          </button>
        </div>
      </div>

      {/* Receipt ID card */}
      <section className="mt-gutter-md bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <p className="font-label text-label-sm text-on-surface-variant">Receipt ID</p>
            <p className="font-display text-headline-lg text-umber tabular-nums tracking-wider">{receiptId}</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Points to event <span className="font-mono text-mono-sm text-umber">{eventId}</span> in block{' '}
              <span className="font-mono text-mono-sm text-umber">#{block.blockNumber}</span>. No private record or salt is exposed.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <span
              className={`font-mono text-mono-xs uppercase tracking-wider px-2 py-1 rounded ${
                simulated ? 'bg-warning-container text-on-warning-container' : 'bg-surface-container-low text-on-surface-variant'
              }`}
            >
              SIMULATED
            </span>
            <span className="font-label text-label-xs text-on-surface-variant/70">
              Prototype only
            </span>
          </div>
        </div>
      </section>

      {/* Verification note */}
      <p className="mt-gutter-md font-body text-body-sm text-on-surface-variant/80 italic max-w-2xl">
        {verificationNote}
      </p>

      <div className="mt-gutter-lg grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
        {/* Merkle Proof */}
        <section className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-umber">Merkle Proof</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Lets a verifier check that this event is included in the block.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Event Hash</p>
              <p className="font-mono text-mono-xs text-umber break-all">{proof.eventHash}</p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Leaf Hash</p>
              <p className="font-mono text-mono-xs text-umber break-all">{proof.leafHash}</p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Leaf Index</p>
              <p className="font-mono text-mono-sm text-umber tabular-nums">{proof.leafIndex}</p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Leaf Count</p>
              <p className="font-mono text-mono-sm text-umber tabular-nums">{proof.leafCount}</p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Merkle Root</p>
              <p className="font-mono text-mono-xs text-umber break-all">{proof.merkleRoot}</p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Block Number</p>
              <p className="font-mono text-mono-sm text-umber tabular-nums">{proof.blockNumber}</p>
            </div>
          </div>

          <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm mb-gutter-sm">
              <p className="font-label text-label-sm text-on-surface-variant">Proof Siblings</p>
              <span className="font-label text-label-xs text-on-surface-variant/70">{proof.siblings.length} sibling(s)</span>
            </div>
            <ul className="divide-y divide-outline-variant">
              {proof.siblings.map((sibling, i) => (
                <li key={i} className="px-gutter-md py-3 flex items-center justify-between">
                  <div className="flex items-center gap-gutter-sm">
                    <span
                      className={`font-mono text-mono-sm px-2 py-0.5 rounded text-xs font-medium ${
                        sibling.position === 'LEFT'
                          ? 'bg-success-container/20 text-success'
                          : 'bg-warning-container/20 text-warning'
                      }`}
                    >
                      {sibling.position}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">sibling hash</span>
                  </div>
                  <p className="font-mono text-mono-sm text-umber break-all text-right max-w-[200px]">
                    {sibling.hash}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <p className="font-body text-body-sm text-on-surface-variant/70 text-right mt-auto">
            Hash algorithm: {proof.hashAlgorithm} · Pairing: {proof.pairingRule}
          </p>
        </section>

        {/* Containing Block */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-umber">Containing Block</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Block that finalises this event's inclusion.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Block Number</p>
              <p className="font-mono text-mono-sm text-umber tabular-nums">#{block.blockNumber}</p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Block Hash</p>
              <p className="font-mono text-mono-xs text-umber break-all">{block.blockHash}</p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Merkle Root</p>
              <p className="font-mono text-mono-xs text-umber break-all">{block.merkleRoot}</p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Previous Hash</p>
              <p className="font-mono text-mono-xs text-umber break-all">{block.previousBlockHash}</p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Event Count</p>
              <p className="font-mono text-mono-sm text-umber tabular-nums">{block.eventCount}</p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Block Hash Valid</p>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-label-xs ${
                  block.blockHashValid ? 'bg-success-container/20 text-success' : 'bg-error-container/20 text-error'
                }`}
              >
                {block.blockHashValid ? '✔' : '✘'}
              </span>
            </div>
          </div>

          <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Events in this block</p>
              <ul className="flex flex-wrap gap-gutter-xs">
                {eventsInBlock.map((e) => (
                  <li key={e.eventId} className="px-2 py-1 rounded bg-surface-container-lowest text-[11px] font-mono text-mono-xs text-on-surface-variant border border-outline-variant/30">
                    {e.eventId} (leaf {e.leafIndex})
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="font-body text-body-sm text-on-surface-variant/70 text-right mt-auto">
            {block.createdAt} · {block.hashAlgorithm}
          </p>
        </section>
      </div>

      {/* Daily Block Hash */}
      <section className="mt-gutter-lg bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
        <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
          <div>
            <h2 className="font-title text-title-lg text-umber">Daily Block Hash</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Hash of the most recent (final) block for the day.
            </p>
          </div>
          <span
            className="font-mono text-mono-xs uppercase tracking-wider px-2 py-1 rounded bg-warning-container text-on-warning-container"
          >
            SIMULATED
          </span>
        </div>

        <div className="pt-gutter-sm">
          {dailyHash ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
                <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Block Number</p>
                <p className="font-mono text-mono-sm text-umber tabular-nums">#{dailyHash.blockNumber}</p>
              </div>
              <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
                <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Daily Block Hash</p>
                <p className="font-mono text-mono-xs text-umber break-all">{dailyHash.blockHash}</p>
              </div>
              <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
                <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Merkle Root</p>
                <p className="font-mono text-mono-xs text-umber break-all">{dailyHash.merkleRoot}</p>
              </div>
              <div className="bg-surface-container-low border border-outline-variant/50 rounded-md p-gutter-md">
                <p className="font-label text-label-xs text-on-surface-variant/70 uppercase tracking-wider">Hash Valid</p>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-label-xs ${
                    dailyHash.blockHashValid ? 'bg-success-container/20 text-success' : 'bg-error-container/20 text-error'
                  }`}
                >
                  {dailyHash.blockHashValid ? '✔' : '✘'}
                </span>
              </div>
            </div>
          ) : (
            <p className="font-body text-body-sm text-on-surface-variant/70">Daily block hash unavailable.</p>
          )}
        </div>

        <p className="mt-gutter-sm font-label text-label-xs text-on-surface-variant/60 italic">
          {dailyHash?.note || 'Prototype only. Labelled simulated; do not publish outside the prototype.'}
        </p>
      </section>
    </PageLayout>
  );
}

export default LedgerReceiptPage;
