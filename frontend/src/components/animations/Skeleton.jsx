// Skeleton.jsx - Shimmer skeleton loader
// Placeholder shown while content loads. Uses the existing `animate-shimmer`
// keyframe with a gradient background so the shimmer is visible.
// `width`/`height` accept any CSS value; `radius` sets borderRadius
// (plain CSS values or Tailwind tokens such as `full`).
// The shimmer freezes under `@media (prefers-reduced-motion: reduce)`.

const RADIUS_TOKENS = {
  sm: '4px',
  md: '12px',
  lg: '16px',
  full: '9999px',
};

function resolveRadius(radius) {
  return RADIUS_TOKENS[radius] ?? radius;
}

let reducedMotionStyleInjected = false;

function injectReducedMotionStyle() {
  if (reducedMotionStyleInjected || typeof document === 'undefined') {
    return;
  }
  reducedMotionStyleInjected = true;
  const style = document.createElement('style');
  style.type = 'text/css';
  style.textContent =
    '@media (prefers-reduced-motion: reduce) { .animate-shimmer { animation: none !important; } }';
  document.head.appendChild(style);
}

export function Skeleton({
  className = '',
  width = '100%',
  height = '16px',
  radius = '4px',
  ...rest
}) {
  injectReducedMotionStyle();
  return (
    <div
      {...rest}
      className={`animate-shimmer rounded-md ${className}`}
      style={{
        width,
        height,
        borderRadius: resolveRadius(radius),
        background: 'linear-gradient(90deg, #f3ede4 25%, #e6ddd0 50%, #f3ede4 75%)',
        backgroundSize: '200% 100%',
      }}
    />
  );
}

export default Skeleton;
