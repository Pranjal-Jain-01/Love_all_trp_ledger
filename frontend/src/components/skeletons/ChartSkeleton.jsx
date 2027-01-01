import { Skeleton } from '@/components/animations/Skeleton';

export function ChartSkeleton() {
  return (
    <div className="space-y-3">
      {/* Chart placeholder */}
      <Skeleton
        data-testid="chart-placeholder"
        width="100%"
        height="280px"
        radius="12px"
      />
      {/* Optional label lines */}
      <div className="space-y-2">
        <Skeleton width="60%" height="14px" radius="4px" />
        <Skeleton width="40%" height="14px" radius="4px" />
      </div>
    </div>
  );
}
