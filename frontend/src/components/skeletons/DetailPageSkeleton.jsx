import { Skeleton } from '@/components/animations/Skeleton';

export function DetailPageSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <Skeleton
        data-testid="detail-header"
        width="60%"
        height="32px"
        radius="6px"
      />

      {/* Meta row */}
      <div className="space-y-4">
        <Skeleton width="40%" height="16px" radius="4px" />
        <Skeleton width="40%" height="16px" radius="4px" />
      </div>

      {/* Section */}
      <div className="space-y-4">
        <Skeleton width="100%" height="20px" radius="4px" />
        <Skeleton width="100%" height="14px" radius="4px" />
        <Skeleton width="100%" height="14px" radius="4px" />
      </div>
    </div>
  );
}
