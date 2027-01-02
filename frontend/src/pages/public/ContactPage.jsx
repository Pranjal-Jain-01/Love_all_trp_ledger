// Contact Page
// Mirrors backend public contact route

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, email } from '../../utils/validation';
import { publicService } from '../../services';
import { SlideUp, ScaleIn } from '../../components/animations';

export function ContactPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organisation: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [newsletter, setNewsletter] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const validation = validateForm(formData, {
      name: [required],
      email: [required, email],
      subject: [required],
      message: [required],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    if (submitting) return; // duplicate-submission guard

    setSubmitting(true);
    setLoading(true);
    try {
      await publicService.submitContact(formData);
      setMessage('Thank you for your message! We\'ll get back to you soon.');
      setFormData({ name: '', email: '', organisation: '', subject: '', message: '' });
      setErrors({});
    } catch (err) {
      setMessage(err.message || 'Failed to send message. Please try again.');
      // Preserve form input after failure — do not reset.
    } finally {
      setSubmitting(false);
      setLoading(false);
    }
  };

  const handleNewsletterChange = (e) => {
    setNewsletter(e.target.value);
    if (newsletterError) setNewsletterError('');
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setNewsletterMessage('');
    if (!newsletter || newsletter.trim() === '') {
      setNewsletterError('Email is required');
      return;
    }
    const emailCheck = email(newsletter);
    if (!emailCheck.isValid) {
      setNewsletterError(emailCheck.message);
      return;
    }
    setNewsletterError('');
    if (newsletterLoading) return; // duplicate-submission guard

    setNewsletterLoading(true);
    try {
      await publicService.subscribeNewsletter(newsletter.trim());
      setNewsletterMessage('You\'re subscribed! Thanks for staying updated.');
      setNewsletter('');
    } catch (err) {
      setNewsletterMessage(err.message || 'Subscription failed. Please try again.');
    } finally {
      setNewsletterLoading(false);
    }
  };

  const socialLinks = [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/company/loveall-transparency-ledger' },
    { label: 'Twitter', url: 'https://x.com/lovealltrpledger' },
    { label: 'GitHub', url: 'https://github.com/Pranjal-Jain-01/Love_all_trp_ledger' },
  ];

  return (
    <div className="public-page contact-page">
      <SlideUp duration={600} delay={100}>
        <header className="page-header">
          <div className="container">
            <h1>Contact Us</h1>
            <p>We'd love to hear from you</p>
          </div>
        </header>

        <main className="container">
          <div className="contact-grid">
            <div className="contact-form-card">
              <h2>Send a Message</h2>
              {message && <div className={`alert ${message.includes('Thank you') ? 'alert-success' : 'alert-error'}`}>{message}</div>}

              <form onSubmit={handleSubmit} className="form">
                <ScaleIn duration={400} delay={100} className="space-y-gutter-lg">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="name">Name *</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className={errors.name ? 'error' : ''}
                        placeholder="Your name"
                        disabled={loading}
                      />
                      {errors.name && <span className="error-message">{errors.name}</span>}
                    </div>
                    <div className="form-group">
                      <label htmlFor="email">Email *</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={errors.email ? 'error' : ''}
                        placeholder="your@email.com"
                        disabled={loading}
                      />
                      {errors.email && <span className="error-message">{errors.email}</span>}
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="organisation">Organisation</label>
                    <input
                      type="text"
                      id="organisation"
                      name="organisation"
                      value={formData.organisation}
                      onChange={handleChange}
                      placeholder="Your organisation (optional)"
                      disabled={loading}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="subject">Subject *</label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className={errors.subject ? 'error' : ''}
                      disabled={loading}
                    >
                      <option value="">Select a topic</option>
                      <option value="general">General Inquiry</option>
                      <option value="sales">Sales & Partnerships</option>
                      <option value="support">Technical Support</option>
                      <option value="compliance">Compliance & Security</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.subject && <span className="error-message">{errors.subject}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="message">Message *</label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows={6}
                      className={errors.message ? 'error' : ''}
                      placeholder="Your message..."
                      disabled={loading}
                    />
                    {errors.message && <span className="error-message">{errors.message}</span>}
                  </div>

                  <button type="submit" className="btn btn-primary" disabled={loading || submitting}>
                    {submitting ? 'Sending...' : loading ? 'Sending...' : 'Send Message'}
                  </button>
                </ScaleIn>
              </form>
            </div>

            <div className="contact-info">
              <h2>Other Ways to Reach Us</h2>

              <div className="info-item">
                <div className="info-icon">📧</div>
                <div>
                  <h3>Email</h3>
                  <p>support@lovealltrpledger.com</p>
                  <p>sales@lovealltrpledger.com</p>
                  <p>compliance@lovealltrpledger.com</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon">📞</div>
                <div>
                  <h3>Phone</h3>
                  <p>+1 (555) 123-4567</p>
                  <p>Mon-Fri, 9am-6pm EST</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon">📍</div>
                <div>
                  <h3>Address</h3>
                  <p>123 Grant Street</p>
                  <p>San Francisco, CA 94102</p>
                  <p>USA</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon">🌐</div>
                <div>
                  <h3>Social</h3>
                  <p className="text-sm text-on-surface-variant/70">Social profile links are not yet configured.</p>
                  {socialLinks.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      disabled
                      aria-disabled="true"
                      title={`Social profile link (${link.label}) is not yet configured`}
                      className="flex items-center gap-2 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant/60 font-label text-label-sm cursor-not-allowed hover:bg-surface-container-lowest transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{link.label === 'LinkedIn' ? 'link' : link.label === 'Twitter' ? 'forward' : 'code'}</span>
                      <span>{link.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="newsletter-signup">
                <h3>Stay Updated</h3>
                <p>Subscribe to our newsletter for product updates and grant management tips.</p>
                <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
                  <div className="flex flex-col sm:flex-row gap-gutter-sm">
                    <input
                      type="email"
                      value={newsletter}
                      onChange={handleNewsletterChange}
                      placeholder="your@email.com"
                      disabled={newsletterLoading}
                      className="flex-1 px-gutter-md py-2 rounded-md border border-outline-variant bg-surface text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                    <button
                      type="submit"
                      className="px-gutter-lg py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                      disabled={newsletterLoading}
                    >
                      {newsletterLoading ? 'Subscribing...' : 'Subscribe'}
                    </button>
                  </div>
                  {newsletterError && <p className="error-message text-body-sm mt-1">{newsletterError}</p>}
                  {newsletterMessage && <p className={`alert ${newsletterMessage.includes('subscribed') ? 'alert-success' : 'alert-error'} text-body-sm mt-1`}>{newsletterMessage}</p>}
                </form>
              </div>
            </div>
          </div>
        </main>
      </SlideUp>
    </div>
  );
}

export default ContactPage;
