import { useState } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { apiClient } from '../../services/api';
import DataError from '../../components/common/DataError';

// Field Worker ID Pass Page
// Digital identity card for field workers. Printable and follows the
// LoveAll Ledger design system.
// Identity is loaded from the auth session; the assigned programme is loaded
// from the backend (GET /api/workers/assigned-programmes).
export function FieldIDPass() {
  const [printing, setPrinting] = useState(false);
  const { user, loading: authLoading, isAuthenticated, isField, logout } = useAuth();

  const {
    data: programmesData,
    loading: programmesLoading,
    error: programmesError,
    refetch: refetchAssigned,
  } = useApi(() => apiClient.get('/workers/assigned-programmes'), []);

  const loading = authLoading || programmesLoading;
  const error = programmesError;

  const assignedProgrammes = programmesData?.programmes ?? [];
  const programme = assignedProgrammes[0]?.programme?.name || '—';

  const fieldWorker = {
    id: (user && user.id) || 'EMP-042-019',
    name: (user && user.name) || 'Vikram Patil',
    role: (user && user.role) || 'Field Worker',
    organisation: (user && user.organisation) || 'Sahyadri Rural Trust',
    programme,
    issuedAt: '12 Dec 2026',
    validUntil: '11 Dec 2027',
    bloodGroup: 'B+',
    emergencyContact: '+91 98765 43210',
    avatar: (user && user.initials) || 'VP',
  };

  const handlePrint = () => {
    setPrinting(true);
    window.print();
    setPrinting(false);
  };

  // Base classes for the pass wrapper; the print layout is toggled with a
  // plain string (computed outside JSX) to avoid a ternary inside a
  // template-literal attribute value, which trips up the parser.
  const basePassClass =
    'relative rounded-xl border border-outline-variant shadow-lg bg-surface-container text-on-surface overflow-hidden';
  const passClass = `${basePassClass} ${printing ? 'h-[297mm] w-[210mm] mx-auto break-inside-avoid' : 'max-h-[560px] aspect-[0.71]'}`;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-gutter-md">
        <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
          hourglass_empty
        </span>
        <p className="font-body text-body-md text-on-surface-variant">Loading ID Pass…</p>
      </div>
    );
  }

  if (error) {
    return <DataError onRetry={refetchAssigned} />;
  }

  return (
    <PageLayout
      navigationItems={[
        { path: '/field-dashboard', label: 'Field Dashboard', icon: 'dashboard' },
        { path: '/field-submit-activity', label: 'Submit Activity Record', icon: 'add_task' },
        { path: '/field-submissions', label: 'My Submissions', icon: 'fact_check' },
        { path: '/field-id-pass', label: 'ID Pass', icon: 'badge', active: true },
      ]}
      activeRoute="/field-id-pass"
      organisation={{ name: fieldWorker.organisation }}
      sidebarTitle="Field Worker"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={[
        { label: 'Field Worker', href: '/field-dashboard' },
        { label: 'ID Pass' },
      ]}
      user={{ name: fieldWorker.name, role: fieldWorker.role, initials: fieldWorker.avatar }}
      showSearch={false}
      showNotifications={false}
      contentClassName="justify-center items-center"
      profileMenuItems={[
        { href: '/field-dashboard', label: 'Field Dashboard' },
        { href: '/', label: 'Sign Out' },
      ]}
    >
      <div className="w-full max-w-[420px]">
        {/* Print-only wrapper: the card fills the page when printed */}
        <section className={passClass}>
          {/* Top brand band */}
          <div className="bg-primary text-on-primary p-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-on-primary flex items-center justify-center text-primary font-display font-bold text-xl">
              LT
            </div>
            <div>
              <p className="font-label text-label-sm text-on-primary/90 uppercase tracking-wider">
                LoveAll Transparency Ledger
              </p>
              <p className="font-body text-body-xs text-on-primary/80 leading-tight">
                {fieldWorker.organisation} · ASIP, Atria Foundation
              </p>
            </div>
            <span
              className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold text-on-primary bg-primary/20 uppercase tracking-wider"
              aria-hidden="true"
            >
              <span className="material-symbols-outlined text-[10px]">verified</span>
              Issued
            </span>
          </div>

          {/* Card body */}
          <div className="p-5 flex flex-col gap-4">
            <div className="flex gap-4">
              {/* Photo / avatar */}
              <div className="relative w-24 h-24 shrink-0">
                <div
                  className="w-full h-full rounded-lg border-2 border-primary/30 bg-surface-container-low flex items-center justify-center overflow-hidden shadow-sm"
                >
                  <span className="material-symbols-outlined text-[40px] text-primary">
                    person
                  </span>
                </div>
                <span
                  className="absolute -right-1 -bottom-1 w-6 h-6 rounded-full bg-success border-2 border-surface-container flex items-center justify-center text-[10px] font-bold text-on-success shadow-sm"
                  aria-hidden="true"
                >
                  ✓
                </span>
              </div>

              <div className="flex-1 flex flex-col gap-1">
                <span className="font-mono text-mono-xs text-primary/70 tracking-wider uppercase">
                  FIELD ID PASS
                </span>
                <h2 className="font-title text-title-lg text-umber leading-tight">
                  {fieldWorker.name}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant leading-tight">
                  {fieldWorker.role} · {fieldWorker.programme}
                </p>
              </div>
            </div>

            <div className="h-px bg-outline-variant/30 self-stretch" />

            {/* Details grid */}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-left">
              {[
                { label: 'Employee ID', value: fieldWorker.id, key: 'id' },
                { label: 'Role', value: fieldWorker.role, key: 'role' },
                { label: 'Blood Group', value: fieldWorker.bloodGroup, key: 'blood' },
                { label: 'Emergency Contact', value: fieldWorker.emergencyContact, key: 'emergency' },
                { label: 'Issued On', value: fieldWorker.issuedAt, key: 'issued' },
                { label: 'Valid Until', value: fieldWorker.validUntil, key: 'valid' },
              ].map((item) => (
                <div key={item.key} className="col-span-2 md:col-span-1 flex flex-col gap-0.5">
                  <dt className="font-mono text-mono-xs text-primary/60 uppercase tracking-wider">
                    {item.label}
                  </dt>
                  <dd className="font-body text-body-sm text-umber leading-tight">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 flex justify-between items-end gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-mono-xs text-primary/60 uppercase tracking-wider">
                  QR Verification
                </span>
                <div className="w-16 h-16 border border-outline-variant rounded flex items-center justify-center bg-surface-container-low">
                  <span className="material-symbols-outlined text-[24px] text-outline">
                    qr_code
                  </span>
                </div>
                <p className="font-mono text-mono-[10px] text-outline/60 tracking-tight text-center">
                  ID Pass · {fieldWorker.id}
                </p>
              </div>
              <div className="flex flex-col items-end gap-0.5">
                <span className="font-body text-body-xs text-on-surface-variant">
                  Not a government ID
                </span>
              </div>
            </div>
          </div>

          {/* Print controls (hidden when printing) */}
          {!printing && (
            <div className="p-4 border-t border-outline-variant/50 bg-surface-container-low flex justify-end gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container font-label text-label-md text-umber transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                <span>Print ID Pass</span>
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">save</span>
                <span>Save as PDF</span>
              </button>
            </div>
          )}
        </section>

        <p className="mt-3 text-center font-mono text-mono-[10px] text-outline/50 uppercase tracking-widest">
          LoveAll Transparency Ledger · {fieldWorker.organisation}
        </p>
      </div>
    </PageLayout>
  );
}

export default FieldIDPass;
