import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../../components/layout/PageLayout';
import { useAuth } from '../../context/AuthContext';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { apiClient } from '../../services/api';
import DataError from '../../components/common/DataError';
import { routes } from '../../routes';
import { useApi } from '../../hooks/useApi';
import { StaggeredList, ScaleIn } from '../../components/animations';

// Field Entry Page - Meal Distribution Record Entry & Supervisor Approval
//
// Flow:
// 1. Field worker scans a QR code or enters a job ID
// 2. Records time, location, meal count, and photo
// 3. Submits the record (created as 'pending' - not yet verified)
// 4. Supervisor reviews pending records and approves or rejects
// 5. Only approved records committed to the prototype ledger count as verified impact
//
// Data is loaded from the backend:
//   GET /api/prototype-ledger/meal-jobs/lookup      -> authoritative simulated job lookup
//   GET /api/prototype-ledger/meal-records?approvalState=pending  -> pending records (supervisor view)
//   GET /api/prototype-ledger/meal-records/verified-impact        -> verified impact (supervisor view)
//   POST /api/prototype-ledger/meal-records         -> submit a new record (always created as 'pending')
//   PATCH /api/prototype-ledger/meal-records/:id/approve | /reject  -> supervisor actions
//
// Server-side enforcement:
// - POST /api/prototype-ledger/meal-records always creates records as 'pending'
// - GET /api/prototype-ledger/meal-records/verified-impact returns only approved, attributed, ledger-committed records
// - PATCH /approve and /reject require supervisor role

export function FieldEntryPage() {
  const { user, loading: authLoading, isAuthenticated, selectedRole, setSelectedRole, USER_ROLES } = useAuth();
  const { currentOrganisation } = useOrganisationContext();
  const navigate = useNavigate();

  const [view, setView] = useState('entry'); // 'entry' | 'supervisor' | 'success'
  const [formData, setFormData] = useState({
    jobId: '',
    qrCode: '',
    time: '',
    location: '',
    mealCount: '',
    photoFile: null,
    notes: '',
  });
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [cameraDevices, setCameraDevices] = useState([]);
  const [activeCameraId, setActiveCameraId] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [evidenceUploading, setEvidenceUploading] = useState(false);
  const [evidenceError, setEvidenceError] = useState('');
  const [matchedJob, setMatchedJob] = useState(null);
  const [jobLookupLoading, setJobLookupLoading] = useState(false);
  const [pendingEvidenceRecord, setPendingEvidenceRecord] = useState(null);
  const [decisionBusy, setDecisionBusy] = useState({});
  const [decisionMessage, setDecisionMessage] = useState('');
  const submissionLock = useRef(false);
  const [roleSwitchOpen, setRoleSwitchOpen] = useState(false);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const scanFrameRef = useRef(null);
  const scanningRef = useRef(false);
  const cameraAttemptRef = useRef(0);

  // Ensure authenticated
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate(routes.auth.login);
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Supervisor view: pending records + verified impact from the backend.
  const {
    data: pendingData,
    loading: pendingLoading,
    error: pendingError,
    execute: executePending,
    refetch: refetchPending,
  } = useApi(() => apiClient.get('/prototype-ledger/meal-records?approvalState=pending'), [], {
    immediate: view === 'supervisor',
  });
  const {
    data: rejectedData,
    loading: rejectedLoading,
    error: rejectedError,
    execute: executeRejected,
    refetch: refetchRejected,
  } = useApi(() => apiClient.get('/prototype-ledger/meal-records?approvalState=rejected'), [], {
    immediate: view === 'supervisor',
  });
  const {
    data: verifiedData,
    loading: verifiedLoading,
    error: verifiedError,
    execute: executeVerified,
    refetch: refetchVerified,
  } = useApi(() => apiClient.get('/prototype-ledger/meal-records/verified-impact'), [], {
    immediate: view === 'supervisor',
  });

  useEffect(() => {
    if (view === 'supervisor') {
      executePending();
      executeRejected();
      executeVerified();
    }
  }, [view, executePending, executeRejected, executeVerified]);

  const refetchSupervisor = useCallback(() => {
    refetchPending();
    refetchRejected();
    refetchVerified();
  }, [refetchPending, refetchRejected, refetchVerified]);

  const supervisorLoading = pendingLoading || rejectedLoading || verifiedLoading;
  const supervisorError = pendingError || rejectedError || verifiedError;
  const pendingRecords = pendingData?.records ?? [];
  const rejectedCount = Number.isFinite(rejectedData?.count) ? rejectedData.count : null;
  const verifiedCount = Number.isFinite(verifiedData?.count) ? verifiedData.count : null;
  const totalMealsVerified = Number.isFinite(verifiedData?.totalMealsVerified) ? verifiedData.totalMealsVerified : null;

  const worker = {
    name: (user && user.name) || 'Field Worker',
    id: (user && user.id) || '—',
    organisation: currentOrganisation?.name || (user && user.organisation) || '—',
    initials: (user && user.initials) || 'FW',
  };

  const roleBadge = {
    [USER_ROLES.FIELD_WORKER]: { label: 'FIELD WORKER', color: 'bg-primary-container text-on-primary-container' },
    [USER_ROLES.SUPERVISOR]: { label: 'SUPERVISOR', color: 'bg-umber-container text-on-umber-container' },
  };

  const handleScanInputChange = (e) => {
    setScanInput(e.target.value);
    setMatchedJob(null);
    setScanResult(null);
  };

  const handleScanLookup = async (identifier = scanInput) => {
    const input = identifier.trim().toUpperCase();
    if (!input) {
      setScanResult({ error: 'Please enter a QR code or Job ID' });
      return;
    }

    setJobLookupLoading(true);
    try {
      const response = await apiClient.get('/prototype-ledger/meal-jobs/lookup', { identifier: input });
      const match = response?.job;
      if (!match?.jobId || !match?.qrCode) {
        throw new Error('The backend did not return a registered meal job for this code.');
      }
      setMatchedJob(match);
      setScanResult({ match });
      setFormData(prev => ({
        ...prev,
        jobId: match.jobId,
        qrCode: match.qrCode,
        location: match.locationGuidance || '',
      }));
    } catch (error) {
      setMatchedJob(null);
      setScanResult({ error: error.message || `No active job found for "${input}".` });
    } finally {
      setJobLookupLoading(false);
    }
  };

  const stopCamera = useCallback((updateState = true) => {
    cameraAttemptRef.current += 1;
    scanningRef.current = false;
    if (scanFrameRef.current !== null) {
      window.cancelAnimationFrame(scanFrameRef.current);
      scanFrameRef.current = null;
    }
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    if (updateState) setCameraActive(false);
  }, []);

  useEffect(() => () => stopCamera(false), [stopCamera]);

  useEffect(() => {
    if (view !== 'entry') stopCamera();
  }, [view, stopCamera]);

  const startCamera = useCallback(async (deviceId = '') => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is unavailable in this browser or page context. Enter the Job ID manually.');
      return;
    }
    if (typeof window.BarcodeDetector !== 'function') {
      setCameraError('This browser does not support live QR scanning. Enter the Job ID manually.');
      return;
    }

    let detector;
    try {
      detector = new window.BarcodeDetector({ formats: ['qr_code'] });
    } catch {
      setCameraError('This browser cannot initialize its QR scanner. Enter the Job ID manually.');
      return;
    }

    stopCamera();
    const cameraAttempt = cameraAttemptRef.current;
    setCameraStarting(true);
    let stream;
    try {
      const videoConstraints = deviceId
        ? { deviceId: { exact: deviceId } }
        : { facingMode: { ideal: 'environment' } };
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: videoConstraints });
      if (cameraAttempt !== cameraAttemptRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      cameraStreamRef.current = stream;
      const video = videoRef.current;
      if (!video) throw new Error('Camera preview is unavailable.');
      video.srcObject = stream;
      await video.play();
      if (cameraAttempt !== cameraAttemptRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      const trackSettings = stream.getVideoTracks()[0]?.getSettings?.() || {};
      let selectedCameraId = trackSettings.deviceId || deviceId;
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (cameraAttempt !== cameraAttemptRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        const cameras = devices.filter((device) => device.kind === 'videoinput');
        setCameraDevices(cameras);
        selectedCameraId ||= cameras[0]?.deviceId || '';
      } catch {
        setCameraDevices([]);
      }
      if (cameraAttempt !== cameraAttemptRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      setActiveCameraId(selectedCameraId);

      setCameraActive(true);
      scanningRef.current = true;
      const scanFrame = async () => {
        if (!scanningRef.current) return;
        if (video.readyState >= 2) {
          try {
            const codes = await detector.detect(video);
            const value = codes.find((code) => code.rawValue?.trim())?.rawValue?.trim();
            if (value) {
              stopCamera();
              setScanInput(value);
              await handleScanLookup(value);
              return;
            }
          } catch {
            setCameraError('Live QR detection failed. Stop the camera and enter the Job ID manually.');
            stopCamera();
            return;
          }
        }
        if (scanningRef.current) scanFrameRef.current = window.requestAnimationFrame(scanFrame);
      };
      scanFrameRef.current = window.requestAnimationFrame(scanFrame);
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      if (cameraAttempt !== cameraAttemptRef.current) return;
      cameraStreamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      const errorName = error?.name || '';
      if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError' || errorName === 'SecurityError') {
        setCameraError('Camera permission was denied or blocked. Allow camera access in your browser settings, or enter the Job ID manually.');
      } else if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
        setCameraError('No camera is available on this device. Enter the Job ID manually.');
      } else if (errorName === 'NotReadableError' || errorName === 'TrackStartError' || errorName === 'AbortError') {
        setCameraError('The camera could not start because it may already be in use. Close other camera apps and try again.');
      } else {
        setCameraError(error?.message || 'Could not start the camera. Enter the Job ID manually.');
      }
      setCameraActive(false);
    } finally {
      setCameraStarting(false);
    }
  }, [handleScanLookup, stopCamera]);

  const switchCamera = () => {
    if (cameraDevices.length < 2) return;
    const currentIndex = cameraDevices.findIndex((device) => device.deviceId === activeCameraId);
    const nextDevice = cameraDevices[(currentIndex + 1 + cameraDevices.length) % cameraDevices.length];
    void startCamera(nextDevice.deviceId);
  };

  const handleFormChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, photoFile: file }));
      setPhotoPreview(URL.createObjectURL(file));
      setPendingEvidenceRecord((pending) => pending ? { ...pending, photoFile: file } : pending);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submissionLock.current) return;
    if (!matchedJob || matchedJob.jobId !== formData.jobId) {
      setSubmitError('Look up an active registered job before submitting.');
      return;
    }
    if (!formData.photoFile) {
      setSubmitError('Select photo evidence before submitting. If upload fails, you can retry it for the same record.');
      return;
    }
    if (!/^\d+$/.test(String(formData.mealCount)) || !Number.isSafeInteger(Number(formData.mealCount))) {
      setSubmitError('Meal count must be a whole number of zero or more.');
      return;
    }
    submissionLock.current = true;
    setSubmitting(true);
    setSubmitMessage('');
    setSubmitError('');
    setEvidenceError('');

    try {
      // Step 1: Create the meal record (pending, no photo yet).
      const recordId = `MEAL-FIELD-${Date.now()}`;
      const response = await apiClient.post('/prototype-ledger/meal-records', {
        recordId,
        jobId: formData.jobId,
        qrCode: formData.qrCode,
        time: new Date(formData.time).toISOString(),
        location: formData.location,
        mealCount: Number(formData.mealCount),
        notes: formData.notes || 'Recorded via field entry',
      });

      // Step 2: Upload photo evidence to ImageKit (non-fatal — record stays saved).
      setPendingEvidenceRecord({ recordId, photoFile: formData.photoFile });
      setView('success');
      await uploadEvidence(recordId, formData.photoFile, response);
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit meal record.');
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
    }
  };

  const uploadEvidence = async (recordId, file, response) => {
    setEvidenceUploading(true);
    setEvidenceError('');
    try {
      const upload = await apiClient.upload(`/prototype-ledger/meal-records/${recordId}/evidence`, file, { recordId });
      if (!upload?.success || !upload?.data?.photoAsset) throw new Error('Server did not confirm the evidence upload.');
      setPendingEvidenceRecord(null);
      setSubmitMessage(response?.message || `Record ${recordId} is complete and awaiting supervisor review.`);
    } catch (uploadErr) {
      setSubmitMessage('');
      setEvidenceError(`Record ${recordId} was submitted and remains pending. Evidence is still required. ${uploadErr.message || 'Upload failed.'}`);
      setPendingEvidenceRecord({ recordId, photoFile: file });
    } finally {
      setEvidenceUploading(false);
    }
  };

  const handleRetryEvidence = () => {
    if (!pendingEvidenceRecord?.photoFile) {
      setEvidenceError('Choose a photo file before retrying the evidence upload.');
      return;
    }
    uploadEvidence(pendingEvidenceRecord.recordId, pendingEvidenceRecord.photoFile);
  };

  const handleApprove = async (recordId) => {
    if (decisionBusy[recordId]) return;
    setDecisionBusy((current) => ({ ...current, [recordId]: true }));
    setDecisionMessage('');
    try {
      const response = await apiClient.patch(`/prototype-ledger/meal-records/${recordId}/approve`);
      setDecisionMessage(response.ledgerCommitmentState === 'committed'
        ? `Record ${recordId} approved and committed to the prototype ledger.`
        : `Record ${recordId} approved; ledger commitment is still pending.`);
      await refetchSupervisor();
    } catch (err) {
      setDecisionMessage(err.data?.ledgerCommitmentState === 'pending'
        ? `Record ${recordId} is approved, but ledger commitment is pending. Retry approval or refresh this review to resume it.`
        : `Approval failed for ${recordId}: ${err.message}`);
    } finally {
      setDecisionBusy((current) => ({ ...current, [recordId]: false }));
    }
  };

  const handleReject = async (recordId) => {
    if (decisionBusy[recordId]) return;
    setDecisionBusy((current) => ({ ...current, [recordId]: true }));
    setDecisionMessage('');
    try {
      await apiClient.patch(`/prototype-ledger/meal-records/${recordId}/reject`);
      setDecisionMessage(`Record ${recordId} rejected; it will not count as verified impact.`);
      await refetchSupervisor();
    } catch (err) {
      setDecisionMessage(`Rejection failed for ${recordId}: ${err.message}`);
    } finally {
      setDecisionBusy((current) => ({ ...current, [recordId]: false }));
    }
  };

  const handleRoleSwitch = (role) => {
    setSelectedRole(role);
    setRoleSwitchOpen(false);
    if (role === USER_ROLES.SUPERVISOR) {
      setView('supervisor');
    } else {
      setView('entry');
    }
  };

  // Default to entry view for field workers, supervisor view for supervisors
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      if (selectedRole === USER_ROLES.SUPERVISOR) {
        setView('supervisor');
      } else {
        setView('entry');
      }
    }
  }, [authLoading, isAuthenticated, selectedRole]);

  const navigationItems = [
    { path: '/field-dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/field-entry', label: 'Meal Entry', icon: 'add_task' },
    { path: '/field-submissions', label: 'My Submissions', icon: 'fact_check' },
    { path: '/field-id-pass', label: 'ID Pass', icon: 'badge' },
  ];

  const breadcrumbs = [
    { label: 'Field Worker', href: '/field-dashboard' },
    { label: 'Meal Entry' },
  ];

  const loader = (label) => (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-gutter-md">
      <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
        hourglass_empty
      </span>
      <p className="font-body text-body-md text-on-surface-variant">{label}</p>
    </div>
  );

  const roleSwitchBanner = (
    <section
      aria-label="Role switch"
      className="bg-warning-container border border-warning/40 rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
    >
      <div className="flex items-center gap-gutter-sm">
        <span className="material-symbols-outlined text-[20px] text-warning" aria-hidden="true">science</span>
        <div>
          <span className="font-label text-label-md text-on-warning-container font-medium">Role Switch</span>
          <p className="font-body text-body-sm text-on-warning-container font-medium">UI demonstration only: switching roles does not change the authenticated server identity or grant supervisor access.</p>
          <p className="font-body text-body-sm text-on-warning-container/80 leading-snug">
            Role switching changes the display only; server requests require the authenticated account's actual role and active organisation membership.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => handleRoleSwitch(USER_ROLES.FIELD_WORKER)}
          className={`px-3 py-1.5 rounded-md text-label-sm font-medium transition-colors ${
            selectedRole === USER_ROLES.FIELD_WORKER
              ? 'bg-warning text-on-warning'
              : 'bg-surface-container-low text-on-surface hover:bg-surface-container-low'
          }`}
        >
          Field Worker
        </button>
        <button
          type="button"
          onClick={() => handleRoleSwitch(USER_ROLES.SUPERVISOR)}
          className={`px-3 py-1.5 rounded-md text-label-sm font-medium transition-colors ${
            selectedRole === USER_ROLES.SUPERVISOR
              ? 'bg-warning text-on-warning'
              : 'bg-surface-container-low text-on-surface hover:bg-surface-container-low'
          }`}
        >
          Supervisor
        </button>
      </div>
    </section>
  );

  return (
    <PageLayout
      navigationItems={navigationItems}
      activeRoute="/field-entry"
      organisation={{ name: worker.organisation }}
      sidebarTitle="Field Operations"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={breadcrumbs}
      user={{ name: worker.name, role: (selectedRole || USER_ROLES.FIELD_WORKER), initials: worker.initials }}
      showSearch={false}
      profileMenuItems={[
        { href: '/', label: 'Sign Out' },
      ]}
    >
      {authLoading ? (
        loader('Loading Field Entry…')
      ) : view === 'supervisor' ? (
        supervisorLoading ? (
          loader('Loading Supervisor Review…')
        ) : supervisorError ? (
          <DataError onRetry={refetchSupervisor} />
        ) : (
          <>
            {roleSwitchBanner}
            {decisionMessage && <p role="status" className="my-gutter-md rounded-md bg-primary-container/50 p-gutter-md font-body text-body-sm text-on-surface">{decisionMessage}</p>}

            {/* Supervisor View */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full ${roleBadge[USER_ROLES.SUPERVISOR].color} font-label text-label-sm`}>
                    {roleBadge[USER_ROLES.SUPERVISOR].label}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant">{worker.id}</span>
                </div>
                <h1 className="font-headline text-headline-lg text-umber">Supervisor Review</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  Review pending meal distribution records. Approve or reject each record.
                  Only approved records committed to the ledger count as verified impact.
                </p>
              </div>
            </div>

            {/* Verified Impact Summary */}
            <section aria-label="Verified impact summary" className="mb-gutter-lg">
              <StaggeredList stagger={70} className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
                <span className="font-label text-label-md text-on-surface-variant">Pending Records</span>
                <p className={`font-headline text-headline-lg ${'text-warning'} tabular-nums mt-gutter-xs`}>{pendingRecords.length}</p>
                <span className="font-body text-body-sm text-on-surface-variant">Awaiting your review</span>
              </article>
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
                <span className="font-label text-label-md text-on-surface-variant">Ledger-committed verified impact</span>
                <p className={`font-headline text-headline-lg text-success tabular-nums mt-gutter-xs`}>{verifiedCount ?? '—'}</p>
                <span className="font-body text-body-sm text-on-surface-variant">{totalMealsVerified ?? '—'} meals verified</span>
              </article>
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
                <span className="font-label text-label-md text-on-surface-variant">Rejected</span>
                <p className={`font-headline text-headline-lg text-error tabular-nums mt-gutter-xs`}>
                  {rejectedCount ?? '—'}
                </p>
                <span className="font-body text-body-sm text-on-surface-variant">Not counted as impact</span>
              </article>
              </StaggeredList>
            </section>

            {/* Pending Records Table */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
              <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <h2 className="font-title text-title-lg text-umber">Pending Approval</h2>
                <span className="font-label text-label-sm text-on-surface-variant">{pendingRecords.length} record(s)</span>
              </div>

              {pendingRecords.length === 0 ? (
                <div className="p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md">
                  <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">hourglass_empty</span>
                  <p className="font-body text-body-md text-on-surface-variant">No pending records awaiting approval.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-container-low border-b border-outline-variant">
                      <tr>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Record ID</th>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Job ID</th>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Location</th>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Meal Count</th>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Time</th>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Photo Evidence</th>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {pendingRecords.map((record, i) => (
                        <tr key={i} className="animate-slide-up hover:bg-surface-container-low/50" style={{ animationDelay: `${i * 50}ms` }}>
                          <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber tabular-nums">{record.recordId}</td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface-variant">{record.jobId}</td>
                          <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface-variant">{record.location}</td>
                          <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber tabular-nums">{record.mealCount}</td>
                          <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap">{record.time}</td>
                          <td className="px-gutter-md py-3.5">
                            {record.photoAsset ? <a href={record.photoAsset} target="_blank" rel="noreferrer"><img src={record.photoAsset} alt={`Server uploaded evidence for ${record.recordId}`} className="h-16 w-16 rounded object-cover" /></a> : <span className="text-error font-label text-label-sm">Evidence required</span>}
                          </td>
                          <td className="px-gutter-md py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleApprove(record.recordId)}
                              disabled={!record.photoAsset || !!decisionBusy[record.recordId]}
                              className="px-3 py-1.5 rounded-md bg-success text-on-success text-label-sm font-medium hover:bg-success-hover transition-colors disabled:opacity-50"
                            >
                              {decisionBusy[record.recordId] ? 'Saving…' : 'Approve'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReject(record.recordId)}
                              disabled={!!decisionBusy[record.recordId]}
                              className="ml-2 px-3 py-1.5 rounded-md bg-error text-on-error text-label-sm font-medium hover:bg-error-hover transition-colors disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Verified Impact Records */}
            <section className="mt-gutter-lg bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
              <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <h2 className="font-title text-title-lg text-umber">Verified Impact (Approved Only)</h2>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {verifiedCount ?? '—'} record(s) · {totalMealsVerified ?? '—'} meals
                </span>
              </div>

              {verifiedCount === null ? (
                <div className="p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md">
                  <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">hourglass_empty</span>
                  <p className="font-body text-body-md text-on-surface-variant">Verified impact totals are unavailable.</p>
                </div>
              ) : verifiedCount === 0 ? (
                <div className="p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md">
                  <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">verified</span>
                  <p className="font-body text-body-md text-on-surface-variant">No records are committed yet. Totals update after approval and ledger commitment.</p>
                </div>
              ) : (
                <div className="p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md">
                  <span className="material-symbols-outlined text-[40px] text-success" aria-hidden="true">verified</span>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Aggregate only: {verifiedCount} ledger-committed approved records and {totalMealsVerified ?? '—'} verified meals. Individual records are not included in this summary.
                  </p>
                </div>
              )}
            </section>
          </>
        )
      ) : (
          <>
            {roleSwitchBanner}

            {/* Entry View: Field Worker */}
            {view === 'entry' && (
              <>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full ${roleBadge[USER_ROLES.FIELD_WORKER].color} font-label text-label-sm`}>
                        {roleBadge[USER_ROLES.FIELD_WORKER].label}
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface-variant">{worker.id}</span>
                    </div>
                    <h1 className="font-headline text-headline-lg text-umber">Meal Distribution Entry</h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                      Scan a QR code or enter a Job ID, then record time, location, meal count and photo.
                      Records are created as <strong className="text-warning">pending</strong> and require supervisor approval.
                    </p>
                  </div>
                </div>

                {/* Submit Feedback */}
                {submitMessage && (
                  <ScaleIn duration={400} delay={50}>
                    <div id="entry-submitted" role="status" className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-success-container border border-success/25 text-on-success-container mb-gutter-md">
                      <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">check_circle</span>
                      <p className="font-body text-body-sm">{submitMessage}</p>
                    </div>
                  </ScaleIn>
                )}
                {submitError && (
                  <ScaleIn duration={400} delay={50}>
                    <div id="entry-error" role="alert" className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-error-container border border-error/25 text-on-error-container mb-gutter-md">
                      <span className="material-symbols-outlined text-[20px] text-error" aria-hidden="true">error</span>
                      <p className="font-body text-body-sm">{submitError}</p>
                    </div>
                  </ScaleIn>
                )}
                {evidenceError && (
                  <ScaleIn duration={400} delay={50}>
                    <div id="entry-evidence-error" role="alert" className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-error-container border border-error/25 text-on-error-container mb-gutter-md">
                      <span className="material-symbols-outlined text-[20px] text-error" aria-hidden="true">error</span>
                      <p className="font-body text-body-sm">{evidenceError}</p>
                    </div>
                  </ScaleIn>
                )}

                {view === 'entry' && !submitMessage && (
                  <>
                    {/* Step 1: QR / Job ID Scan */}
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
                      <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                        <h2 className="font-title text-title-lg text-umber">Step 1: Scan QR Code or Enter Job ID</h2>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-end gap-gutter-md">
  <div className="flex-1">
    <label className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-lg text-on-surface">Registered QR value or Job ID</span>
      <input
        type="text"
        value={scanInput}
        onChange={handleScanInputChange}
        placeholder="Enter a registered Job ID or QR value"
        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
      />
    </label>
  </div>
  <button
    type="button"
    onClick={() => { stopCamera(); void handleScanLookup(); }}
    disabled={submitting || jobLookupLoading || cameraStarting}
    className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">qr_code_scanner</span>
    <span>{jobLookupLoading ? 'Looking up...' : 'Look up'}</span>
  </button>
</div>

<div className="flex flex-wrap items-center gap-gutter-sm">
  <button
    type="button"
    onClick={() => { void startCamera(); }}
    disabled={cameraStarting || cameraActive || submitting || jobLookupLoading}
    className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">photo_camera</span>
    <span>{cameraStarting ? 'Opening camera...' : 'Open Camera'}</span>
  </button>
  {cameraActive && (
    <button
      type="button"
      onClick={() => stopCamera()}
      className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md border border-outline-variant text-umber font-label text-label-md hover:bg-surface-container-low"
    >
      Stop Camera
    </button>
  )}
  {cameraActive && cameraDevices.length > 1 && (
    <button
      type="button"
      onClick={switchCamera}
      className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md border border-outline-variant text-umber font-label text-label-md hover:bg-surface-container-low"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">cameraswitch</span>
      Switch Camera
    </button>
  )}
  {cameraStarting && <span className="font-body text-body-sm text-on-surface-variant" role="status">Waiting for camera permission...</span>}
</div>

<video
  ref={videoRef}
  hidden={!cameraActive}
  autoPlay
  muted
  playsInline
  aria-label="Live camera preview for QR scanning"
  className="w-full max-h-[420px] rounded-md bg-black object-contain"
/>

{cameraError && (
  <div role="alert" className="p-gutter-md rounded-md bg-error-container border border-error/25 text-on-error-container font-body text-body-sm">
    {cameraError}
  </div>
)}
<p className="font-body text-body-sm text-on-surface-variant">
  Live camera scanning is optional. You can enter a Job ID manually; all values are checked against registered jobs by the backend.
</p>

                      {scanResult && (
                        <div
                          className={`p-gutter-md rounded-md flex items-center gap-gutter-sm ${
                            scanResult.error ? 'bg-error-container border border-error/25 text-on-error-container' : 'bg-success-container border border-success/25 text-on-success-container'
                          }`}
                        >
                          <span
                            className={`material-symbols-outlined text-[20px] ${scanResult.error ? 'text-error' : 'text-success'}`}
                            aria-hidden="true"
                          >
                            {scanResult.error ? 'error' : 'check_circle'}
                          </span>
                          <span className="font-body text-body-sm">{scanResult.error || `Matched ${scanResult.match.jobId} - ${scanResult.match.description} (${scanResult.match.locationGuidance})`}</span>
                        </div>
                      )}
                    </section>

                    {/* Step 2: Record Details */}
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
                      <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                        <h2 className="font-title text-title-lg text-umber">Step 2: Record Meal Distribution Details</h2>
                      </div>

                      <ScaleIn duration={400} delay={50}>
                      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                          <label className="flex flex-col gap-gutter-xs">
                            <span className="font-label text-label-lg text-on-surface">Job ID</span>
                            <input
                              type="text"
                              name="jobId"
                              value={formData.jobId}
                              onChange={handleFormChange}
                              readOnly
                              className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                            />
                          </label>
                          {matchedJob && (
                            <div className="md:col-span-2 rounded-md bg-primary-container/50 p-gutter-md font-body text-body-sm text-on-surface" role="status">
                              Registered job: <strong>{matchedJob.jobId}</strong> · {matchedJob.description} · {matchedJob.locationGuidance}
                            </div>
                          )}
                          <label className="flex flex-col gap-gutter-xs">
                            <span className="font-label text-label-lg text-on-surface">Time</span>
                            <input
                              type="datetime-local"
                              name="time"
                              value={formData.time ? formData.time.replace(/:\d{3}Z$/, '') : ''}
                              onChange={handleFormChange}
                              className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                            />
                          </label>
                          <label className="flex flex-col gap-gutter-xs md:col-span-2">
                            <span className="font-label text-label-lg text-on-surface">Location</span>
                            <input
                              type="text"
                              name="location"
                              value={formData.location}
                              onChange={handleFormChange}
                              placeholder="e.g. Community Kitchen North"
                              className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                            />
                          </label>
                          <label className="flex flex-col gap-gutter-xs">
                            <span className="font-label text-label-lg text-on-surface">Meal Count</span>
                            <input
                              type="number"
                              name="mealCount"
                              value={formData.mealCount}
                              onChange={handleFormChange}
                              min="0"
                              step="1"
                              required
                              className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                            />
                          </label>
                          <label className="flex flex-col gap-gutter-xs">
                            <span className="font-label text-label-lg text-on-surface">Photo</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/gif"
                              required
                              onChange={handlePhotoChange}
                              className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                            />
                            {photoPreview && (
                              <img
                                src={photoPreview}
                                alt="Photo preview"
                                className="mt-gutter-xs h-20 w-20 rounded-md object-cover border border-outline-variant"
                              />
                            )}
                          </label>
                          <label className="flex flex-col gap-gutter-xs md:col-span-2">
                            <span className="font-label text-label-lg text-on-surface">Notes</span>
                            <textarea
                              name="notes"
                              rows={2}
                              placeholder="Optional field notes"
                              value={formData.notes}
                              onChange={handleFormChange}
                              className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                            />
                          </label>
                        </div>

                        <div className="pt-gutter-md border-t border-outline-variant flex justify-end gap-gutter-sm">
                          <button
                            type="button"
                            onClick={() => setView('entry')}
                            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md border border-outline-variant text-umber hover:bg-surface-container-low font-label text-label-md transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">cancel</span>
                            <span>Clear</span>
                          </button>
                          <button
                            type="submit"
                            disabled={submitting || !formData.jobId || !formData.time || !formData.location || !formData.mealCount}
                            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">send</span>
                            <span>Submit for Supervisor Approval</span>
                          </button>
                        </div>
                      </form>
                    </ScaleIn>
                  </section>
                  </>
                )}
              </>
              )}

              {/* Success State */}
              {view === 'success' && (
                <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col items-center justify-center text-center gap-gutter-lg">
                  <div className="w-16 h-16 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[40px] text-success" aria-hidden="true">check_circle</span>
                  </div>
                  <div>
                    <h2 className="font-headline text-headline-lg text-umber">{evidenceUploading ? 'Uploading Photo Evidence' : pendingEvidenceRecord ? 'Record Submitted — Evidence Required' : 'Record Submitted'}</h2>
                    <p className="font-body text-body-md text-on-surface-variant" role="status">
                      {evidenceUploading ? `Record ${pendingEvidenceRecord?.recordId} is pending while the server processes its evidence.` : pendingEvidenceRecord ? `Record ${pendingEvidenceRecord.recordId} is pending. Evidence is not attached yet and approval is blocked until upload succeeds.` : 'Photo evidence was confirmed by the server. The record is pending supervisor review and counts as verified impact only after approval.'}
                    </p>
                  </div>
                  {pendingEvidenceRecord && (
                    <div className="flex flex-col items-center gap-gutter-sm" aria-label="Retry evidence upload">
                      <label className="font-label text-label-sm text-on-surface">Choose another photo if needed
                        <input type="file" accept="image/jpeg,image/png,image/gif" capture="environment" onChange={handlePhotoChange} className="block mt-2" />
                      </label>
                      <button type="button" disabled={evidenceUploading} onClick={handleRetryEvidence} className="px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label disabled:opacity-50">
                        {evidenceUploading ? 'Uploading…' : 'Retry photo upload'}
                      </button>
                      {evidenceError && <p role="alert" className="text-error font-body text-body-sm">{evidenceError}</p>}
                    </div>
                  )}
                  <a
                    href="/field-dashboard"
                    className="inline-flex items-center gap-1.5 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
                    <span>Return to Dashboard</span>
                  </a>
                </section>
              )}
            </>
          )
      }
    </PageLayout>
  );
}

export default FieldEntryPage;
