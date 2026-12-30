# Transfer authorization and release

Transfer requests require an authenticated user whose organisation role is `ORG_ADMIN`, whose organisation membership status is `ACTIVE`, and whose organisation is active. The service rechecks those values against the user, organisation, and active `OrganisationMembership` row inside the serializable transaction.

Funding sources must have an `organisationId` matching the authenticated user's organisation. A partner with a non-null `organisationId` is available only to that organisation. A partner with a null `organisationId` is treated as an entry in the shared verified partner directory, matching existing seed data. In either case, the transfer still requires an active partner, `VERIFIED` registration, eligible purpose, and applicable CSR certificates.

Transfer creation never accepts simulation status from a client and ordinary transfers are stored with `isSimulated: false`. Foreign-contribution onward transfers remain prohibited.

Compliance rejections for existing, accessible source and partner records are stored as `REJECTED` transfers with `rejectionReason`, `validationErrors`, and `checkedAt`. A request referencing a missing or another organisation's source or partner is rejected without a transfer row: the current `Transfer` model requires valid source and partner foreign keys, and this flow does not create a separate attempt-audit record for nonexistent or inaccessible references.
