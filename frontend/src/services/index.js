// Services Index
// Central export for all frontend services

export { apiClient, ApiError } from './api';
export { authService } from './auth/auth.service';
export { organisationService } from './organisation/organisation.service';
export { documentService } from './document/document.service';
export { contributionService } from './contribution/contribution.service';
export { programmeService } from './programme/programme.service';
export { assignmentService } from './assignment/assignment.service';
export { activityService } from './activity/activity.service';
export { attestationService } from './attestation/attestation.service';
export { disbursementService } from './disbursement/disbursement.service';
export { complianceService } from './compliance/compliance.service';
export { ledgerService } from './ledger/ledger.service';
export { publicService } from './public/public.service';

// Combined service object for easy access
export const services = {
  api: { apiClient, ApiError },
  auth: { authService },
  organisation: { organisationService },
  document: { documentService },
  contribution: { contributionService },
  programme: { programmeService },
  assignment: { assignmentService },
  activity: { activityService },
  attestation: { attestationService },
  disbursement: { disbursementService },
  compliance: { complianceService },
  ledger: { ledgerService },
  public: { publicService },
};

export default services;