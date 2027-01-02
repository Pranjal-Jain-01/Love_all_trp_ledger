import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { poolExpensePublicService } from "../../services/public/pool-expense.service.js";
import DataError from "../../components/common/DataError";
import { SlideUp, StaggeredList, Skeleton } from "../../components/animations";

function formatAmount(value, currency) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(value));
  } catch {
    return `${currency} ${value}`;
  }
}

function formatDate(value) {
  if (!value) return "Date not provided";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}

function StatusBadge({ children, tone = "neutral" }) {
  const tones = {
    neutral: "bg-surface-container text-on-surface-variant",
    warning: "bg-warning-container text-on-warning-container",
    success: "bg-success-container text-on-success-container",
  };

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 font-label text-label-sm ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function PublicTraceabilityDashboard() {
  const [traceability, setTraceability] = useState(null);
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const cancelledRef = useRef(false);

  const loadDashboard = useCallback(async () => {
    cancelledRef.current = false;
    setLoading(true);
    setError("");
    try {
      const [expenseResponse, activityResponse] = await Promise.all([
        poolExpensePublicService.getTraceability({ limit: 50 }),
        poolExpensePublicService.getActivities({ limit: 6 }),
      ]);
      if (cancelledRef.current) return;

      setTraceability(expenseResponse);
      setActivities(activityResponse.data || []);
    } catch (requestError) {
      if (!cancelledRef.current) {
        setError(requestError.message || "Could not load the public traceability data.");
      }
    } finally {
      if (!cancelledRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    return () => {
      cancelledRef.current = true;
    };
  }, [loadDashboard]);

  const currencies = traceability?.summary?.byCurrency || [];
  const categories = traceability?.summary?.byCategory || [];
  const expenses = traceability?.data || [];

  return (
    <SlideUp duration={600} delay={80}>
      <main className="min-h-screen bg-surface text-on-surface">
      <header className="border-b border-outline-variant bg-umber text-on-umber">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
          <Link to="/public-ledger" className="font-title text-title-lg">LoveAll Ledger</Link>
          <Link to="/" className="font-label text-label-md underline underline-offset-4">Partner Portal</Link>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 md:px-8">
        <section className="flex flex-col gap-3">
          <p className="font-label text-label-sm uppercase tracking-wide text-primary-hover">
            Public expense traceability
          </p>
          <h1 className="font-headline text-display-sm text-umber">
            Follow reported spending by shared fund pool
          </h1>
          <p className="max-w-3xl text-body-lg text-on-surface-variant">
            Contributions can be pooled. This view links reported expenses to a fund pool,
            and where available, a programme and an evidence document reference. It does
            not claim that a specific donor’s rupees paid for a specific purchase.
          </p>
        </section>

        <aside className="rounded-md border border-warning-container bg-warning-container/40 p-4 text-on-surface">
          <h2 className="font-title text-title-md">Reported is not independently verified</h2>
          <p className="mt-1 text-body-sm">
            An attached document is only an evidence reference. The prototype has no
            independent-verifier workflow yet, so expense records are not presented as audited.
          </p>
        </aside>

        {error && (
          <DataError message={error} onRetry={loadDashboard} />
        )}

        {loading ? (
          <div className="py-10 text-center">
            <Skeleton className="w-48 h-6 mx-auto" />
          </div>
        ) : (
          <>
            <section aria-labelledby="summary-title" className="flex flex-col gap-4">
              <h2 id="summary-title" className="font-headline text-headline-md text-umber">
                Expense summary by currency
              </h2>
              {currencies.length === 0 ? (
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-6 text-on-surface-variant">
                  No non-simulated expense reports are publicly available yet.
                </div>
              ) : (
                <StaggeredList className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" stagger={70}>
                  {currencies.map((item) => (
                    <article key={item.currency} className="rounded-md border border-outline-variant bg-surface-container-lowest p-5">
                      <p className="font-label text-label-md text-on-surface-variant">
                        Reported expenses · {item.currency}
                      </p>
                      <p className="mt-2 font-headline text-headline-lg text-umber">
                        {formatAmount(item.reportedExpenseAmount, item.currency)}
                      </p>
                      <p className="mt-2 text-body-sm text-on-surface-variant">
                        {item.expenseCount} expense reports · {item.expensesWithEvidence} with evidence · {item.expensesWithoutEvidence} pending evidence
                      </p>
                      <p className="mt-2 text-body-sm font-medium text-warning">
                        Independently verified: {formatAmount(item.independentlyVerifiedExpenseAmount, item.currency)}
                      </p>
                    </article>
                  ))}
                </StaggeredList>
              )}
            </section>

            <section aria-labelledby="category-title" className="flex flex-col gap-4">
              <h2 id="category-title" className="font-headline text-headline-md text-umber">
                Reported expenditure categories
              </h2>
              {categories.length === 0 ? (
                <p className="text-on-surface-variant">Category totals will appear when public expense reports are recorded.</p>
              ) : (
                <div className="overflow-x-auto rounded-md border border-outline-variant bg-surface-container-lowest">
                  <table className="w-full text-left">
                    <thead className="bg-surface-container-low">
                      <tr>
                        <th className="px-4 py-3 font-label text-label-sm">Category</th>
                        <th className="px-4 py-3 font-label text-label-sm">Currency</th>
                        <th className="px-4 py-3 text-right font-label text-label-sm">Reported amount</th>
                        <th className="px-4 py-3 text-right font-label text-label-sm">Reports</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {categories.map((item, i) => (
                        <tr key={`${item.currency}-${item.category}`} className="animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                          <td className="px-4 py-3">{item.category}</td>
                          <td className="px-4 py-3">{item.currency}</td>
                          <td className="px-4 py-3 text-right tabular-nums">
                            {formatAmount(item.reportedExpenseAmount, item.currency)}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums">{item.expenseCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section aria-labelledby="expenses-title" className="flex flex-col gap-4">
              <div>
                <h2 id="expenses-title" className="font-headline text-headline-md text-umber">
                  Expense-to-programme records
                </h2>
                <p className="mt-1 text-body-sm text-on-surface-variant">
                  Simulated entries and private descriptions/evidence links are omitted from this public view.
                </p>
              </div>
              {expenses.length === 0 ? (
                <p className="rounded-md border border-outline-variant bg-surface-container-lowest p-6 text-on-surface-variant">
                  No public expense records are available yet.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-md border border-outline-variant bg-surface-container-lowest">
                  <table className="w-full min-w-[850px] text-left">
                    <thead className="bg-surface-container-low">
                      <tr>
                        <th className="px-4 py-3 font-label text-label-sm">Date / pool</th>
                        <th className="px-4 py-3 font-label text-label-sm">Programme</th>
                        <th className="px-4 py-3 font-label text-label-sm">Category</th>
                        <th className="px-4 py-3 text-right font-label text-label-sm">Amount</th>
                        <th className="px-4 py-3 font-label text-label-sm">Evidence</th>
                        <th className="px-4 py-3 font-label text-label-sm">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {expenses.map((expense, i) => (
                        <tr key={expense.id} className="animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                          <td className="px-4 py-4">
                            <div>{formatDate(expense.spentAt)}</div>
                            <div className="text-body-sm text-on-surface-variant">{expense.fundPoolName}</div>
                          </td>
                          <td className="px-4 py-4">{expense.programmeName || "Not linked"}</td>
                          <td className="px-4 py-4">{expense.category}</td>
                          <td className="px-4 py-4 text-right tabular-nums">
                            {formatAmount(expense.amount, expense.currency)}
                          </td>
                          <td className="px-4 py-4">
                            <StatusBadge tone={expense.evidenceCount > 0 ? "neutral" : "warning"}>
                              {expense.evidenceCount > 0
                                ? `${expense.evidenceCount} document${expense.evidenceCount === 1 ? "" : "s"} linked`
                                : "No evidence linked"}
                            </StatusBadge>
                          </td>
                          <td className="px-4 py-4">
                            <StatusBadge tone="warning">Reported · not independently verified</StatusBadge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section aria-labelledby="activity-title" className="flex flex-col gap-4">
              <div>
                <h2 id="activity-title" className="font-headline text-headline-md text-umber">
                  Public programme activity
                </h2>
                <p className="mt-1 text-body-sm text-on-surface-variant">
                  These activity records are shown separately; they are not automatically attributed to an expense.
                </p>
              </div>
              {activities.length === 0 ? (
                <p className="text-on-surface-variant">No public activities are available yet.</p>
              ) : (
                <StaggeredList className="grid grid-cols-1 gap-4 md:grid-cols-2" stagger={70}>
                  {activities.map((activity) => (
                    <article key={activity.id} className="rounded-md border border-outline-variant bg-surface-container-lowest p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-title text-title-md text-umber">
                          {activity.programme?.name || activity.jobCode || "Programme activity"}
                        </h3>
                        <StatusBadge>{activity.impactState || "Reported"}</StatusBadge>
                      </div>
                      <p className="mt-2 text-body-sm text-on-surface-variant">
                        {activity.description || "No public description provided."}
                      </p>
                      <p className="mt-2 text-label-sm text-on-surface-variant">
                        {formatDate(activity.occurredAt)}
                        {activity.locationGeneralised ? ` · ${activity.locationGeneralised}` : ""}
                      </p>
                    </article>
                  ))}
                </StaggeredList>
              )}
            </section>
          </>
        )}
      </div>
    </main>
    </SlideUp>
  );
}

export default PublicTraceabilityDashboard;
