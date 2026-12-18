// Type Definitions (JSDoc)
// Frontend type definitions for better IDE support

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} email
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} role
 * @property {string} avatar
 * @property {boolean} isActive
 * @property {string} createdAt
 * @property {string} updatedAt
 * @property {Organisation[]} organisations
 */

/**
 * @typedef {Object} Organisation
 * @property {string} id
 * @property {string} name
 * @property {string} slug
 * @property {string} description
 * @property {string} logo
 * @property {string} website
 * @property {string} address
 * @property {string} phone
 * @property {string} email
 * @property {Object} settings
 * @property {string} userRole
 * @property {boolean} isActive
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} Document
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {string} fileUrl
 * @property {string} fileName
 * @property {string} fileType
 * @property {number} fileSize
 * @property {string} organisationId
 * @property {string} uploadedBy
 * @property {string} status
 * @property {number} version
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} Contribution
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {number} amount
 * @property {string} currency
 * @property {string} status
 * @property {string} programmeId
 * @property {string} organisationId
 * @property {string} submittedBy
 * @property {string} reviewedBy
 * @property {string} reviewedAt
 * @property {string} reviewNotes
 * @property {Document[]} documents
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} Programme
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string} shortDescription
 * @property {number} totalBudget
 * @property {number} allocatedBudget
 * @property {string} currency
 * @property {string} status
 * @property {string} startDate
 * @property {string} endDate
 * @property {string} applicationStartDate
 * @property {string} applicationEndDate
 * @property {Object} eligibilityCriteria
 * @property {Object} evaluationCriteria
 * @property {string} organisationId
 * @property {string} createdBy
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} Assignment
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string} type
 * @property {string} status
 * @property {string} programmeId
 * @property {string} assignedTo
 * @property {string} assignedBy
 * @property {string} dueDate
 * @property {string} submittedAt
 * @property {string} reviewedAt
 * @property {string} reviewNotes
 * @property {number} score
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} Activity
 * @property {string} id
 * @property {string} type
 * @property {string} description
 * @property {string} userId
 * @property {string} organisationId
 * @property {string} entityType
 * @property {string} entityId
 * @property {Object} metadata
 * @property {string} ipAddress
 * @property {string} userAgent
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Attestation
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string} status
 * @property {string} contributionId
 * @property {string} attestedBy
 * @property {string} verifiedBy
 * @property {string} verifiedAt
 * @property {string} expiryDate
 * @property {Object} evidence
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} Disbursement
 * @property {string} id
 * @property {string} reference
 * @property {number} amount
 * @property {string} currency
 * @property {string} status
 * @property {string} contributionId
 * @property {string} programmeId
 * @property {string} recipientId
 * @property {string} recipientAccount
 * @property {string} scheduledDate
 * @property {string} processedDate
 * @property {string} failureReason
 * @property {number} retryCount
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} ComplianceRecord
 * @property {string} id
 * @property {string} entityType
 * @property {string} entityId
 * @property {string} status
 * @property {Object} checks
 * @property {string} reviewedBy
 * @property {string} reviewedAt
 * @property {string} nextReviewDate
 * @property {Object} findings
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} LedgerEntry
 * @property {string} id
 * @property {string} reference
 * @property {string} type
 * @property {number} amount
 * @property {string} currency
 * @property {string} description
 * @property {string} accountId
 * @property {string} organisationId
 * @property {string} relatedEntityType
 * @property {string} relatedEntityId
 * @property {string} status
 * @property {string} createdBy
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} PaginatedResponse
 * @property {Array} data
 * @property {Object} meta
 * @property {number} meta.page
 * @property {number} meta.limit
 * @property {number} meta.total
 * @property {number} meta.totalPages
 */

/**
 * @typedef {Object} ApiError
 * @property {string} message
 * @property {number} status
 * @property {Object} data
 */

/**
 * @typedef {Object} AuthResponse
 * @property {User} user
 * @property {string} accessToken
 * @property {string} refreshToken
 */

/**
 * @typedef {Object} LoginCredentials
 * @property {string} email
 * @property {string} password
 * @property {boolean} rememberMe
 */

/**
 * @typedef {Object} RegisterData
 * @property {string} email
 * @property {string} password
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} organisationName
 */

// Export types for JSDoc consumption
export const types = {
  User: null,
  Organisation: null,
  Document: null,
  Contribution: null,
  Programme: null,
  Assignment: null,
  Activity: null,
  Attestation: null,
  Disbursement: null,
  ComplianceRecord: null,
  LedgerEntry: null,
  PaginatedResponse: null,
  ApiError: null,
  AuthResponse: null,
  LoginCredentials: null,
  RegisterData: null,
};

export default types;