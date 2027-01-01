import { Skeleton } from '@/components/animations/Skeleton';

export function ProfileSkeleton() {
  return (
    <div className="flex items-start gap-4">
      {/* Avatar */}
      <Skeleton
        data-testid="profile-avatar"
        width="48px"
        height="48px"
        radius="full"
      />

      {/* Name + role/email lines */}
      <div className="flex-1 space-y-2">
        <Skeleton width="40%" height="20px" radius="4px" />
        <Skeleton width="60%" height="16px" radius="4px" className="mt-1" />
        <Skeleton width="60%" height="16px" radius="4px" />
      </div>
    </div>
  );
}
