// Home Page
// Mirrors backend public home route

import { Link } from 'react-router-dom';
import { routes } from '../../routes';

export function HomePage() {
  return (
    <div className="public-page home-page">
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
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat">
              <span className="stat-number">500+</span>
              <span className="stat-label">Organisations</span>
            </div>
            <div className="stat">
              <span className="stat-number">$2B+</span>
              <span className="stat-label">Funds Managed</span>
            </div>
            <div className="stat">
              <span className="stat-number">10K+</span>
              <span className="stat-label">Applications Processed</span>
            </div>
            <div className="stat">
              <span className="stat-number">99.9%</span>
              <span className="stat-label">Uptime</span>
            </div>
          </div>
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
    </div>
  );
}

export default HomePage;