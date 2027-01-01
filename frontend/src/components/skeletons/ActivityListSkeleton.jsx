import { Skeleton } from '@/components/animations/Skeleton';

export function ActivityListSkeleton({ itemCount = 4 } = {}) {
  return (
    <div className="space-y-3">
      {Array.from({ length: itemCount }).map((_, i) => (
        <div key={`activity-item-${i}`} data-testid="activity-item" className="flex items-center gap-3">
          <Skeleton width="32px" height="32px" radius="full" />
          <div className="flex-1 min-w-0 space-y-1">
            <Skeleton width="60%" height="14px" radius="4px" />
            <div className="flex items-center gap-2">
              <Skeleton width="80px" height="12px" radius="4px" />
              <Skeleton width="8px" height="8px" radius="full" className="ml-2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
