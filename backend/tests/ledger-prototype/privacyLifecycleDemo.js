const crypto = require('crypto');
const path = require('path');
const ordinaryDatabase = require('../../src/ledger-prototype/database');
const blockService = require('../../src/ledger-prototype/block.service');
const signatureService = require('../../src/ledger-prototype/signature.service');
const keyStore = require('../../src/ledger-prototype/generateKeys');
const { buildMerkleTree } = require('../../src/ledger-prototype/merkleTree.service');
const {
  generateProofFromBlock,
  verifyMerkleProofAgainstRoot
} = require('../../src/ledger-prototype/merkleProof.service');
const { generateEventHash, saltToHex, verifyEventHash, hexToSalt } = require('../../src/ledger-prototype/eventHash.service');
const {
  EVENT_REVISIONS,
  createLifecycleEvent,
  eventIdForRevision,
  canonicalizeLifecycleEvent,
  parseCanonicalLifecycleEvent
} = require('../../src/ledger-prototype/privacyLifecycleCanonicalizer');

const ORIGINAL_DETAILS = Object.freeze({
  contactName: 'Synthetic Original Contact',
  contactEmail: 'original@example.invalid',
  contactPhone: '+1-555-0101',
  organization: 'Synthetic Organization Original'
});
const CORRECTED_DETAILS = Object.freeze({
  contactName: 'Synthetic Corrected Contact',
  contactEmail: 'corrected@example.invalid',
  contactPhone: '+1-555-0102',
  organization: 'Synthetic Organization Corrected'
});

function assertIsolatedEnvironment() {
  ordinaryDatabase.assertSafeToResetDatabase();
  blockService.assertSafeToResetDatabase();
  const ordinaryRoot = path.dirname(path.resolve(ordinaryDatabase.getDatabasePath()));
  const ledgerRoot = path.dirname(path.resolve(blockService.getPrivateLedgerPath()));
  const expectedKeys = path.join(ordinaryRoot, 'signing-keys');
  if (ordinaryRoot !== ledgerRoot || path.resolve(keyStore.keysDir) !== path.resolve(expectedKeys)) {
    throw new Error('Privacy lifecycle demo requires its isolated databases and signing keys');
  }
}

class LifecyclePartialStateError extends Error {
  constructor(event, cause, ordinaryDb, ledgerDb) {
    super(`Lifecycle transition ${event.eventType} revision ${event.revision} did not complete consistently`);
    this.name = 'LifecyclePartialStateError';
    this.cause = cause;
    this.lifecycleUuid = event.lifecycleUuid;
    this.eventId = event.eventId;
    this.eventType = event.eventType;
    this.revision = event.revision;
    const eventRow = ordinaryDb.prepare(
      'SELECT event_id FROM privacy_lifecycle_events WHERE event_id = ?'
    ).get(event.eventId);
    const membership = ledgerDb.prepare(
      'SELECT block_number, event_hash FROM ledger_block_events WHERE event_id = ?'
    ).get(event.eventId);
    const signerRoles = membership ? ledgerDb.prepare(
      'SELECT signer_role FROM block_signatures WHERE block_number = ?'
    ).all(membership.block_number).map(row => row.signer_role) : [];
    this.partialState = {
      ordinaryEventStored: !!eventRow,
      ordinaryRecordState: readRecordState(ordinaryDb, event.lifecycleUuid),
      ledgerCommitmentStored: !!membership,
      ledgerBlockNumber: membership ? membership.block_number : null,
      foundationSignatureStored: signerRoles.includes(signatureService.SIGNER_ROLES.FOUNDATION),
      witnessSignatureStored: signerRoles.includes(signatureService.SIGNER_ROLES.INDEPENDENT_WITNESS),
      ledgerHashMatches: membership ? membership.event_hash === ordinaryDb.prepare(
        'SELECT event_hash FROM privacy_lifecycle_events WHERE event_id = ?'
      ).get(event.eventId).event_hash : null
    };
  }
}

function initializeDemoTables() {
  assertIsolatedEnvironment();
  const database = ordinaryDatabase.getDatabase();
  database.exec(`
    CREATE TABLE IF NOT EXISTS privacy_demo_records (
      lifecycle_uuid TEXT PRIMARY KEY,
      record_id TEXT NOT NULL UNIQUE,
      personal_details TEXT,
      simulated INTEGER NOT NULL CHECK (simulated = 1)
    );
    CREATE TABLE IF NOT EXISTS privacy_lifecycle_events (
      event_id TEXT PRIMARY KEY,
      lifecycle_uuid TEXT NOT NULL,
      event_type TEXT NOT NULL,
      revision INTEGER NOT NULL,
      simulated INTEGER NOT NULL CHECK (simulated = 1),
      canonical_event TEXT NOT NULL,
      salt TEXT NOT NULL,
      event_hash TEXT NOT NULL,
      UNIQUE (lifecycle_uuid, revision),
      CHECK ((event_type = 'RECORD_CREATED' AND revision = 1) OR
             (event_type = 'PERSONAL_DETAILS_CORRECTED' AND revision = 2) OR
             (event_type = 'PERSONAL_DETAILS_ERASED' AND revision = 3))
    );
  `);
  blockService.initializePrivateLedger();
  signatureService.initializeSignatureTable();
}

function validateEventId(eventId) {
  if (typeof eventId !== 'string') throw new Error('Lifecycle event ID is invalid');
  const match = /^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}):([1-3])$/i.exec(eventId);
  if (!match || eventIdForRevision(match[1], Number(match[2])) !== eventId) {
    throw new Error('Lifecycle event ID is invalid');
  }
  return { lifecycleUuid: match[1], revision: Number(match[2]) };
}

function validateStoredLifecycleEvent(database, eventId) {
  const requested = validateEventId(eventId);
  const row = database.prepare(`
    SELECT event_id, lifecycle_uuid, event_type, revision, simulated,
           canonical_event, salt, event_hash
    FROM privacy_lifecycle_events WHERE event_id = ?
  `).get(eventId);
  if (!row) throw new Error('Lifecycle event does not exist in the ordinary database');

  const event = parseCanonicalLifecycleEvent(row.canonical_event);
  if (event.eventId !== eventId || event.lifecycleUuid !== requested.lifecycleUuid ||
      event.revision !== requested.revision || row.event_id !== event.eventId ||
      row.lifecycle_uuid !== event.lifecycleUuid || row.event_type !== event.eventType ||
      row.revision !== event.revision || row.simulated !== 1) {
    throw new Error('Lifecycle event canonical payload and indexed fields are inconsistent');
  }
  if (!/^[0-9a-f]{64}$/i.test(row.salt) || !/^[0-9a-f]{64}$/i.test(row.event_hash) ||
      !verifyEventHash(row.canonical_event, hexToSalt(row.salt), row.event_hash)) {
    throw new Error('Stored lifecycle event hash is invalid');
  }

  const record = database.prepare(
    'SELECT record_id, simulated FROM privacy_demo_records WHERE lifecycle_uuid = ?'
  ).get(event.lifecycleUuid);
  if (!record || record.simulated !== 1 || record.record_id === event.eventId ||
      record.record_id === event.lifecycleUuid || row.canonical_event.includes(record.record_id)) {
    throw new Error('Lifecycle event references inconsistent or identifying record metadata');
  }
  return { ...row, lifecycleEvent: event, recordId: record.record_id };
}

function validateLifecycleConsistency(database, lifecycleUuid, expectedRecordId) {
  eventIdForRevision(lifecycleUuid, 1);
  const rows = database.prepare(`
    SELECT event_id, revision FROM privacy_lifecycle_events
    WHERE lifecycle_uuid = ? ORDER BY revision
  `).all(lifecycleUuid);
  const record = database.prepare(`
    SELECT record_id, personal_details, simulated FROM privacy_demo_records
    WHERE lifecycle_uuid = ?
  `).get(lifecycleUuid);

  if (rows.length > 3 || rows.some((row, index) => row.revision !== index + 1 ||
      row.event_id !== eventIdForRevision(lifecycleUuid, index + 1))) {
    throw new Error('Lifecycle event sequence is inconsistent');
  }
  for (const row of rows) validateStoredLifecycleEvent(database, row.event_id);

  if (rows.length === 0) {
    if (record) throw new Error('Lifecycle record exists without its creation event');
    return { revision: 0, record: null };
  }
  if (!record || record.simulated !== 1 ||
      (expectedRecordId !== undefined && record.record_id !== expectedRecordId)) {
    throw new Error('Lifecycle record and event sequence are inconsistent');
  }

  const expectedDetails = rows.length === 1 ? JSON.stringify(ORIGINAL_DETAILS) :
    rows.length === 2 ? JSON.stringify(CORRECTED_DETAILS) : null;
  if (record.personal_details !== expectedDetails) {
    throw new Error('Lifecycle record and event sequence are inconsistent');
  }
  return { revision: rows.length, record };
}

function insertLifecycleEvent(database, event) {
  const canonicalEvent = canonicalizeLifecycleEvent(event);
  const existing = database.prepare(
    'SELECT event_id FROM privacy_lifecycle_events WHERE event_id = ?'
  ).get(event.eventId);
  if (existing) {
    const row = validateStoredLifecycleEvent(database, event.eventId);
    if (row.canonical_event !== canonicalEvent || row.event_type !== event.eventType ||
        row.revision !== event.revision || row.lifecycle_uuid !== event.lifecycleUuid) {
      throw new Error('Existing lifecycle event does not match the requested canonical event');
    }
    return row;
  }

  const { salt, hash } = generateEventHash(canonicalEvent);
  database.prepare(`
    INSERT INTO privacy_lifecycle_events
      (event_id, lifecycle_uuid, event_type, revision, simulated, canonical_event, salt, event_hash)
    VALUES (?, ?, ?, ?, 1, ?, ?, ?)
  `).run(event.eventId, event.lifecycleUuid, event.eventType, event.revision,
    canonicalEvent, saltToHex(salt), hash);
  return validateStoredLifecycleEvent(database, event.eventId);
}

function verifyPersistedLifecycleBlock(ledgerDb, eventRow, blockNumber) {
  const block = blockService.getBlock(blockNumber);
  if (!block) throw new Error('Lifecycle ledger block is missing');
  const memberships = ledgerDb.prepare(`
    SELECT block_number, event_id, event_hash, leaf_index
    FROM ledger_block_events WHERE block_number = ? ORDER BY leaf_index
  `).all(blockNumber);
  const countMatches = memberships.length === block.event_count;
  const eventIds = memberships.map(row => row.event_id);
  const leafIndexes = memberships.map(row => row.leaf_index);
  const membershipOrderValid = new Set(eventIds).size === eventIds.length &&
    new Set(leafIndexes).size === leafIndexes.length &&
    leafIndexes.every((index, position) => index === position);
  if (!countMatches) {
    throw new Error('Lifecycle block event count does not match persisted memberships');
  }
  if (!membershipOrderValid) {
    throw new Error('Lifecycle block contains duplicate or inconsistent memberships');
  }
  const targetMemberships = memberships.filter(row => row.event_id === eventRow.event_id);
  const targetMembershipValid = targetMemberships.length === 1 &&
    targetMemberships[0].event_hash === eventRow.event_hash;
  const membershipValid = countMatches && membershipOrderValid && targetMembershipValid;
  if (!targetMembershipValid) {
    throw new Error('Lifecycle ledger membership does not match the stored event');
  }

  const proof = generateProofFromBlock(eventRow.event_id, blockNumber, ledgerDb);
  const proofCheck = verifyMerkleProofAgainstRoot(proof, block.merkle_root);
  const merkleValid = proofCheck.valid && proof.leafCount === block.event_count;
  if (!merkleValid) {
    throw new Error('Lifecycle Merkle proof does not match persisted block memberships');
  }
  const blockHashValid = blockService.verifyBlockHash(blockNumber).valid;
  if (!blockHashValid) {
    throw new Error('Lifecycle block hash is invalid');
  }
  const chainValid = blockService.verifyBlockChain().valid;
  if (!chainValid) {
    throw new Error('Lifecycle block chain is invalid');
  }
  return { proof, membershipValid, merkleValid, blockHashValid, chainValid };
}

function appendLifecycleCommitment(eventId) {
  if (arguments.length !== 1) throw new Error('Append accepts only a validated lifecycle event ID');
  if (typeof eventId !== 'string') throw new Error('Append accepts only a validated lifecycle event ID');
  assertIsolatedEnvironment();
  const database = ordinaryDatabase.getDatabase();
  const eventRow = validateStoredLifecycleEvent(database, eventId);
  validateLifecycleConsistency(database, eventRow.lifecycle_uuid, eventRow.recordId);
  const ledgerDb = blockService.getPrivateLedgerDb();
  const existing = ledgerDb.prepare(`
    SELECT block_number, event_id, event_hash, leaf_index
    FROM ledger_block_events WHERE event_id = ?
  `).all(eventRow.event_id);
  if (existing.length > 1) throw new Error('Duplicate lifecycle ledger memberships exist');
  if (existing.length === 1) {
    const membership = existing[0];
    if (membership && membership.event_hash !== eventRow.event_hash) {
      throw new Error('Existing ledger membership hash differs from the ordinary lifecycle event');
    }
    if (membership) {
      verifyPersistedLifecycleBlock(ledgerDb, eventRow, membership.block_number);
      return { blockNumber: membership.block_number, created: false };
    }
  }

  const currentBlocks = ledgerDb.prepare('SELECT COUNT(*) AS count FROM ledger_blocks').get().count;
  if (currentBlocks > 0 && !blockService.verifyBlockChain().valid) {
    throw new Error('Existing lifecycle block chain is invalid');
  }
  const lastBlock = ledgerDb.prepare(
    'SELECT block_number, block_hash FROM ledger_blocks ORDER BY block_number DESC LIMIT 1'
  ).get();
  const blockNumber = lastBlock ? lastBlock.block_number + 1 : 1;
  const previousBlockHash = lastBlock ? lastBlock.block_hash : blockService.GENESIS_PREVIOUS_HASH;
  const event = {
    eventId: eventRow.event_id,
    eventHash: eventRow.event_hash,
    sequenceNumber: eventRow.revision
  };
  const merkleTree = buildMerkleTree([event]);
  const createdAt = new Date().toISOString();
  const header = {
    blockNumber,
    blockVersion: blockService.BLOCK_VERSION,
    createdAt,
    eventCount: 1,
    merkleRoot: merkleTree.merkleRoot,
    previousBlockHash,
    hashAlgorithm: 'SHA-256',
    pairingRule: blockService.PAIRING_RULE
  };
  const blockHash = blockService.computeBlockHash(header);
  const insert = ledgerDb.transaction(() => {
    ledgerDb.prepare(`
      INSERT INTO ledger_blocks
        (block_number, block_version, created_at, event_count, merkle_root,
         previous_block_hash, block_hash, hash_algorithm, pairing_rule)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      header.blockNumber, header.blockVersion, header.createdAt, header.eventCount,
      header.merkleRoot, header.previousBlockHash, blockHash,
      header.hashAlgorithm, header.pairingRule
    );
    ledgerDb.prepare(`
      INSERT INTO ledger_block_events (block_number, event_id, event_hash, leaf_index)
      VALUES (?, ?, ?, 0)
    `).run(blockNumber, eventRow.event_id, eventRow.event_hash);
  });
  insert();
  verifyPersistedLifecycleBlock(ledgerDb, eventRow, blockNumber);
  return { blockNumber, created: true };
}

function ensureBlockSignatures(blockNumber) {
  const signatures = signatureService.getBlockSignatures(blockNumber);
  const roles = new Set(signatures.map(signature => signature.signer_role));
  for (const [role, verifier] of [
    [signatureService.SIGNER_ROLES.FOUNDATION, signatureService.verifyFoundationSignatureReadOnly],
    [signatureService.SIGNER_ROLES.INDEPENDENT_WITNESS, signatureService.verifyWitnessSignatureReadOnly]
  ]) {
    if (roles.has(role) && !verifier(blockNumber).valid) {
      throw new Error(`Existing ${role} signature is invalid`);
    }
  }
  if (!roles.has(signatureService.SIGNER_ROLES.FOUNDATION)) signatureService.signBlockAsFoundation(blockNumber);
  if (!roles.has(signatureService.SIGNER_ROLES.INDEPENDENT_WITNESS)) signatureService.signBlockAsWitness(blockNumber);
  if (!signatureService.verifyFoundationSignatureReadOnly(blockNumber).valid ||
      !signatureService.verifyWitnessSignatureReadOnly(blockNumber).valid) {
    throw new Error('Lifecycle block signatures did not verify after signing');
  }
}

function readRecordState(database, lifecycleUuid) {
  const row = database.prepare(
    'SELECT personal_details FROM privacy_demo_records WHERE lifecycle_uuid = ?'
  ).get(lifecycleUuid);
  if (!row) return 'MISSING';
  if (row.personal_details === null) return 'ERASED';
  if (row.personal_details === JSON.stringify(ORIGINAL_DETAILS)) return 'CREATED';
  if (row.personal_details === JSON.stringify(CORRECTED_DETAILS)) return 'CORRECTED';
  return 'INCONSISTENT';
}

function snapshotRevisionOne(database, ledgerDb, eventId) {
  const event = database.prepare(
    'SELECT * FROM privacy_lifecycle_events WHERE event_id = ?'
  ).get(eventId);
  const membership = ledgerDb.prepare(
    'SELECT * FROM ledger_block_events WHERE event_id = ?'
  ).get(eventId);
  const block = membership && ledgerDb.prepare(
    'SELECT * FROM ledger_blocks WHERE block_number = ?'
  ).get(membership.block_number);
  const signatures = membership && ledgerDb.prepare(
    'SELECT * FROM block_signatures WHERE block_number = ? ORDER BY signer_role'
  ).all(membership.block_number);
  if (!event || !membership || !block) throw new Error('Revision 1 snapshot is incomplete');
  return {
    event: { ...event },
    membership: { ...membership },
    block: { ...block },
    signatures: signatures.map(signature => ({ ...signature }))
  };
}

function appendAndSign(eventId, options) {
  const result = appendLifecycleCommitment(eventId);
  const blockNumber = result.blockNumber;
  if (!Number.isInteger(blockNumber)) throw new Error('Ledger appender did not return a block number');
  if (options.afterLedgerAppend) options.afterLedgerAppend({ eventId, blockNumber });
  ensureBlockSignatures(blockNumber);
  return { blockNumber, created: result.created === true };
}

function transitionRevision(database, lifecycleUuid, recordId, event, details) {
  const existing = database.prepare(
    'SELECT event_id FROM privacy_lifecycle_events WHERE event_id = ?'
  ).get(event.eventId);
  const record = database.prepare(
    'SELECT lifecycle_uuid, record_id, personal_details, simulated FROM privacy_demo_records WHERE lifecycle_uuid = ?'
  ).get(lifecycleUuid);
  const transaction = database.transaction(() => {
    if (event.revision === 1) {
      if (!record) {
        database.prepare(`
          INSERT INTO privacy_demo_records (lifecycle_uuid, record_id, personal_details, simulated)
          VALUES (?, ?, ?, 1)
        `).run(lifecycleUuid, recordId, JSON.stringify(details));
      } else if (record.record_id !== recordId || record.simulated !== 1) {
        throw new Error('Existing demo record does not match this lifecycle');
      }
    } else {
      if (!record || record.record_id !== recordId || record.simulated !== 1) {
        throw new Error('Demo record is missing or inconsistent with this lifecycle');
      }
      if (!existing) {
        const priorEventCount = database.prepare(
          'SELECT COUNT(*) AS count FROM privacy_lifecycle_events WHERE lifecycle_uuid = ?'
        ).get(lifecycleUuid).count;
        if (priorEventCount !== event.revision - 1) {
          throw new Error('Lifecycle event revision is out of sequence');
        }
        const expectedState = event.revision === 2 ? JSON.stringify(ORIGINAL_DETAILS) : JSON.stringify(CORRECTED_DETAILS);
        if (record.personal_details !== expectedState) {
          throw new Error('Demo record state does not match the next lifecycle revision');
        }
        database.prepare('UPDATE privacy_demo_records SET personal_details = ? WHERE lifecycle_uuid = ?')
          .run(details === null ? null : JSON.stringify(details), lifecycleUuid);
      }
    }
    return insertLifecycleEvent(database, event);
  });
  return transaction();
}

function runLifecycle(lifecycleUuid, recordId, options = {}) {
  initializeDemoTables();
  const database = ordinaryDatabase.getDatabase();
  const ledgerDb = blockService.getPrivateLedgerDb();
  validateLifecycleConsistency(database, lifecycleUuid, recordId);
  const events = [
    createLifecycleEvent(lifecycleUuid, 'RECORD_CREATED', EVENT_REVISIONS.RECORD_CREATED),
    createLifecycleEvent(lifecycleUuid, 'PERSONAL_DETAILS_CORRECTED', EVENT_REVISIONS.PERSONAL_DETAILS_CORRECTED),
    createLifecycleEvent(lifecycleUuid, 'PERSONAL_DETAILS_ERASED', EVENT_REVISIONS.PERSONAL_DETAILS_ERASED)
  ];
  let revisionOneSnapshot = null;
  const committedBlocks = [];

  for (const event of events) {
    try {
      const details = event.revision === 1 ? ORIGINAL_DETAILS :
        event.revision === 2 ? CORRECTED_DETAILS : null;
      const eventRow = transitionRevision(database, lifecycleUuid, recordId, event, details);
      if (options.onOrdinaryTransition) {
        options.onOrdinaryTransition({ eventId: event.eventId, eventType: event.eventType, revision: event.revision });
      }
      const ledger = appendAndSign(eventRow.event_id, options);
      committedBlocks.push({ eventId: event.eventId, blockNumber: ledger.blockNumber });
      if (event.revision === 1) revisionOneSnapshot = snapshotRevisionOne(database, ledgerDb, event.eventId);
    } catch (error) {
      throw new LifecyclePartialStateError(event, error, database, ledgerDb);
    }
  }

  return {
    lifecycleUuid,
    recordId,
    committedBlocks,
    revisionOneSnapshot,
    finalRecordState: readRecordState(database, lifecycleUuid)
  };
}

function runPrivacyLifecycleDemo(options = {}) {
  const lifecycleUuid = crypto.randomUUID();
  const recordId = `PRIVACY-DEMO-${crypto.randomUUID()}`;
  return runLifecycle(lifecycleUuid, recordId, options);
}

function resumePrivacyLifecycleDemo(lifecycleUuid, options = {}) {
  initializeDemoTables();
  const database = ordinaryDatabase.getDatabase();
  const firstEventId = createLifecycleEvent(lifecycleUuid, 'RECORD_CREATED', 1).eventId;
  const initialEvent = database.prepare(
    'SELECT canonical_event FROM privacy_lifecycle_events WHERE event_id = ?'
  ).get(firstEventId);
  const record = database.prepare(
    'SELECT record_id FROM privacy_demo_records WHERE lifecycle_uuid = ?'
  ).get(lifecycleUuid);
  if (!initialEvent || !record || parseCanonicalLifecycleEvent(initialEvent.canonical_event).lifecycleUuid !== lifecycleUuid) {
    throw new Error('Cannot resume a lifecycle that was not created in this isolated database');
  }
  return runLifecycle(lifecycleUuid, record.record_id, options);
}

function verifyLifecycleEvent(eventId) {
  assertIsolatedEnvironment();
  const database = ordinaryDatabase.getDatabase();
  const ledgerDb = blockService.getPrivateLedgerDb();
  const row = validateStoredLifecycleEvent(database, eventId);
  const event = row.lifecycleEvent;
  const hashValid = /^[0-9a-f]{64}$/i.test(row.salt) && /^[0-9a-f]{64}$/i.test(row.event_hash) &&
    verifyEventHash(row.canonical_event, hexToSalt(row.salt), row.event_hash);
  if (!hashValid) throw new Error('Stored lifecycle event hash is invalid');
  validateLifecycleConsistency(database, event.lifecycleUuid, row.recordId);
  const memberships = ledgerDb.prepare(
    'SELECT block_number, event_id, event_hash, leaf_index FROM ledger_block_events WHERE event_id = ?'
  ).all(eventId);
  if (memberships.length !== 1) throw new Error('Lifecycle event must have exactly one ledger membership');
  const membership = memberships[0];
  const persistedBlock = verifyPersistedLifecycleBlock(ledgerDb, row, membership.block_number);
  const foundationValid = signatureService.verifyFoundationSignatureReadOnly(membership.block_number).valid;
  const witnessValid = signatureService.verifyWitnessSignatureReadOnly(membership.block_number).valid;
  const valid = hashValid && persistedBlock.membershipValid && persistedBlock.merkleValid &&
    persistedBlock.blockHashValid && persistedBlock.chainValid && foundationValid && witnessValid;
  return {
    eventId,
    eventType: event.eventType,
    revision: event.revision,
    hashValid,
    membershipValid: persistedBlock.membershipValid,
    merkleValid: persistedBlock.merkleValid,
    blockHashValid: persistedBlock.blockHashValid,
    chainValid: persistedBlock.chainValid,
    proof: persistedBlock.proof,
    foundationSignatureValid: foundationValid,
    witnessSignatureValid: witnessValid,
    valid
  };
}

module.exports = {
  LifecyclePartialStateError,
  initializeDemoTables,
  appendLifecycleCommitment,
  runPrivacyLifecycleDemo,
  resumePrivacyLifecycleDemo,
  verifyLifecycleEvent,
  verifyPersistedLifecycleBlock,
  readRecordState
};
