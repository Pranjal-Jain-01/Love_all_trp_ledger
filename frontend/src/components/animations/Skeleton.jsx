// Skeleton.jsx - Shimmer skeleton loader
// Placeholder shown while content loads. Uses the existing `animate-shimmer`
// keyframe with a gradient background so the shimmer is visible.
// `width`/`height` accept any CSS value; `radius` sets borderRadius.

export function Skeleton({ className = '', width = '100%', height = '16px', radius = '4px' }) {
  return (
    <div
      className={`animate-shimmer rounded-md ${className}`}
      style={{
        width,
        height,
        borderRadius: radius,
        background: 'linear-gradient(90deg, #f3ede4 25%, #e6ddd0 50%, #f3ede4 75%)',
        backgroundSize: '200% 100%',
      }}
    />
  );
}

export default Skeleton;
