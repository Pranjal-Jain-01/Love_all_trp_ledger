// SlideUp.jsx - Slide-up entrance animation wrapper
// Uses the existing `animate-slide-up` keyframe (translateY 20px -> 0, fade in).
// `delay` (ms) staggers entrances; `duration` (ms) overrides the keyframe speed.

export function SlideUp({ children, className = '', delay = 0, duration = 500 }) {
  return (
    <div
      className={`animate-slide-up ${className}`}
      style={{ animationDuration: `${duration}ms`, animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export default SlideUp;
