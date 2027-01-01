import { Skeleton } from '@/components/animations/Skeleton';

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Stat row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={`stat-${i}`}
            data-testid="dashboard-stat"
            className="bg-surface-container-low rounded-xl p-4"
          >
            <Skeleton width="100%" height="24px" radius="6px" />
            <Skeleton width="70%" height="32px" radius="full" className="mt-2" />
          </div>
        ))}
      </div>

      {/* Chart placeholder */}
      <div data-testid="dashboard-chart" className="bg-surface-container-low rounded-xl p-4 h-64">
        <Skeleton width="100%" height="100%" radius="12px" />
      </div>

      {/* Activity list */}
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={`activity-${i}`}
            data-testid="dashboard-activity-item"
            className="flex items-center gap-4 bg-surface-container-low rounded-xl p-3"
          >
            <Skeleton width="40px" height="40px" radius="full" />
            <div className="flex-1 space-y-2">
              <Skeleton width="60%" height="16px" radius="4px" />
              <Skeleton width="40%" height="14px" radius="4px" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
