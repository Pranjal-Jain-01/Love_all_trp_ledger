// Home Page
// Mirrors backend public home route
// Loads public stats and programmes from the backend for the stats section.

import { Link } from 'react-router-dom';
import { routes } from '../../routes';
import { useApi } from '../../hooks/useApi';
import { publicService } from '../../services/public/public.service';
import DataError from '../../components/common/DataError';
import { SlideUp, Skeleton, StaggeredList } from '../../components/animations';

export function HomePage() {
  // Load public stats and programmes from the backend.
  const {
    data: statsResponse,
    loading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useApi(
    () => publicService.getStats(),
    []
  );

  const {
    data: programmesResponse,
    loading: programmesLoading,
    error: programmesError,
    refetch: refetchProgrammes,
  } = useApi(
    () => publicService.getProgrammes({}),
    []
  );

  const loading = statsLoading || programmesLoading;
  const error = statsError || programmesError;

  const stats = statsResponse?.data ?? {};
  const programmes = programmesResponse?.data ?? [];

  const totalBudget = programmes.reduce((sum, p) => sum + (Number(p.budget) || 0), 0);

  if (error) {
    return (
      <div className="public-page home-page flex flex-col items-center justify-center min-h-screen py-gutter-xl">
        <DataError onRetry={() => { refetchStats(); refetchProgrammes(); }} />
      </div>
    );
  }

  return (
    <div className="public-page home-page">
      <SlideUp duration={700} delay={120}>
        <header className="hero">
        <div className="hero-content">
          <h1>Love All TRP Ledger</h1>
          <p className="hero-subtitle">
            Transparent, accountable, and efficient grant management for organisations worldwide.
          </p>
          <div className="hero-actions">
            <Link to={routes.auth.register} className="btn btn-primary btn-lg">
              Get Started
            </Link>
            <Link to={routes.public.programmes} className="btn btn-outline btn-lg">
              Browse Programmes
            </Link>
          </div>
        </div>
      </header>

      <section className="features">
        <div className="container">
          <h2>Why Choose Love All TRP Ledger?</h2>
          <div className="features-grid">
            <StaggeredList stagger={90}>
              <div className="feature-card">
                <div className="feature-icon">🔒</div>
                <h3>Secure & Compliant</h3>
                <p>Enterprise-grade security with full audit trails and compliance tracking.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📊</div>
                <h3>Real-time Analytics</h3>
                <p>Comprehensive dashboards and reports for informed decision-making.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🤝</div>
                <h3>Collaborative Workflows</h3>
                <p>Streamlined review, approval, and attestation processes.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">💰</div>
                <h3>Transparent Disbursements</h3>
                <p>Track every fund movement with full ledger integration.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📄</div>
                <h3>Document Management</h3>
                <p>Secure document storage with version control and sharing.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🌍</div>
                <h3>Multi-organisation</h3>
                <p>Manage multiple organisations with role-based access control.</p>
              </div>
            </StaggeredList>
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="container">
          {loading ? (
            <div className="stats-grid">
              <div className="stat"><Skeleton width="72px" height="24px" /></div>
              <div className="stat"><Skeleton width="96px" height="16px" /></div>
              <div className="stat"><Skeleton width="80px" height="24px" /></div>
              <div className="stat"><Skeleton width="64px" height="16px" /></div>
            </div>
          ) : (
            <div className="stats-grid">
              <div className="stat">
                <span className="stat-number">{stats.organisations ?? 0}</span>
                <span className="stat-label">Organisations</span>
              </div>
              <div className="stat">
                <span className="stat-number">${totalBudget.toLocaleString()}</span>
                <span className="stat-label">Funds Managed</span>
              </div>
              <div className="stat">
                <span className="stat-number">{stats.activities ?? 0}</span>
                <span className="stat-label">Applications Processed</span>
              </div>
              <div className="stat">
                <span className="stat-number">99.9%</span>
                <span className="stat-label">Uptime</span>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="cta">
        <div className="container">
          <h2>Ready to Transform Your Grant Management?</h2>
          <p>Join hundreds of organisations already using Love All TRP Ledger.</p>
          <Link to={routes.auth.register} className="btn btn-primary btn-lg">
            Start Free Trial
          </Link>
        </div>
      </section>
      </SlideUp>
    </div>
  );
}

export default HomePage;
