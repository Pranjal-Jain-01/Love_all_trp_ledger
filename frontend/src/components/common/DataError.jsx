import { ScaleIn } from '../animations/ScaleIn';

// DataError - Reusable error display for backend data loading failures
// Used by every page that loads data from the backend.
//
// Props:
//   message  - custom error message (default: 'Error loading data')
//   onRetry  - optional retry callback; when provided, a Retry button is shown
//
export function DataError({ message = 'Error loading data', onRetry }) {
  return (
    <ScaleIn duration={400} delay={50} className="min-h-[200px]">
      <div
        className="bg-error-container border border-error/30 rounded-md p-gutter-lg text-center flex flex-col items-center justify-center gap-gutter-md"
        role="alert"
        aria-live="polite"
      >
        <span className="material-symbols-outlined text-[48px] text-error" aria-hidden="true">
          error_outline
        </span>
        <h3 className="font-title text-title-md text-error-container">Error loading data</h3>
        <p className="font-body text-body-sm text-on-surface-variant">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-gutter-md py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors"
          >
            Retry
          </button>
        )}
      </div>
    </ScaleIn>
  );
}

export default DataError;
