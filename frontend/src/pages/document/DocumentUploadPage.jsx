// Document Upload Page
// Mirrors backend document upload route

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required } from '../../utils/validation';
import { Link } from 'react-router-dom';
import { isFileTypeAllowed, formatFileSize } from '../../utils/helpers';
import { SlideUp, ScaleIn } from '../../components/animations';

export function DocumentUploadPage() {
  const { currentOrganisation } = useOrganisationContext();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!isFileTypeAllowed(selectedFile.type)) {
        setError('File type not allowed');
        return;
      }
      setFile(selectedFile);
      setError('');
      if (!formData.name) {
        setFormData(prev => ({ ...prev, name: selectedFile.name }));
      }
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!file) {
      setError('Please select a file');
      return;
    }

    const validation = validateForm(formData, {
      name: [required],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    setUploadProgress(0);
    try {
      // const { documentService } = await import('../../services/document/document.service');
      // const formDataObj = new FormData();
      // formDataObj.append('file', file);
      // formDataObj.append('name', formData.name);
      // formDataObj.append('description', formData.description);
      // await documentService.upload(file, (progress) => setUploadProgress(progress));
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate upload
      navigate(routes.document.list);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="page document-upload-page">
      <SlideUp duration={500} delay={60}>
        <div className="page-header">
          <Link to={routes.document.list} className="back-link">← Back</Link>
          <h1>Upload Document</h1>
        </div>

        <div className="card">
          <div className="card-body">
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="form">
              <ScaleIn duration={400} delay={100} className="space-y-gutter-lg">
                <div className="form-group">
                  <label>Select File *</label>
                  <div className="file-upload-area" onClick={() => document.getElementById('fileInput')?.click()}>
                    <input
                      type="file"
                      id="fileInput"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif"
                    />
                    {file ? (
                      <div className="file-selected">
                        <span className="file-name">{file.name}</span>
                        <span className="file-size">{formatFileSize(file.size)}</span>
                        <button type="button" onClick={() => setFile(null)} className="btn btn-sm btn-outline">Remove</button>
                      </div>
                    ) : (
                      <div className="file-placeholder">
                        <span className="upload-icon">📁</span>
                        <p>Click to select or drag and drop</p>
                        <p className="hint">PDF, DOC, XLS, JPG, PNG (max 10MB)</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="name">Document Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={errors.name ? 'error' : ''}
                    placeholder="Enter document name"
                    disabled={loading}
                  />
                  {errors.name && <span className="error-message">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Optional description"
                    disabled={loading}
                  />
                </div>

                {uploadProgress > 0 && (
                  <div className="upload-progress">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                    <span>{Math.round(uploadProgress)}%</span>
                  </div>
                )}

                <div className="form-actions">
                  <Link to={routes.document.list} className="btn btn-secondary">
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading || !file}
                  >
                    {loading ? 'Uploading...' : 'Upload Document'}
                  </button>
                </div>
              </ScaleIn>
            </form>
          </div>
        </div>
      </SlideUp>
    </div>
  );
}

export default DocumentUploadPage;