
const prisma = require("../database/prisma");
const { Prisma } = require("@prisma/client");
const disbursementService = require("./disbursement.service");


const VALID_PURPOSES = new Set([
  "FOOD",
  "EDUCATION",
  "HEALTHCARE",
  "BIO_DIVERSITY",
  "OPERATIONS"
]);

const VALID_SOURCE_TYPES = new Set([
  "DOMESTIC_DONATION",
  "CORPORATE_CSR",
  "FOREIGN_CONTRIBUTION"
]);

class TransferAuthorizationError extends Error {
  constructor(message = "An active organisation administrator is required") {
    super(message);
    this.name = "TransferAuthorizationError";
    this.statusCode = 403;
    this.code = "TRANSFER_FORBIDDEN";
  }
}

function validateActor(actor) {
  if (typeof actor?.userId !== "string" || !actor.userId ||
      typeof actor?.organisationId !== "string" || !actor.organisationId) {
    throw new TransferAuthorizationError();
  }
}


function validateInput(input) {
  const { sourceId, partnerId, purpose, amount } = input;

  if (!sourceId || !partnerId) {
    throw new Error("Source ID and Partner ID are required");
  }

  if (!VALID_PURPOSES.has(purpose)) {
    throw new Error("Invalid funding purpose");
  }

  if (
    amount === undefined ||
    amount === null ||
    amount === "" ||
    !["string", "number"].includes(typeof amount)
  ) {
    throw new Error("A valid transfer amount is required");
  }

  let decimalAmount;

  try {
    decimalAmount = new Prisma.Decimal(String(amount));
  } catch {
    throw new Error("Invalid transfer amount");
  }

  if (
    !decimalAmount.isFinite() ||
    !decimalAmount.gt(0) ||
    decimalAmount.decimalPlaces() > 2 ||
    decimalAmount.gt("999999999999.99")
  ) {
    throw new Error(
      "Transfer amount must be positive and have at most 2 decimal places"
    );
  }

  return {
    sourceId,
    partnerId,
    purpose,
    amount: decimalAmount
  };
}

// --------------------------------------
// Main transfer validation service
// --------------------------------------

async function validateAndReleaseTransfer(input, actor) {

  validateActor(actor);

  const {
    sourceId,
    partnerId,
    purpose,
    amount
  } = validateInput(input);

  // Retry serializable transaction conflicts
  for (let attempt = 0; attempt < 3; attempt++) {

    try {

      const result = await prisma.$transaction(
        async (tx) => {

          const errors = [];

          // Recheck the authenticated organisation admin against current database membership.
          const user = await tx.user.findUnique({
            where: { id: actor.userId },
            select: {
              id: true,
              organisationId: true,
              organisationRole: true,
              organisationMembershipStatus: true,
            },
          });
          const membership = await tx.organisationMembership.findUnique({
            where: {
              userId_organisationId: {
                userId: actor.userId,
                organisationId: actor.organisationId,
              },
            },
            select: { role: true, isActive: true },
          });
          const organisation = await tx.organisation.findUnique({
            where: { id: actor.organisationId },
            select: { id: true, status: true },
          });
          if (!user || user.organisationId !== actor.organisationId ||
              user.organisationRole !== "ORG_ADMIN" || user.organisationMembershipStatus !== "ACTIVE" ||
              !membership || membership.role !== "ORG_ADMIN" || !membership.isActive ||
              !organisation || organisation.status !== "ACTIVE") {
            throw new TransferAuthorizationError();
          }

          // 1. Fetch funding source
          const source = await tx.fundingSource.findUnique({
            where: { id: sourceId }
          });

          if (!source || source.organisationId !== actor.organisationId) {
            return {
              accepted: false,
              status: "REJECTED",
              transfer: null,
              // The Transfer model requires source and partner foreign keys, so an
              // inaccessible/missing source cannot be stored as a rejected transfer.
              errors: ["Funding source not found or not accessible"]
            };
          }

          // 2. Fetch destination partner
          const partner = await tx.partner.findUnique({
            where: { id: partnerId }
          });

          // Null organisationId represents the shared, verified partner directory
          // used by existing seed data. Tenant-owned partner records are private.
          if (!partner || (partner.organisationId && partner.organisationId !== actor.organisationId)) {
            return {
              accepted: false,
              status: "REJECTED",
              transfer: null,
              // A nonexistent or other-organisation partner cannot be FK-audited here.
              errors: ["Destination partner not found or not accessible"]
            };
          }

         // 3. Source validation
              if (!source.isActive) {
                errors.push("Funding source is inactive");
              }

              if (!VALID_SOURCE_TYPES.has(source.sourceType)) {
                errors.push("Unknown or unsupported funding source type");
              }

          // Every transfer through this partner-disbursement
          // service is an onward transfer.
          const isOnwardTransfer = true;

          // 4. Foreign contribution restriction
          if (
            source.sourceType === "FOREIGN_CONTRIBUTION" &&
            isOnwardTransfer
          ) {
            errors.push(
              "Foreign-contribution onward transfers are prohibited"
            );
          }

          // 5. Source-purpose compatibility
          if (!source.allowedPurposes.includes(purpose)) {
            errors.push(
              "Funding source does not allow this purpose"
            );
          }

          // 6. Destination validation
          if (!partner.isActive) {
            errors.push("Partner is inactive");
          }

          if (partner.registrationStatus !== "VERIFIED") {
            errors.push("Partner registration is not verified");
          }

          if (!partner.eligiblePurposes.includes(purpose)) {
            errors.push(
              "Partner is not eligible for this purpose"
            );
          }

          // 7. Corporate CSR certificate checks
          if (source.sourceType === "CORPORATE_CSR") {

            if (partner.csr1Status !== "VERIFIED") {
              errors.push("CSR-1 verification failed");
            }

            if (partner.twelveABStatus !== "VERIFIED") {
              errors.push("12AB verification failed");
            }

            if (partner.eightyGStatus !== "VERIFIED") {
              errors.push("80G verification failed");
            }
          }

          // 8. Available balance validation
          if (amount.gt(source.availableBalance)) {
            errors.push("Insufficient funding source balance");
          }

          // ----------------------------------
          // 9. Create transfer as REJECTED
          // ----------------------------------

          let transfer = await tx.transfer.create({
            data: {
              sourceId,
              partnerId,
              purpose,
              amount,
              currency: source.currency,

              // Derive the marker from the persisted funding source, never the request.
              isOnwardTransfer: true,
              isSimulated: source.isSimulated === true,

              status: "REJECTED",
              rejectionReason: errors.length
                ? errors.join("; ")
                : null,

              validationErrors: errors,

              checkedAt: new Date()
            }
          });

          // ----------------------------------
          // 10. Stop if ANY validation failed
          // ----------------------------------

          if (errors.length > 0) {
            return {
              accepted: false,
              status: "REJECTED",
              transfer,
              errors
            };
          }

          // ----------------------------------
          // 11. Atomically deduct available funds
          // ----------------------------------

          const balanceUpdate = await tx.fundingSource.updateMany({
            where: {
              id: sourceId,
              isActive: true,
              availableBalance: {
                gte: amount
              }
            },

            data: {
              availableBalance: {
                decrement: amount
              }
            }
          });

          // Handle balance changes during concurrent requests
          if (balanceUpdate.count !== 1) {

            errors.push(
              "Funding source is inactive or balance is insufficient at release time"
            );

            transfer = await tx.transfer.update({
              where: { id: transfer.id },

              data: {
                status: "REJECTED",
                rejectionReason: errors.join("; "),
                validationErrors: errors,
                checkedAt: new Date()
              }
            });

            return {
              accepted: false,
              status: "REJECTED",
              transfer,
              errors
            };
          }

          // ----------------------------------
          // 12. Every check passed: RELEASE
          // ----------------------------------

          transfer = await tx.transfer.update({
            where: { id: transfer.id },

            data: {
              status: "RELEASED",
              rejectionReason: null,
              validationErrors: [],
              checkedAt: new Date(),
              releasedAt: new Date()
            }
          });

          // Create and process the matching schedule within this serializable
          // transaction. A schedule failure therefore rolls back the release
          // and balance deduction as well.
          const disbursementResult = await disbursementService.createAndProcessReleasedTransferInTransaction(
            tx,
            transfer
          );

          return {
            accepted: true,
            status: "RELEASED",
            transfer: disbursementResult.transfer,
            disbursement: disbursementResult.disbursement,
            errors: []
          };
        },
        {
              maxWait: 10000,
              timeout: 20000
      ,
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable
        }
      );

      return result;

    } catch (error) {

      // Retry database serialization conflicts
      if (error.code === "P2034" && attempt < 2) {
        continue;
      }

      throw error;
    }
  }
}

// Export service
module.exports = {
  validateAndReleaseTransfer
};
