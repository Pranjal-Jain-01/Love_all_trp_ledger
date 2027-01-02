import { useCallback, useEffect, useRef, useState } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import DataError from '../../components/common/DataError';
import { StaggeredList } from '../../components/animations';
import { CardGridSkeleton } from '@/components/skeletons';
import { publicService } from '../../services/public/public.service';

const initialLoadState = { loading: true, error: null, data: null };

function isCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function getErrorMessage() {
  return 'The public totals could not be loaded. Please try again.';
}

function StatCard({ label, value, detail, icon, color }) {
  return (
    <article className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-label text-label-sm text-on-surface-variant">{label}</p>
          <p className="mt-1 font-headline text-headline-md text-umber" aria-live="polite">{value}</p>
          {detail && <p className="mt-1 text-body-sm text-on-surface-variant">{detail}</p>}
        </div>
        <span className={`rounded-xl p-3 ${color}`} aria-hidden="true">{icon}</span>
      </div>
    </article>
  );
}

export function PublicTraceabilityPage() {
  const [statsState, setStatsState] = useState(initialLoadState);
  const [impactState, setImpactState] = useState(initialLoadState);
  const mountedRef = useRef(false);

  const loadStats = useCallback(async () => {
    setStatsState({ loading: true, error: null, data: null });
    try {
      const response = await publicService.getStats();
      if (!response || response.success !== true || !response.data || typeof response.data !== 'object') {
        throw new Error('Malformed public statistics response');
      }
      if (mountedRef.current) setStatsState({ loading: false, error: null, data: response.data });
    } catch {
      if (mountedRef.current) setStatsState({ loading: false, error: getErrorMessage(), data: null });
    }
  }, []);

  const loadVerifiedImpact = useCallback(async () => {
    setImpactState({ loading: true, error: null, data: null });
    try {
      const response = await publicService.getVerifiedMealImpact();
      const valid = response?.simulated === true && response?.verified === true &&
        typeof response.note === 'string' && response.note.length > 0 &&
        isCount(response.count) && isCount(response.totalMealsVerified);
      if (!valid) throw new Error('Malformed verified meal impact response');
      if (mountedRef.current) setImpactState({ loading: false, error: null, data: response });
    } catch {
      if (mountedRef.current) setImpactState({ loading: false, error: getErrorMessage(), data: null });
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void loadStats();
    void loadVerifiedImpact();
    return () => {
      mountedRef.current = false;
    };
  }, [loadStats, loadVerifiedImpact]);

  const statValue = (key) => isCount(statsState.data?.[key]) ? statsState.data[key].toLocaleString() : 'Unavailable';

  const impactCount = impactState.data ? impactState.data.count.toLocaleString() : 'Unavailable';
  const verifiedMeals = impactState.data ? impactState.data.totalMealsVerified.toLocaleString() : 'Unavailable';

  return (
    <PageLayout>
      <main className="mx-auto w-full max-w-6xl space-y-6">
        <header>
          <p className="font-label text-label-sm uppercase tracking-wide text-primary">Public totals</p>
          <h1 className="mt-1 font-headline text-headline-lg text-umber">LoveAll Transparency Ledger</h1>
          <p className="mt-2 max-w-3xl text-body-md text-on-surface-variant">
            Public aggregate counts from the ledger. Meal totals below are simulated prototype data.
          </p>
        </header>

        {statsState.error && <DataError message={statsState.error} onRetry={() => { void loadStats(); }} />}
        <section aria-labelledby="platform-totals-title" className="space-y-3">
          <h2 id="platform-totals-title" className="font-headline text-headline-md text-umber">Platform totals</h2>
          {statsState.loading ? (
            <CardGridSkeleton cardCount={2} />
          ) : (
            <StaggeredList className="grid gap-4 sm:grid-cols-2" stagger={70}>
              <StatCard
                label="Active organisations"
                value={statValue('organisations')}
                detail="Organisations whose backend status is active."
                icon="🏢"
                color="bg-blue-100 text-blue-600"
              />
              <StatCard
                label="Active programmes"
                value={statValue('programmes')}
                detail="Programmes whose backend status is active."
                icon="📋"
                color="bg-purple-100 text-purple-600"
              />
            </StaggeredList>
          )}
          {!statsState.loading && !statsState.error &&
            (!isCount(statsState.data?.organisations) || !isCount(statsState.data?.programmes)) && (
              <p className="text-body-sm text-on-surface-variant" role="status">
                One or more platform counts were missing or invalid and are shown as unavailable.
              </p>
            )}
        </section>

        <section aria-labelledby="verified-meals-title" className="space-y-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="verified-meals-title" className="font-headline text-headline-md text-umber">Verified meal impact</h2>
              <p className="mt-1 max-w-3xl text-body-sm text-on-surface-variant">
                Only supervisor-approved meal records with trusted submitter and organisation attribution contribute to these totals.
              </p>
            </div>
            <span className="rounded-full bg-warning-container px-3 py-1 font-label text-label-sm text-on-warning-container">
              Simulated prototype data
            </span>
          </div>

          {impactState.error && <DataError message={impactState.error} onRetry={() => { void loadVerifiedImpact(); }} />}

          {impactState.loading ? (
            <CardGridSkeleton cardCount={2} />
          ) : (
            <StaggeredList className="grid gap-4 sm:grid-cols-2" stagger={70}>
              <StatCard
                label="Approved meal records"
                value={impactCount}
                detail="Count of attributed records approved by a supervisor."
                icon="task_alt"
                color="bg-success-container text-success"
              />
              <StatCard
                label="Total verified meals"
                value={verifiedMeals}
                detail="Sum of meal counts from those approved records."
                icon="restaurant"
                color="bg-primary-container text-primary"
              />
            </StaggeredList>
          )}

          {!impactState.loading && !impactState.error && impactState.data?.count === 0 && (
            <p className="rounded-md bg-surface-container-low p-4 text-body-sm text-on-surface-variant" role="status">
              No attributed meal records have been approved yet. Pending and rejected records are not included in verified impact.
            </p>
          )}
          {impactState.data?.note && (
            <p className="text-body-sm text-on-surface-variant">{impactState.data.note}</p>
          )}
        </section>

        <p className="text-body-sm text-on-surface-variant">
          Generic activity events are not used as verified meal records. Donation, fund, beneficiary, and verified financial totals are not displayed because this dashboard has no supported aggregate for them.
        </p>
      </main>
    </PageLayout>
  );
}

export default PublicTraceabilityPage;
