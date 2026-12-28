import { useState, useRef, useEffect } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { useAuth } from '../../context/AuthContext';
import { ScaleIn } from '../../components/animations';

// Finance navigation items
const financeNavigationItems = [
  { path: '/finance-dashboard', label: 'Dashboard', icon: 'dashboard' },
  { path: '/finance-contributions', label: 'Contributions', icon: 'savings' },
  { path: '/finance-contributions', label: 'Fund Pools', icon: 'account_balance_wallet' },
  { path: '/finance-expense-new', label: 'Expenses', icon: 'receipt_long' },
  { path: '/finance-transfers', label: 'Disbursements', icon: 'swap_horiz' },
  { path: '/admin-org-profile', label: 'Partners', icon: 'handshake' },
  { path: '/public-ledger', label: 'Ledger', icon: 'menu_book' },
  { path: '/admin-analytics', label: 'Reports', icon: 'analytics' },
];

// Breadcrumbs
const breadcrumbs = [
  { label: 'Finance', href: '/finance-dashboard' },
  { label: 'Expenses', href: '/finance-transfers' },
  { label: 'New Expense' },
];

// Fund pool options
const fundPools = [
  { value: 'Education', label: 'Education · ₹3,60,000 avail.' },
  { value: 'Food', label: 'Food · ₹3,60,000 avail.' },
  { value: 'Healthcare', label: 'Healthcare · ₹4,00,000 avail.' },
  { value: 'Bio-Diversity', label: 'Bio-Diversity · ₹4,15,000 avail.' },
  { value: 'Operations', label: 'Operations · ₹90,000 avail.' },
];

// Purpose categories
const purposeCategories = [
  { value: 'EDUCATION', label: 'EDUCATION' },
  { value: 'FOOD', label: 'FOOD' },
  { value: 'HEALTHCARE', label: 'HEALTHCARE' },
  { value: 'BIO_DIVERSITY', label: 'BIO_DIVERSITY' },
  { value: 'OPERATIONS', label: 'OPERATIONS' },
];

// Document picker options
const availableDocuments = [
  {
    name: 'stem-kits-invoice-412.pdf',
    meta: 'Tax Invoice (PDF) · Uploaded 13 Dec 2026',
    icon: 'picture_as_pdf',
    iconColor: 'text-primary',
  },
  {
    name: 'grain-delivery-challan.pdf',
    meta: 'Delivery Challan (PDF) · Uploaded 11 Dec 2026',
    icon: 'receipt',
    iconColor: 'text-umber',
  },
];

export function FinanceExpenseNewPage() {
  const { user } = useAuth();
  const [selectedDoc, setSelectedDoc] = useState(availableDocuments[0]);
  const [hasDoc, setHasDoc] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    pool: 'Education',
    category: 'EDUCATION',
    amount: '75000',
    date: '2026-12-18',
    description: 'Procurement of 12 solar-powered STEM micro-lab kits for Rural STEM Bridge Labs (PRG-EDU-02).',
  });
  const [errors, setErrors] = useState({});

  const userName = user?.name || 'Arjun Deshmukh';
  const userInitials = user?.avatar || 'AD';
  const userRole = user?.roleLabel || 'Finance Officer';

  const validateForm = () => {
    const newErrors = {};
    const amount = Number(formData.amount || 0);

    if (amount <= 0) {
      newErrors.amount = 'Amount must be greater than zero.';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required.';
    }
    const needsDoc = amount > 50000;
    if (needsDoc && !hasDoc) {
      newErrors.document = 'Supporting document required for expenses above ₹50,000.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      setShowSuccess(true);
      // In real app, submit to API
      setTimeout(() => {
        window.location.href = '/finance-transfers';
      }, 2000);
    }
  };

  const handleSelectDocument = (doc) => {
    setSelectedDoc(doc);
    setHasDoc(true);
    validateForm();
  };

  const handleRemoveDocument = () => {
    setHasDoc(false);
    validateForm();
  };

  const handleReplaceDocument = () => {
    // In real app, open document picker modal
    // For demo, we'll just cycle through available docs
    const currentIndex = availableDocuments.findIndex(d => d.name === selectedDoc.name);
    const nextIndex = (currentIndex + 1) % availableDocuments.length;
    handleSelectDocument(availableDocuments[nextIndex]);
  };

  // Validate on amount and description change
  useEffect(() => {
    validateForm();
  }, [formData.amount, formData.description, hasDoc]);

  return (
    <PageLayout
      navigationItems={financeNavigationItems}
      activeRoute="/finance-expense-new"
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Finance Workspace"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={breadcrumbs}
      user={{ name: userName, role: userRole, initials: userInitials }}
      showSearch={false}
    >
      <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-6xl w-full mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-umber">Record New Expense</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Record programme expenditure and link supporting documents for transparent financial tracking.
          </p>
        </div>

        {/* Success Notification */}
        <ScaleIn duration={400} delay={50}>
          <div id="expense-success" hidden={!showSuccess} className="bg-success-container border border-success/30 text-on-success-container rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">check_circle</span>
            <span className="font-label text-label-md">Expense recorded and linked to supporting evidence. Returning to Expenses list...</span>
          </div>
          <a href="/finance-transfers" className="font-label text-label-md underline shrink-0">View Expenses List →</a>
        </div>
        </ScaleIn>

        {/* Two-Column Desktop Form */}
        <ScaleIn duration={400} delay={50}>
          <form id="expense-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start" novalidate>
          {/* Section 1: Expense Details (7 cols) */}
          <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="border-b border-outline-variant pb-gutter-sm">
              <h2 className="font-title text-title-lg text-umber">1. Expense Details</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Allocate expenditure against a ring-fenced fund pool and ASIP purpose category.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-umber">Fund Pool <span className="text-error">*</span></span>
                <select
                  id="exp-pool"
                  value={formData.pool}
                  onChange={(e) => handleChange('pool', e.target.value)}
                  required
                  className="w-full pl-3 pr-8 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                >
                  {fundPools.map((pool) => (
                    <option key={pool.value} value={pool.value}>{pool.label}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-umber">Purpose Category <span className="text-error">*</span></span>
                <select
                  id="exp-category"
                  value={formData.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  required
                  className="w-full px-3 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                >
                  {purposeCategories.map((cat) => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-umber">Amount (INR) <span className="text-error">*</span></span>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 font-mono text-mono-sm text-on-surface-variant">₹</span>
                  <input
                    id="exp-amount"
                    type="number"
                    min="1"
                    step="100"
                    value={formData.amount}
                    onChange={(e) => handleChange('amount', e.target.value)}
                    required
                    className="w-full pl-8 pr-3 py-2.5 rounded-md bg-surface border border-outline-variant font-mono text-mono-sm text-umber tabular-nums focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </div>
                {errors.amount && <span id="amount-error" className="font-body text-body-sm text-error">{errors.amount}</span>}
                <span id="evidence-rule-hint" className="font-body text-body-sm text-warning">Supporting document required for expenses above ₹50,000.</span>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-umber">Expense Date <span className="text-error">*</span></span>
                <input
                  id="exp-date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleChange('date', e.target.value)}
                  required
                  className="w-full px-3 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                />
              </label>

              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-lg text-umber">Description <span className="text-error">*</span></span>
                <textarea
                  id="exp-desc"
                  rows="4"
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  required
                  placeholder="Describe goods, services, and programme beneficiary scope..."
                  className="w-full px-3 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                />
                {errors.description && <span id="desc-error" className="font-body text-body-sm text-error">{errors.description}</span>}
              </label>
            </div>
          </section>

          {/* Section 2: Supporting Evidence (5 cols) */}
          <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="border-b border-outline-variant pb-gutter-sm">
              <h2 className="font-title text-title-lg text-umber">2. Supporting Evidence</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Link an uploaded invoice, voucher, or receipt to this expense.</p>
            </div>

            {/* Selected Document Card */}
            <div id="selected-doc-card" hidden={!hasDoc} className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-start gap-gutter-sm">
                <div className="w-12 h-12 rounded bg-surface-container-lowest border border-outline-variant flex items-center justify-center shrink-0">
                  <span className={`material-symbols-outlined text-[24px] ${selectedDoc.iconColor}`} aria-hidden="true">{selectedDoc.icon}</span>
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <span id="sel-doc-name" className="font-title text-title-md text-umber truncate">{selectedDoc.name}</span>
                  <span id="sel-doc-meta" className="font-body text-body-sm text-on-surface-variant">{selectedDoc.meta}</span>
                </div>
              </div>
              <div className="flex items-center gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
                <button id="open-picker-btn" type="button" onClick={handleReplaceDocument} className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest font-label text-label-sm text-umber hover:bg-surface-container cursor-pointer">Replace Document</button>
                <button id="remove-doc-btn" type="button" onClick={handleRemoveDocument} className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest font-label text-label-sm text-error hover:bg-error-container/40 cursor-pointer">Remove</button>
              </div>
            </div>

            {/* Missing Evidence Warning (when removed & amount > 50k) */}
            <ScaleIn duration={400} delay={50}>
              <div id="doc-missing-alert" hidden={!errors.document} className="bg-error-container border border-error/30 text-on-error-container rounded-md p-gutter-md flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-1.5 font-label text-label-md">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">error</span>
                <span>Supporting document required</span>
              </div>
              <p className="font-body text-body-sm">Expenses above ₹50,000 require a linked invoice or voucher before saving.</p>
              <button id="reopen-picker-btn" type="button" className="self-start mt-1 px-3 py-1.5 rounded bg-surface-container-lowest border border-outline-variant font-label text-label-sm text-umber cursor-pointer" onClick={() => setHasDoc(true)}>Select or Upload Document</button>
            </div>
            </ScaleIn>

            {/* Inline Document Picker Preview */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-umber">Quick Document Picker</span>
                <span className="font-label text-label-sm text-on-surface-variant">{availableDocuments.length} Recent Files</span>
              </div>
              <input id="doc-search" type="search" placeholder="Search uploaded documents..." className="w-full px-3 py-2 rounded-md bg-surface border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" />
              <ul className="flex flex-col gap-2">
                {availableDocuments.map((doc) => (
                  <li key={doc.name} className="p-2.5 rounded border border-outline-variant bg-surface flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`material-symbols-outlined text-[20px] ${doc.iconColor} shrink-0`} aria-hidden="true">{doc.icon}</span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-label-md text-umber truncate">{doc.name}</span>
                        <span className="font-body text-body-sm text-on-surface-variant">{doc.meta}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="select-doc-btn px-2.5 py-1 rounded bg-surface-container-lowest border border-outline-variant font-label text-label-sm text-umber hover:bg-surface-container cursor-pointer shrink-0"
                      onClick={() => handleSelectDocument(doc)}
                    >
                      Select
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Sticky Bottom Action Bar (Full Width) */}
          <div className="lg:col-span-12 bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
            <span className="font-body text-body-sm text-on-surface-variant">All entries are logged in the NGO audit trail with illustrative simulated values.</span>
            <div className="flex items-center gap-gutter-sm w-full sm:w-auto">
              <a href="/finance-transfers" className="flex-1 sm:flex-none text-center px-gutter-lg py-2.5 rounded-md border border-outline-variant bg-surface-container-lowest text-umber font-label text-label-md hover:bg-surface-container">Cancel</a>
              <button id="submit-expense-btn" type="submit" className="flex-1 sm:flex-none px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">Save Expense</button>
            </div>
          </div>
        </form>
        </ScaleIn>
      </main>
    </PageLayout>
  );
}

export default FinanceExpenseNewPage;