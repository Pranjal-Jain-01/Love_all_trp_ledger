// Document Upload Page
// Mirrors backend document upload route

import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required } from '../../utils/validation';
import { Link } from 'react-router-dom';
import { isFileTypeAllowed, formatFileSize } from '../../utils/helpers';
import { SlideUp, ScaleIn } from '../../components/animations';
import { documentService } from '../../services';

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
  const submissionLock = useRef(false);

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

    if (submissionLock.current) return;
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

    submissionLock.current = true;
    setLoading(true);
    setUploadProgress(0);
    try {
      await documentService.upload(
        file,
        { name: formData.name, description: formData.description },
        (progress) => setUploadProgress(progress)
      );
      alert('Document uploaded successfully.');
      navigate(routes.document.list);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setLoading(false);
      setUploadProgress(0);
      submissionLock.current = false;
    }
  };

  const inputClasses = (errorKey) =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border text-body-sm text-on-surface placeholder:text-on-surface-variant/60
     ${errors[errorKey] ? 'border-error/70 focus:border-error' : 'border-outline-variant focus:border-primary'}
     focus:outline-none focus-visible:ring-2 focus-visible:ring-${errors[errorKey] ? 'error/30' : 'primary/20'}
     disabled:bg-surface-container-low disabled:text-on-surface-variant/60 disabled:cursor-not-allowed
     transition-colors duration-150`;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <Link
                  to={routes.document.list}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Upload Document</h1>
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            {error && (
              <div className="mb-gutter-lg rounded-md bg-error-container border border-error/30 p-gutter-md text-on-error-container" role="alert" aria-live="polite">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-gutter-lg">
              <ScaleIn duration={400} delay={100}>
                <div className="form-group">
                  <label className="block mb-gutter-xs font-label text-label-md text-umber">
                    Select File <span className="text-error">*</span>
                  </label>
                  <div
                    onClick={() => document.getElementById('fileInput')?.click()}
                    className={`rounded-md border border-dashed ${errors.file ? 'border-error/70' : 'border-outline-variant/60'} bg-surface-container-lowest hover:bg-surface-container-low/50 transition-colors duration-150 cursor-pointer`}
                  >
                    <input
                      type="file"
                      id="fileInput"
                      onChange={handleFileChange}
                      className="sr-only"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif"
                    />
                    {file ? (
                      <div className="p-gutter-md text-center">
                        <span className="block font-body text-body-sm text-on-surface mb-gutter-xs">{file.name}</span>
                        <span className="block font-mono text-xs text-on-surface-variant">{formatFileSize(file.size)}</span>
                        <button
                          type="button"
                          onClick={() => setFile(null)}
                          className="mt-gutter-xs inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150"
                        >
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">clear</span>
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="p-gutter-lg text-center">
                        <span className="block text-2xl mb-gutter-sm">📁</span>
                        <p className="font-body text-body-sm text-on-surface">Click to select or drag and drop</p>
                        <p className="font-body text-xs text-on-surface-variant">PDF, DOC, XLS, JPG, PNG (max 10MB)</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="name" className="block mb-gutter-xs font-label text-label-md text-umber">
                    Document Name <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClasses('name')}
                    placeholder="Enter document name"
                    disabled={loading}
                  />
                  {errors.name && (
                    <span className="mt-gutter-xs block font-body text-xs text-error">{errors.name}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="description" className="block mb-gutter-xs font-label text-label-md text-umber">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Optional description"
                    disabled={loading}
                    className={inputClasses('description')}
                  />
                </div>

                {uploadProgress > 0 && (
                  <div className="form-group">
                    <div className="flex items-center gap-gutter-sm mb-gutter-sm">
                      <span className="font-label text-label-sm text-umber">Upload Progress</span>
                      <span className="font-mono text-xs text-on-surface-variant">{Math.round(uploadProgress)}%</span>
                    </div>
                    <div className="w-full bg-surface-container-low rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                  </div>
                )}
              </ScaleIn>

              <div className="flex gap-gutter-sm pt-gutter-md">
                <Link
                  to={routes.document.list}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  disabled={loading || !file}
                >
                  {loading ? 'Uploading...' : 'Upload Document'}
                </button>
              </div>
            </form>
          </div>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-md mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default DocumentUploadPage;
