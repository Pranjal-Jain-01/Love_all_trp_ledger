// About Page
// Mirrors backend public about route

import { Link } from 'react-router-dom';
import { routes } from '../../routes';
import { SlideUp, StaggeredList } from '../../components/animations';

export function AboutPage() {
  return (
    <div className="public-page about-page">
      <SlideUp duration={600} delay={100}>
        <header className="page-header">
          <div className="container">
            <h1>About Us</h1>
            <p>Learn more about Love All TRP Ledger</p>
          </div>
        </header>

        <main className="container">
          <section className="about-section">
            <h2>Our Mission</h2>
            <p>
              Love All TRP Ledger was built to bring transparency, accountability, and efficiency
              to grant management. We believe that every organisation deserves powerful tools to
              manage their funding programmes effectively.
            </p>
          </section>

          <section className="about-section">
            <h2>Our Values</h2>
            <div className="values-grid">
              <StaggeredList stagger={80}>
                <div className="value-card">
                  <h3>Transparency</h3>
                  <p>Open and clear processes that build trust between funders and recipients.</p>
                </div>
                <div className="value-card">
                  <h3>Accountability</h3>
                  <p>Full audit trails and compliance tracking for every transaction.</p>
                </div>
                <div className="value-card">
                  <h3>Efficiency</h3>
                  <p>Streamlined workflows that reduce administrative burden.</p>
                </div>
                <div className="value-card">
                  <h3>Security</h3>
                  <p>Enterprise-grade security to protect sensitive financial data.</p>
                </div>
              </StaggeredList>
            </div>
          </section>

        <section className="about-section">
          <h2>Our Story</h2>
          <p>
            Founded in 2024, Love All TRP Ledger emerged from the need for better grant management tools.
            Our team has decades of experience in non-profit management, financial compliance, and
            software development. We've seen firsthand the challenges organisations face with manual
            processes, spreadsheets, and disconnected systems.
          </p>
          <p>
            Today, we serve hundreds of organisations worldwide, helping them manage billions in
            funding with confidence and compliance.
          </p>
        </section>

        <section className="about-section">
          <h2>Our Team</h2>
          <div className="team-grid">
            <StaggeredList stagger={80}>
              <div className="team-member">
                <div className="member-avatar">PJ</div>
                <h4>Pranjal Jain</h4>
                <p>Founder & CEO</p>
              </div>
              <div className="team-member">
                <div className="member-avatar">AG</div>
                <h4>Anushka Gupta</h4>
                <p>Co-Founder & CTO</p>
              </div>
              <div className="team-member">
                <div className="member-avatar">SM</div>
                <h4>Sarah Mitchell</h4>
                <p>Head of Compliance</p>
              </div>
              <div className="team-member">
                <div className="member-avatar">DR</div>
                <h4>David Rodriguez</h4>
                <p>Head of Product</p>
              </div>
            </StaggeredList>
          </div>
        </section>

        <div className="cta-section">
          <Link to={routes.auth.register} className="btn btn-primary btn-lg">
            Join Our Community
          </Link>
        </div>
      </main>
      </SlideUp>
    </div>
  );
}

export default AboutPage;