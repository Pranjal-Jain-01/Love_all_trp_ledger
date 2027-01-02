// Services Index
// Central export for all frontend services

// Import API client and services
import { apiClient, ApiError } from './api';
import { authService } from './auth/auth.service';
import { organisationService } from './organisation/organisation.service';
import { documentService } from './document/document.service';
import { contributionService } from './contribution/contribution.service';
import { programmeService } from './programme/programme.service';
import { assignmentService } from './assignment/assignment.service';
import { activityService } from './activity/activity.service';
import { attestationService } from './attestation/attestation.service';
import { disbursementService } from './disbursement/disbursement.service';
import { complianceService } from './compliance/compliance.service';
import { ledgerService } from './ledger/ledger.service';
import { publicService } from './public/public.service';

// Export individual services
export {
  apiClient,
  ApiError,
  authService,
  organisationService,
  documentService,
  contributionService,
  programmeService,
  assignmentService,
  activityService,
  attestationService,
  disbursementService,
  complianceService,
  ledgerService,
  publicService,
};

// Combined service object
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