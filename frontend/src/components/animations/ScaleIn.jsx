// ScaleIn.jsx - Scale-up entrance animation wrapper
// Uses the existing `animate-scale-in` keyframe (scale 0.95 -> 1, fade in).
// Good for cards, modals, and buttons entering the page.

export function ScaleIn({ children, className = '', delay = 0, duration = 300 }) {
  return (
    <div
      className={`animate-scale-in ${className}`}
      style={{ animationDuration: `${duration}ms`, animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export default ScaleIn;
