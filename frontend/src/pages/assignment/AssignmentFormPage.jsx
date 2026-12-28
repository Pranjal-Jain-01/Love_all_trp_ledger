// Assignment Create/Edit Page
// Mirrors backend assignment create/edit routes

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, minLength } from '../../utils/validation';
import { Link } from 'react-router-dom';
import { SlideUp, ScaleIn } from '../../components/animations';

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
      // const { organisationService } = await import('../../services/organisation/organisation.service');
      // const response = await organisationService.getMembers(currentOrganisation.id);
      // setUsers(response.data || response);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const loadProgrammes = async () => {
    if (!currentOrganisation?.id) return;
    try {
      // const { programmeService } = await import('../../services/programme/programme.service');
      // const response = await programmeService.list({ orgId: currentOrganisation.id });
      // setProgrammes(response.data || response);
    } catch (err) {
      console.error('Failed to load programmes:', err);
    }
  };

  const loadAssignment = async () => {
    try {
      // const { assignmentService } = await import('../../services/assignment/assignment.service');
      // const response = await assignmentService.getById(id);
      // const data = response.data || response;
      // setFormData({
      //   title: data.title,
      //   description: data.description,
      //   type: data.type,
      //   assignedTo: data.assignedTo,
      //   dueDate: data.dueDate?.split('T')[0],
      //   programmeId: data.programmeId,
      // });
    } catch (err) {
      console.error('Failed to load assignment:', err);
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
    try {
      // const { assignmentService } = await import('../../services/assignment/assignment.service');
      // if (isEdit) {
      //   await assignmentService.update(id, formData);
      // } else {
      //   await assignmentService.create({ ...formData, organisationId: currentOrganisation.id });
      // }
      navigate(routes.assignment.list);
    } catch (err) {
      setError(err.message || (isEdit ? 'Update failed' : 'Creation failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page assignment-form-page">
      <div className="page-header">
        <Link to={routes.assignment.list} className="back-link">← Back</Link>
        <h1>{isEdit ? 'Edit Assignment' : 'Create Assignment'}</h1>
      </div>

      <ScaleIn duration={400} delay={50}>
        <div className="card">
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={errors.title ? 'error' : ''}
                placeholder="Enter assignment title"
                disabled={loading}
              />
              {errors.title && <span className="error-message">{errors.title}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className={errors.description ? 'error' : ''}
                placeholder="Describe the assignment"
                disabled={loading}
              />
              {errors.description && <span className="error-message">{errors.description}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="type">Type *</label>
                <select
                  id="type"
                  name="type"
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
                <label htmlFor="programmeId">Programme</label>
                <select
                  id="programmeId"
                  name="programmeId"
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

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="assignedTo">Assigned To *</label>
                <select
                  id="assignedTo"
                  name="assignedTo"
                  value={formData.assignedTo}
                  onChange={handleChange}
                  className={errors.assignedTo ? 'error' : ''}
                  disabled={loading}
                >
                  <option value="">Select user</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>{user.firstName} {user.lastName} ({user.email})</option>
                  ))}
                </select>
                {errors.assignedTo && <span className="error-message">{errors.assignedTo}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="dueDate">Due Date *</label>
                <input
                  type="date"
                  id="dueDate"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  className={errors.dueDate ? 'error' : ''}
                  disabled={loading}
                />
                {errors.dueDate && <span className="error-message">{errors.dueDate}</span>}
              </div>
            </div>

            <div className="form-actions">
              <Link to={routes.assignment.list} className="btn btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update' : 'Create')}
              </button>
            </div>
          </form>
        </div>
      </div>
      </ScaleIn>
    </div>
    </SlideUp>
  );
}

export default AssignmentFormPage;