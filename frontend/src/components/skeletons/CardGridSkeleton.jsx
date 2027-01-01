import { Skeleton } from '@/components/animations/Skeleton';

export function CardGridSkeleton({ cardCount = 4 } = {}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: cardCount }).map((_, i) => (
        <div key={`card-${i}`} data-testid="card-grid-card" className="bg-surface-container-low rounded-xl p-4">
          <Skeleton width="100%" height="160px" radius="12px" />
          <Skeleton width="70%" height="20px" radius="4px" className="mt-3" />
          <Skeleton width="100%" height="14px" radius="4px" className="mt-2" />
          <Skeleton width="100%" height="14px" radius="4px" className="mt-1" />
        </div>
      ))}
    </div>
  );
}
