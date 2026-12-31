import { useMemo, useState } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { useAuth } from '../../context/AuthContext';
import { useOrganisationContext } from '../../context/OrganisationContext';
import DataError from '../../components/common/DataError';
import { useApi } from '../../hooks/useApi';
import { apiClient } from '../../services/api';

const ACTIVITY_TYPES = [
  { value: 'MEAL_DISTRIBUTION', label: 'Meal distribution' },
  { value: 'EDUCATION', label: 'Education' },
  { value: 'HEALTHCARE', label: 'Healthcare' },
  { value: 'BIO_DIVERSITY', label: 'Biodiversity' },
  { value: 'OTHER', label: 'Other' },
];

const initialForm = () => ({
  programmeId: '',
  jobCode: '',
  activityKind: 'OTHER',
  occurredAt: new Date().toISOString().slice(0, 16),
  quantity: '',
  quantityUnit: '',
  description: '',
  locationGeneralised: '',
});

export function FieldSubmitActivityPage() {
  const { user } = useAuth();
  const { currentOrganisation } = useOrganisationContext();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [saved, setSaved] = useState(false);
  const {
    data,
    loading,
    error,
    refetch,
  } = useApi(() => apiClient.get('/workers/assigned-programmes'), []);

  const programmes = useMemo(() => (data?.programmes ?? [])
    .map((assignment) => assignment.programme)
    .filter((programme) => programme?.id), [data]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    setSaved(false);

    try {
      await apiClient.post('/activities/recordActivity', {
        ...form,
        occurredAt: new Date(form.occurredAt).toISOString(),
        quantity: form.quantity === '' ? null : Number(form.quantity),
        quantityUnit: form.quantityUnit || null,
      });
      setSaved(true);
      setForm(initialForm());
    } catch (requestError) {
      setSubmitError(requestError.message || 'Activity could not be submitted.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = 'w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20';

  return (
    <PageLayout
      navigationItems={[
        { path: '/field-dashboard', label: 'Dashboard', icon: 'dashboard' },
        { path: '/field-submit-activity', label: 'Submit Activity Record', icon: 'add_task' },
        { path: '/field-submissions', label: 'My Submissions', icon: 'fact_check' },
        { path: '/field-id-pass', label: 'ID Pass', icon: 'badge' },
      ]}
      activeRoute="/field-submit-activity"
      organisation={{ name: currentOrganisation?.name || user?.organisation || 'Field Worker' }}
      sidebarTitle="Field Operations"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={[
        { label: 'Field Worker', href: '/field-dashboard' },
        { label: 'Submit Activity Record' },
      ]}
      user={{ name: user?.name || 'Field Worker', role: 'Field Worker', initials: user?.initials || 'FW' }}
      showSearch={false}
      profileMenuItems={[{ href: '/', label: 'Sign Out' }]}
    >
      <div className="w-full max-w-5xl mx-auto flex flex-col gap-gutter-lg">
        <header>
          <h1 className="font-headline text-headline-lg text-umber">Submit Activity Record</h1>
          <p className="font-body text-body-md text-on-surface-variant">Record work for a programme assigned to your account.</p>
        </header>

        {error ? <DataError onRetry={refetch} message={error?.message} /> : loading ? (
          <p className="font-body text-body-md text-on-surface-variant" role="status">Loading assigned programmes…</p>
        ) : programmes.length === 0 ? (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg font-body text-body-md text-on-surface-variant">
            No active programme assignments are available for this account.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
            {saved && <p role="status" className="p-gutter-md rounded-md bg-success-container text-on-success-container">Activity submitted for supervisor review.</p>}
            {submitError && <p role="alert" className="p-gutter-md rounded-md bg-error-container text-on-error-container">{submitError}</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Assigned programme</span>
                <select className={inputClass} name="programmeId" value={form.programmeId} onChange={handleChange} required>
                  <option value="">Select an assigned programme</option>
                  {programmes.map((programme) => <option key={programme.id} value={programme.id}>{programme.name}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Job code</span>
                <input className={inputClass} name="jobCode" value={form.jobCode} onChange={handleChange} maxLength={100} required />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Activity type</span>
                <select className={inputClass} name="activityKind" value={form.activityKind} onChange={handleChange} required>
                  {ACTIVITY_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Date and time</span>
                <input className={inputClass} type="datetime-local" name="occurredAt" value={form.occurredAt} onChange={handleChange} required />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Quantity (optional)</span>
                <input className={inputClass} type="number" min="1" name="quantity" value={form.quantity} onChange={handleChange} />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Quantity unit (optional)</span>
                <input className={inputClass} name="quantityUnit" value={form.quantityUnit} onChange={handleChange} maxLength={40} />
              </label>
              <label className="flex flex-col gap-gutter-xs md:col-span-2">
                <span className="font-label text-label-lg text-on-surface">General location (optional)</span>
                <input className={inputClass} name="locationGeneralised" value={form.locationGeneralised} onChange={handleChange} maxLength={255} />
              </label>
              <label className="flex flex-col gap-gutter-xs md:col-span-2">
                <span className="font-label text-label-lg text-on-surface">Activity description</span>
                <textarea className={inputClass} name="description" value={form.description} onChange={handleChange} rows={5} maxLength={5000} required />
              </label>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={submitting} className="px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg">
                {submitting ? 'Submitting…' : 'Submit for review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </PageLayout>
  );
}

export default FieldSubmitActivityPage;
