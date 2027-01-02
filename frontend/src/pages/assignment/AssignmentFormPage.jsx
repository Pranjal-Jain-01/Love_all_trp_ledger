// Assignment Create/Edit Page
// Mirrors backend assignment create/edit routes

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, minLength } from '../../utils/validation';
import { Link } from 'react-router-dom';
import { SlideUp, ScaleIn } from '../../components/animations';
import { organisationService, programmeService, assignmentService } from '../../services';

export function AssignmentFormPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'review',
    assignedTo: '',
    dueDate: '',
    programmeId: '',
  });
  const [users, setUsers] = useState([]);
  const [programmes, setProgrammes] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submissionLock = useRef(false);

  useEffect(() => {
    loadUsers();
    loadProgrammes();
    if (isEdit) {
      loadAssignment();
    }
  }, [isEdit, id]);

  const loadUsers = async () => {
    if (!currentOrganisation?.id) return;
    try {
      const response = await organisationService.getMembers(currentOrganisation.id);
      setUsers(response.data || response || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const loadProgrammes = async () => {
    if (!currentOrganisation?.id) return;
    try {
      const response = await programmeService.list({ orgId: currentOrganisation.id });
      setProgrammes(response.data || response || []);
    } catch (err) {
      console.error('Failed to load programmes:', err);
    }
  };

  const loadAssignment = async () => {
    try {
      const response = await assignmentService.getById(id);
      const data = response.data || response;
      setFormData({
        title: data.title || '',
        description: data.description || '',
        type: data.type || 'review',
        assignedTo: data.assignedTo || '',
        dueDate: data.dueDate ? data.dueDate.split('T')[0] : '',
        programmeId: data.programmeId || '',
      });
    } catch (err) {
      console.error('Failed to load assignment:', err);
      setError('Failed to load assignment');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (submissionLock.current) return;

    const validation = validateForm(formData, {
      title: [required, minLength(3)],
      description: [required, minLength(10)],
      assignedTo: [required],
      dueDate: [required],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    submissionLock.current = true;
    try {
      if (isEdit) {
        await assignmentService.update(id, formData);
      } else {
        await assignmentService.create({ ...formData, organisationId: currentOrganisation.id });
      }
      // Navigate only after the server confirms success.
      navigate(routes.assignment.list);
    } catch (err) {
      setError(err.message || (isEdit ? 'Update failed' : 'Creation failed'));
      // Inputs are preserved so the user can retry without re-typing.
    } finally {
      setLoading(false);
      submissionLock.current = false;
    }
  };

  const inputClasses = (errorKey) =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border text-body-sm text-on-surface placeholder:text-on-surface-variant/60
     focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20
     disabled:bg-surface-container-low disabled:text-on-surface-variant/60 disabled:cursor-not-allowed
     transition-colors duration-150 ${errors[errorKey] ? 'border-error/70 focus:border-error' : 'border-outline-variant'}`;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <Link
              to={routes.assignment.list}
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              ← Back
            </Link>
            <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">{isEdit ? 'Edit Assignment' : 'Create Assignment'}</h1>
          </div>

          {error && (
            <ScaleIn duration={400} delay={50}>
              <div className="bg-error-container border border-error/30 rounded-md p-gutter-md mb-gutter-md text-on-error-container" role="alert" aria-live="polite">
                <span className="material-symbols-outlined text-[24px] text-error mb-gutter-xs inline-block" aria-hidden="true">error</span>
                <p className="font-body text-body-sm">{error}</p>
              </div>
            </ScaleIn>
          )}

          <ScaleIn duration={400} delay={50}>
            <form onSubmit={handleSubmit} className="p-gutter-lg space-y-gutter-lg">
              <div className="form-group">
                <label htmlFor="title" className="block mb-gutter-xs font-label text-label-md text-umber">Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  className={inputClasses('title')}
                  placeholder="Enter assignment title"
                  value={formData.title}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
                {errors.title && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="description" className="block mb-gutter-xs font-label text-label-md text-umber">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  className={inputClasses('description')}
                  placeholder="Describe the assignment"
                  value={formData.description}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
                {errors.description && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.description}</span>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="form-group">
                  <label htmlFor="type" className="block mb-gutter-xs font-label text-label-md text-umber">Type *</label>
                  <select
                    id="type"
                    name="type"
                    className={inputClasses('type')}
                    value={formData.type}
                    onChange={handleChange}
                    disabled={loading}
                  >
                    <option value="review">Review</option>
                    <option value="evaluation">Evaluation</option>
                    <option value="audit">Audit</option>
                    <option value="compliance">Compliance</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="programmeId" className="block mb-gutter-xs font-label text-label-md text-umber">Programme</label>
                  <select
                    id="programmeId"
                    name="programmeId"
                    className={inputClasses('programmeId')}
                    value={formData.programmeId}
                    onChange={handleChange}
                    disabled={loading}
                  >
                    <option value="">Select programme (optional)</option>
                    {programmes.map(prog => (
                      <option key={prog.id} value={prog.id}>{prog.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="form-group">
                  <label htmlFor="assignedTo" className="block mb-gutter-xs font-label text-label-md text-umber">Assigned To *</label>
                  <select
                    id="assignedTo"
                    name="assignedTo"
                    className={inputClasses('assignedTo')}
                    value={formData.assignedTo}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  >
                    <option value="">Select user</option>
                    {users.map(user => (
                      <option key={user.id} value={user.id}>{user.firstName} {user.lastName} ({user.email})</option>
                    ))}
                  </select>
                  {errors.assignedTo && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.assignedTo}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="dueDate" className="block mb-gutter-xs font-label text-label-md text-umber">Due Date *</label>
                  <input
                    type="date"
                    id="dueDate"
                    name="dueDate"
                    className={inputClasses('dueDate')}
                    value={formData.dueDate}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  />
                  {errors.dueDate && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.dueDate}</span>}
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-gutter-sm pt-gutter-md border-t border-outline-variant/60">
                <Link
                  to={routes.assignment.list}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  {loading ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </ScaleIn>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-3xl mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default AssignmentFormPage;
