// NotFoundPage - rendered for routes that do not match any registered route.
// Replaces the previous behavior of silently redirecting every unknown URL to login.
import { Link, useNavigate } from 'react-router-dom';
import { routes } from '../routes';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-on-surface">
      <div className="text-center">
        <h1 className="font-headline text-headline-xl text-umber">404 — Page Not Found</h1>
        <p className="font-body text-body-md text-on-surface-variant mt-2">
          The page you are looking for does not exist.
        </p>
        <div className="mt-gutter-lg flex flex-col sm:flex-row gap-gutter-md justify-center">
          <button
            onClick={() => navigate(routes.auth.login, { replace: true })}
            className="px-gutter-md py-2 rounded-md border border-outline-variant text-umber hover:bg-surface-container-low font-label text-label-md"
          >
            Back to Sign In
          </button>
          <Link
            to={routes.public.dashboard}
            className="px-gutter-md py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
