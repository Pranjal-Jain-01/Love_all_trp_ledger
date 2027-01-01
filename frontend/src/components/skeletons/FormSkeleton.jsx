import { Skeleton } from '@/components/animations/Skeleton';

export function FormSkeleton() {
  return (
    <div className="space-y-5">
      {/* Label-input pair 1 */}
      <div className="space-y-2">
        <Skeleton width="120px" height="16px" radius="4px" />
        <Skeleton width="100%" height="40px" radius="8px" data-testid="form-input" />
      </div>

      {/* Label-input pair 2 */}
      <div className="space-y-2">
        <Skeleton width="120px" height="16px" radius="4px" />
        <Skeleton width="100%" height="40px" radius="8px" data-testid="form-input" />
      </div>

      {/* Submit button */}
      <div className="space-y-2">
        <Skeleton width="120px" height="16px" radius="4px" />
        <Skeleton width="120px" height="40px" radius="8px" data-testid="form-submit" />
      </div>
    </div>
  );
}
