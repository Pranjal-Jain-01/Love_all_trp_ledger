import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { PageLayout } from '../../components/layout/PageLayout';
import apiClient from '../../services/api';
import { Skeleton, ScaleIn, StaggeredList } from '../../components/animations';

// Ledger Receipt Page - Prototype
// Displays a receipt proving ledger inclusion of a simulated event.
// Shows: receipt ID, Merkle proof, containing block, and the day's block hash.
// A receipt proves ledger inclusion only - it does not independently verify
// field activity or spending. All values are simulated prototype data.
//
// Visual design mirrors the Stitch-generated HTML mock:
// deep umber sidebar, surface tokens, material-symbols-outlined icons,
// headline-lg Lora / title-md Plus Jakarta Sans typography.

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
      icon: 'receipt_long',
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

  if (loading) {
    return (
      <PageLayout
        navigationItems={adminNavigationItems}
        activeRoute="/ledger-receipt"
        organisation={{ name: 'Sahyadri Rural Trust' }}
        sidebarTitle="Admin Workspace"
        sidebarSubtitle="ASIP · Atria Foundation"
        breadcrumbs={breadcrumbs}
        user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
        profileMenuItems={[
          { href: '/admin-org-profile', label: 'Organisation Profile' },
          { href: '/admin-settings', label: 'Platform Settings' },
          { href: '/', label: 'Sign Out' },
        ]}
      >
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-gutter-md">
          <Skeleton width="48px" height="48px" radius="full" className="mx-auto mb-4" />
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
        sidebarSubtitle="ASIP · Atria Foundation"
        breadcrumbs={breadcrumbs}
        user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
        profileMenuItems={[
          { href: '/admin-org-profile', label: 'Organisation Profile' },
          { href: '/admin-settings', label: 'Platform Settings' },
          { href: '/', label: 'Sign Out' },
        ]}
      >
        <ScaleIn duration={400} delay={50}>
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
                  receipt_long
                </span>
                <span>View sample receipt (EVT-SIM-001)</span>
              </a>
            )}
          </section>
        </ScaleIn>
      </PageLayout>
    );
  }

  const { verified: receiptVerified, verificationNote, block, proof, eventsInBlock, receiptId, simulated } = receipt;

  return (
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute={`/ledger-receipt/${eventId}`}
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Admin Workspace"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={breadcrumbs}
      user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
      profileMenuItems={[
        { href: '/admin-org-profile', label: 'Organisation Profile' },
        { href: '/admin-settings', label: 'Platform Settings' },
        { href: '/', label: 'Sign Out' },
      ]}
    >
      {/* Page Title & Chips */}
      <section className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
            LEDGER RECEIPT · PROTOTYPE
          </span>
          <span className="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
            SIMULATED
          </span>
        </div>
        <h1 className="font-headline text-headline-lg text-umber">
          Receipt {receiptId}
        </h1>
      </section>

      {/* Receipt ID & Verification Card */}
      <section aria-label="Receipt verification summary" className="mt-gutter-md bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Receipt Identifier</span>
            <p className="font-display text-headline-lg text-umber tabular-nums break-all">{receiptId}</p>
            <p className="font-body text-body-md text-on-surface-variant">
              Points to event <span className="font-mono text-mono-sm text-umber">{eventId}</span> in block <span className="font-mono text-mono-sm text-umber">#{block.blockNumber}</span>. No private record or salt is exposed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label text-label-md ${
                receiptVerified
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {receiptVerified ? 'verified' : 'error'}
              </span>
              <span>{receiptVerified ? 'VERIFIED' : 'INVALID'}</span>
            </span>
            <button
              type="button"
              onClick={handleVerify}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">fact_check</span>
              <span>Verify receipt</span>
            </button>
          </div>
        </div>

        <p className="font-body text-body-sm text-on-surface-variant italic pt-gutter-sm border-t border-outline-variant">
          Prototype only. Proves ledger inclusion of this simulated event; does not independently verify field activity or spending.
        </p>
      </section>

      {/* Two-Column Grid: Merkle Proof & Containing Block */}
      <StaggeredList stagger={70} className="mt-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-start">
        {/* Left Column: Merkle Proof */}
        <section aria-labelledby="merkle-heading" className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <div>
              <h2 id="merkle-heading" className="font-headline text-headline-md text-umber">Merkle Proof</h2>
              <span className="font-mono text-mono-sm text-on-surface-variant">SHA-256 · SIMULATED</span>
            </div>
          </div>

          <dl className="flex flex-col gap-3 text-body-sm">
            <div className="flex flex-col gap-0.5">
              <dt className="font-label text-label-sm text-on-surface-variant uppercase">Event Hash</dt>
              <dd className="font-mono text-mono-sm text-umber break-all bg-surface p-2 rounded border border-outline-variant">{proof.eventHash}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="font-label text-label-sm text-on-surface-variant uppercase">Leaf Hash</dt>
              <dd className="font-mono text-mono-sm text-umber break-all bg-surface p-2 rounded border border-outline-variant">{proof.leafHash}</dd>
            </div>
            <div className="grid grid-cols-3 gap-gutter-sm">
              <div className="p-2.5 rounded bg-surface border border-outline-variant">
                <dt className="font-label text-label-sm text-on-surface-variant">Leaf Index</dt>
                <dd className="font-mono text-title-md text-umber tabular-nums">{proof.leafIndex}</dd>
              </div>
              <div className="p-2.5 rounded bg-surface border border-outline-variant">
                <dt className="font-label text-label-sm text-on-surface-variant">Leaf Count</dt>
                <dd className="font-mono text-title-md text-umber tabular-nums">{proof.leafCount}</dd>
              </div>
              <div className="p-2.5 rounded bg-surface border border-outline-variant">
                <dt className="font-label text-label-sm text-on-surface-variant">Block Number</dt>
                <dd className="font-mono text-title-md text-umber tabular-nums">#{proof.blockNumber}</dd>
              </div>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="font-label text-label-sm text-on-surface-variant uppercase">Merkle Root</dt>
              <dd className="font-mono text-mono-sm text-umber break-all bg-surface p-2 rounded border border-outline-variant">{proof.merkleRoot}</dd>
            </div>
          </dl>

          {/* Siblings List */}
          <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant">
            <h3 className="font-label text-label-md text-umber uppercase tracking-wider">Siblings Path</h3>
            <ul className="flex flex-col gap-2">
              {proof.siblings.map((sibling, i) => (
                <li key={i} className="animate-slide-up flex items-center justify-between gap-2 p-2.5 rounded bg-surface border border-outline-variant" style={{ animationDelay: `${i * 50}ms` }}>
                  <span className={`px-2 py-0.5 rounded bg-surface-container text-umber font-label text-label-sm shrink-0`}>
                    {sibling.position}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant truncate">{sibling.hash}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Right Column: Containing Block */}
        <section aria-labelledby="block-heading" className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <div>
              <h2 id="block-heading" className="font-headline text-headline-md text-umber">Containing Block</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Block that finalises this event's inclusion.</p>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                block.blockHashValid
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              {block.blockHashValid ? 'Block Hash Valid ✔' : 'Block Hash Invalid ✘'}
            </span>
          </div>

          <dl className="flex flex-col gap-3 text-body-sm">
            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="p-2.5 rounded bg-surface border border-outline-variant">
                <dt className="font-label text-label-sm text-on-surface-variant">Block Number</dt>
                <dd className="font-mono text-title-md text-umber tabular-nums">#{block.blockNumber}</dd>
              </div>
              <div className="p-2.5 rounded bg-surface border border-outline-variant">
                <dt className="font-label text-label-sm text-on-surface-variant">Event Count</dt>
                <dd className="font-mono text-title-md text-umber tabular-nums">{block.eventCount}</dd>
              </div>
            </div>

            <div className="flex flex-col gap-0.5">
              <dt className="font-label text-label-sm text-on-surface-variant uppercase">Block Hash</dt>
              <dd className="font-mono text-mono-sm text-umber break-all bg-surface p-2 rounded border border-outline-variant">{block.blockHash}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="font-label text-label-sm text-on-surface-variant uppercase">Merkle Root</dt>
              <dd className="font-mono text-mono-sm text-umber break-all bg-surface p-2 rounded border border-outline-variant">{block.merkleRoot}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="font-label text-label-sm text-on-surface-variant uppercase">Previous Hash</dt>
              <dd className="font-mono text-mono-sm text-on-surface-variant break-all bg-surface p-2 rounded border border-outline-variant">{block.previousBlockHash}</dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant">
            <h3 className="font-label text-label-md text-umber uppercase tracking-wider">Events in Block #{block.blockNumber}</h3>
            <div className="flex flex-wrap gap-2">
              <StaggeredList stagger={70}>
                {eventsInBlock.map((e) => (
                  <span
                    key={e.eventId}
                    className={`px-2.5 py-1 rounded-full font-mono text-mono-sm border ${
                      e.eventId === eventId
                        ? 'bg-primary-container text-on-primary-container border-primary/30'
                        : 'bg-surface-container text-on-surface-variant border-outline-variant/30'
                    }`}
                  >
                    {e.eventId}
                  </span>
                ))}
              </StaggeredList>
            </div>
          </div>
        </section>
      </StaggeredList>

      {/* Bottom Section: Daily Block Hash */}
      <section aria-labelledby="daily-block-heading" className="mt-gutter-lg bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-2">
            <h2 id="daily-block-heading" className="font-headline text-headline-md text-umber">Daily Block Hash</h2>
            <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-label text-label-sm">SIMULATED</span>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
              dailyHash.blockHashValid
                ? 'bg-success-container text-on-success-container'
                : 'bg-error-container text-on-error-container'
            }`}
          >
            {dailyHash.blockHashValid ? 'Hash Valid ✔' : 'Hash Invalid ✘'}
          </span>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div className="p-3 rounded-md bg-surface-container-lowest border border-outline-variant">
            <dt className="font-label text-label-sm text-on-surface-variant">Block Number</dt>
            <dd className="font-mono text-title-md text-umber tabular-nums mt-0.5">#{dailyHash.blockNumber}</dd>
          </div>
          <div className="p-3 rounded-md bg-surface-container-lowest border border-outline-variant">
            <dt className="font-label text-label-sm text-on-surface-variant">Daily Block Hash</dt>
            <dd className="font-mono text-mono-sm text-umber break-all mt-0.5">{dailyHash.blockHash}</dd>
          </div>
          <div className="p-3 rounded-md bg-surface-container-lowest border border-outline-variant">
            <dt className="font-label text-label-sm text-on-surface-variant">Merkle Root</dt>
            <dd className="font-mono text-mono-sm text-umber break-all mt-0.5">{dailyHash.merkleRoot}</dd>
          </div>
        </dl>

        <p className="font-body text-body-sm text-on-surface-variant italic">
          Prototype only. Labelled simulated; do not publish outside the prototype.
        </p>
      </section>
    </PageLayout>
  );
}

export default LedgerReceiptPage;
