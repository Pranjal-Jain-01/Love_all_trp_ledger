/**
 * Receipt generation and verification for the simulated private ledger.
 * Verification uses the locally configured public keys, never keys supplied
 * by a receipt. Private salts and signing keys are never included in receipts.
 */

const { getPrivateLedgerDb, getBlock, getBlockEvents, verifyBlockHash, verifyBlockChain } = require('./block.service');
const { getEventById, getEventVerificationData } = require('./eventRepository');
const { getDatabase } = require('./database');
const fundingProvenanceStore = require('./mealRecordFundingProvenance.service');
const { verifyEventHash } = require('./eventHash.service');
const { generateProofFromBlock, verifyMerkleProofAgainstRoot } = require('./merkleProof.service');
const signatures = require('./signature.service');
const VERIFICATION_NOTE = 'Prototype only. A valid receipt proves inclusion of this simulated commitment; it does not independently verify real-world activity or spending.';

function fail(checks, reason) {
  return { valid: false, verified: false, reason, checks };
}

function sameJson(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function publicSignature(record) {
  if (!record) return null;
  return {
    role: record.signer_role,
    fingerprint: record.key_fingerprint,
    algorithm: record.algorithm,
    signedBlockHash: record.signed_block_hash,
    signature: record.signature,
    signedAt: record.signed_at
  };
}

function blockView(block, blockHashValid) {
  return {
    blockNumber: block.block_number,
    blockVersion: block.block_version,
    createdAt: block.created_at,
    eventCount: block.event_count,
    merkleRoot: block.merkle_root,
    previousBlockHash: block.previous_block_hash,
    blockHash: block.block_hash,
    hashAlgorithm: block.hash_algorithm,
    pairingRule: block.pairing_rule,
    blockHashValid
  };
}

function verifyFundingProvenance(eventId, canonicalEvent, receiptEvent) {
  const hasReference = Object.prototype.hasOwnProperty.call(canonicalEvent || {}, 'fundingProvenanceReference');
  const hasHash = Object.prototype.hasOwnProperty.call(canonicalEvent || {}, 'fundingProvenanceHash');
  if (!hasReference && !hasHash) {
    return !Object.prototype.hasOwnProperty.call(receiptEvent || {}, 'fundingProvenanceReference') &&
      !Object.prototype.hasOwnProperty.call(receiptEvent || {}, 'fundingProvenanceHash');
  }
  if (!hasReference || !hasHash ||
      receiptEvent?.fundingProvenanceReference !== canonicalEvent.fundingProvenanceReference ||
      receiptEvent?.fundingProvenanceHash !== canonicalEvent.fundingProvenanceHash) {
    return false;
  }

  const eventDb = getDatabase();
  const stored = fundingProvenanceStore.getFundingProvenanceByReference(
    eventDb,
    canonicalEvent.fundingProvenanceReference
  );
  if (!stored || !stored.hashValid || stored.provenanceHash !== canonicalEvent.fundingProvenanceHash) return false;

  const commitment = eventDb.prepare(
    'SELECT event_id, commitment_state FROM meal_record_ledger_commitments WHERE record_id = ?'
  ).get(stored.recordId);
  return commitment?.event_id === eventId && commitment.commitment_state === 'committed';
}

function receiptData(eventId) {
  const ledgerDb = getPrivateLedgerDb();
  const membership = ledgerDb.prepare(
    'SELECT block_number FROM ledger_block_events WHERE event_id = ?'
  ).get(eventId);
  if (!membership) return null;

  const event = getEventById(eventId);
  const block = getBlock(membership.block_number);
  if (!event || !block) return null;

  const blockEvents = getBlockEvents(block.block_number);
  const proof = generateProofFromBlock(eventId, block.block_number, ledgerDb);
  const hashCheck = verifyBlockHash(block.block_number);
  const records = signatures.getBlockSignatures(block.block_number);

  return {
    receiptId: `RCPT-${eventId}-b${block.block_number}`,
    eventId,
    simulated: true,
    event,
    block: blockView(block, hashCheck.valid),
    eventsInBlock: blockEvents.map(row => ({
      eventId: row.event_id,
      eventHash: row.event_hash,
      leafIndex: row.leaf_index
    })),
    proof,
    signatures: {
      foundation: publicSignature(records.find(row => row.signer_role === signatures.SIGNER_ROLES.FOUNDATION)),
      witness: publicSignature(records.find(row => row.signer_role === signatures.SIGNER_ROLES.INDEPENDENT_WITNESS))
    }
  };
}

function verifyReceiptCore(receipt) {
  const checks = {
    receiptShapeValid: false,
    eventCommitmentValid: false,
    merkleInclusionValid: false,
    blockHashValid: false,
    chainIntegrityValid: false,
    finalBlock: false,
    foundationSignatureValid: false,
    witnessSignatureValid: false,
    differentSignerFingerprints: false,
    fundingProvenanceValid: false,
    receiptFieldsMatchLedger: false
  };

  try {
    if (!receipt || typeof receipt !== 'object' || Array.isArray(receipt) ||
        typeof receipt.eventId !== 'string' || !Number.isSafeInteger(receipt.block?.blockNumber)) {
      return fail(checks, 'Receipt is malformed');
    }
    checks.receiptShapeValid = true;

    const authoritative = receiptData(receipt.eventId);
    if (!authoritative || authoritative.block.blockNumber !== receipt.block.blockNumber) {
      return fail(checks, 'Receipt event or block was not found in the ledger');
    }

    const eventData = getEventVerificationData(receipt.eventId);
    const parsedEvent = eventData ? JSON.parse(eventData.canonicalEvent) : null;
    checks.eventCommitmentValid = !!(
      eventData && parsedEvent?.simulated === true &&
      verifyEventHash(eventData.canonicalEvent, eventData.salt, eventData.hash) &&
      authoritative.proof.eventHash === eventData.hash
    );
    checks.fundingProvenanceValid = verifyFundingProvenance(receipt.eventId, parsedEvent, receipt.event);

    const block = getBlock(receipt.block.blockNumber);
    const membership = getBlockEvents(receipt.block.blockNumber).find(row => row.event_id === receipt.eventId);
    const proofCheck = membership && receipt.proof &&
      receipt.proof.eventId === receipt.eventId &&
      receipt.proof.blockNumber === receipt.block.blockNumber &&
      receipt.proof.eventHash === membership.event_hash
      ? verifyMerkleProofAgainstRoot(receipt.proof, block.merkle_root)
      : { valid: false, reason: 'Receipt proof does not identify the stored event membership' };
    checks.merkleInclusionValid = !!proofCheck?.valid;

    const hashCheck = verifyBlockHash(receipt.block.blockNumber);
    checks.blockHashValid = !!hashCheck.valid;
    checks.chainIntegrityValid = !!verifyBlockChain().valid;
    checks.finalBlock = block.status === signatures.BLOCK_STATUS.FINAL;

    let foundation;
    let witness;
    try {
      foundation = signatures.verifyFoundationSignatureReadOnly(receipt.block.blockNumber);
    } catch (error) {
      foundation = { valid: false, reason: 'Trusted Foundation public key is unavailable or unsafe' };
    }
    try {
      witness = signatures.verifyWitnessSignatureReadOnly(receipt.block.blockNumber);
    } catch (error) {
      witness = { valid: false, reason: 'Trusted witness public key is unavailable or unsafe' };
    }
    checks.foundationSignatureValid = !!foundation.valid;
    checks.witnessSignatureValid = !!witness.valid;
    checks.differentSignerFingerprints = !!(
      foundation.fingerprint && witness.fingerprint && foundation.fingerprint !== witness.fingerprint
    );

    // Require every client-carried field to match the current authoritative
    // ledger view. This catches altered event, block, proof, membership, or
    // signature fields instead of silently verifying only a subset.
    const { verified, verification, ...receiptContent } = receipt;
    checks.receiptFieldsMatchLedger = verified === true && sameJson(receiptContent, {
      ...authoritative,
      verificationNote: VERIFICATION_NOTE
    });

    const valid = Object.values(checks).every(Boolean);
    return {
      valid,
      verified: valid,
      reason: valid ? 'Receipt verified against the current simulated ledger' : 'One or more receipt verification checks failed',
      checks,
      failures: Object.entries(checks).filter(([, passed]) => !passed).map(([check]) => check)
    };
  } catch (error) {
    // Corrupt database material or malformed cryptographic input is a failed
    // verification, not an exception detail to expose through the API.
    return fail(checks, 'Receipt verification could not complete safely');
  }
}

function verifyReceipt(receipt) {
  const result = verifyReceiptCore(receipt);
  if (!receipt || !Object.prototype.hasOwnProperty.call(receipt, 'verification')) return result;
  if (sameJson(receipt.verification, result)) return result;
  return {
    ...result,
    valid: false,
    verified: false,
    reason: 'Receipt verification metadata was altered',
    failures: [...(result.failures || []), 'receiptVerificationMetadataMatches']
  };
}

function buildReceipt(eventId) {
  const data = receiptData(eventId);
  if (!data) return null;
  const receipt = {
    ...data,
    verified: true,
    verificationNote: VERIFICATION_NOTE
  };
  const verification = verifyReceiptCore(receipt);
  return { ...receipt, verified: verification.verified, verification };
}

module.exports = { buildReceipt, verifyReceipt };
