// FadeIn.jsx - Entrance animation wrapper
// Wraps any content and fades it in on mount using the project's existing
// `animate-fade-in` Tailwind keyframe (defined in tailwind.config.js).
// `delay` (ms) staggers entrances; `duration` (ms) overrides the keyframe speed.

export function FadeIn({ children, className = '', delay = 0, duration = 400 }) {
  return (
    <div
      className={`animate-fade-in ${className}`}
      style={{ animationDuration: `${duration}ms`, animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export default FadeIn;
