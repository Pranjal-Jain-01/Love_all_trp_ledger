const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const request = require('supertest');
const { createIsolatedDatabases } = require('./isolatedDatabases');
const database = require('../../src/ledger-prototype/database');
const blocks = require('../../src/ledger-prototype/block.service');
const signatureService = require('../../src/ledger-prototype/signature.service');
const keyStore = require('../../src/ledger-prototype/generateKeys');
const { generateKeyPair } = keyStore;
const { buildMerkleTree } = require('../../src/ledger-prototype/merkleTree.service');
const { generateEventHash, verifyEventHash, hexToSalt } = require('../../src/ledger-prototype/eventHash.service');
const { initializeMealRecordsTable } = require('../../src/ledger-prototype/seedMealRecords');
const {
  createLifecycleEvent,
  canonicalizeLifecycleEvent
} = require('../../src/ledger-prototype/privacyLifecycleCanonicalizer');
const {
  LifecyclePartialStateError,
  appendLifecycleCommitment,
  runPrivacyLifecycleDemo,
  resumePrivacyLifecycleDemo,
  verifyLifecycleEvent,
  verifyPersistedLifecycleBlock,
  readRecordState
} = require('./privacyLifecycleDemo');

const ROUTER_PATH = '../../src/routes/prototype-ledger.routes';
let isolated;

function ordinaryDb() {
  return database.getDatabase();
}

function ledgerDb() {
  return blocks.getPrivateLedgerDb();
}

function stableSnapshot(value) {
  return JSON.stringify(value);
}

function stringsAreAbsent(serializedValue, candidates) {
  return candidates.every(candidate => !serializedValue.includes(candidate));
}

beforeEach(() => {
  isolated = createIsolatedDatabases();
  generateKeyPair('FOUNDATION');
  generateKeyPair('INDEPENDENT_WITNESS');
});

afterEach(() => {
  if (isolated) {
    isolated.closeAndRemove();
    isolated = null;
  }
});

describe('test-only correction and erasure lifecycle', () => {
  test('canonicalizer enforces exact metadata, event type/revision, and simulated status', () => {
    const event = createLifecycleEvent('c08a24d2-1477-45dd-9aac-3ce67644a9e1', 'RECORD_CREATED', 1);
    const canonical = canonicalizeLifecycleEvent(event);
    expect(JSON.parse(canonical)).toEqual({
      eventId: event.eventId,
      eventType: 'RECORD_CREATED',
      lifecycleUuid: event.lifecycleUuid,
      revision: 1,
      simulated: true
    });
    expect(() => canonicalizeLifecycleEvent({ ...event, contactName: 'extra' })).toThrow(/extra fields/);
    expect(() => createLifecycleEvent(event.lifecycleUuid, 'RECORD_CREATED', 2)).toThrow(/do not match/);
    expect(() => canonicalizeLifecycleEvent({ ...event, simulated: false })).toThrow(/simulated/);
    expect(() => canonicalizeLifecycleEvent({ ...event, organisationRef: 'caller-value' })).toThrow(/extra fields/);
    expect(() => canonicalizeLifecycleEvent({ ...event, sourceRecordReference: 'caller-value' })).toThrow(/extra fields/);
  });

  test('creates, corrects, and erases details while preserving and verifying all commitments', async () => {
    const observedTransitions = [];
    const originalDetails = {
      contactName: 'Synthetic Original Contact',
      contactEmail: 'original@example.invalid',
      contactPhone: '+1-555-0101',
      organization: 'Synthetic Organization Original'
    };
    const correctedDetails = {
      contactName: 'Synthetic Corrected Contact',
      contactEmail: 'corrected@example.invalid',
      contactPhone: '+1-555-0102',
      organization: 'Synthetic Organization Corrected'
    };
    const result = runPrivacyLifecycleDemo({
      onOrdinaryTransition: ({ revision }) => {
        const row = ordinaryDb().prepare(
          'SELECT personal_details FROM privacy_demo_records'
        ).get();
        observedTransitions.push({
          revision,
          hasDetails: !!row && row.personal_details !== null,
          matchesExpected: !!row && row.personal_details === JSON.stringify(
            revision === 1 ? originalDetails : correctedDetails
          ),
          isNull: !!row && row.personal_details === null
        });
      }
    });
    const rows = ordinaryDb().prepare(`
      SELECT event_id, lifecycle_uuid, event_type, revision, simulated, canonical_event, salt, event_hash
      FROM privacy_lifecycle_events ORDER BY revision
    `).all();
    const record = ordinaryDb().prepare(
      'SELECT record_id, personal_details, simulated FROM privacy_demo_records WHERE lifecycle_uuid = ?'
    ).get(result.lifecycleUuid);
    const memberships = ledgerDb().prepare(
      'SELECT block_number, event_id, event_hash, leaf_index FROM ledger_block_events ORDER BY block_number'
    ).all();

    expect(rows.length).toBe(3);
    expect(observedTransitions.map(item => item.revision)).toEqual([1, 2, 3]);
    expect(observedTransitions[0].hasDetails && observedTransitions[0].matchesExpected).toBe(true);
    expect(observedTransitions[1].hasDetails && observedTransitions[1].matchesExpected).toBe(true);
    expect(observedTransitions[2].isNull).toBe(true);
    expect(rows.map(row => row.event_type)).toEqual([
      'RECORD_CREATED', 'PERSONAL_DETAILS_CORRECTED', 'PERSONAL_DETAILS_ERASED'
    ]);
    expect(rows.map(row => row.revision)).toEqual([1, 2, 3]);
    expect(rows.every(row => row.lifecycle_uuid === result.lifecycleUuid && row.simulated === 1)).toBe(true);
    expect(record.simulated === 1 && record.personal_details === null).toBe(true);
    expect(readRecordState(ordinaryDb(), result.lifecycleUuid)).toBe('ERASED');
    expect(memberships.length).toBe(3);
    expect(memberships.map(row => row.event_id)).toEqual(rows.map(row => row.event_id));
    expect(result.committedBlocks.length).toBe(3);

    const privateValues = [
      'Synthetic Original Contact', 'original@example.invalid', '+1-555-0101',
      'Synthetic Organization Original', 'Synthetic Corrected Contact',
      'corrected@example.invalid', '+1-555-0102', 'Synthetic Organization Corrected',
      result.recordId
    ];
    const ledgerSnapshot = stableSnapshot({
      blocks: ledgerDb().prepare('SELECT * FROM ledger_blocks ORDER BY block_number').all(),
      memberships,
      signatures: ledgerDb().prepare('SELECT * FROM block_signatures ORDER BY block_number, signer_role').all()
    });
    expect(stringsAreAbsent(ledgerSnapshot, privateValues)).toBe(true);

    const canonicalEvents = rows.map(row => JSON.parse(row.canonical_event));
    expect(canonicalEvents.every(event => {
      const keys = Object.keys(event).sort().join(',');
      return keys === 'eventId,eventType,lifecycleUuid,revision,simulated' &&
        event.lifecycleUuid === result.lifecycleUuid && event.simulated === true;
    })).toBe(true);
    expect(stringsAreAbsent(rows.map(row => row.canonical_event).join('\n'), privateValues)).toBe(true);
    expect(rows.every(row => row.salt.length === 64 && row.event_hash.length === 64)).toBe(true);

    const signaturesBeforeVerification = ledgerDb().prepare(
      'SELECT * FROM block_signatures ORDER BY block_number, signer_role'
    ).all();
    const verification = rows.map(row => verifyLifecycleEvent(row.event_id));
    const signaturesAfterVerification = ledgerDb().prepare(
      'SELECT * FROM block_signatures ORDER BY block_number, signer_role'
    ).all();
    expect(verification.length === 3 && verification.every(item => item.valid)).toBe(true);
    expect(verification.map(item => [item.hashValid, item.membershipValid, item.merkleValid,
    item.blockHashValid, item.chainValid, item.foundationSignatureValid, item.witnessSignatureValid])
      .every(checks => checks.every(Boolean))).toBe(true);
    expect(stableSnapshot(signaturesAfterVerification)).toBe(stableSnapshot(signaturesBeforeVerification));
    expect(verification.every(item => item.proof.leafCount === 1 && item.proof.eventId === item.eventId)).toBe(true);

    const originalAfter = {
      event: ordinaryDb().prepare('SELECT * FROM privacy_lifecycle_events WHERE revision = 1').get(),
      membership: ledgerDb().prepare('SELECT * FROM ledger_block_events WHERE event_id = ?').get(rows[0].event_id),
      block: ledgerDb().prepare('SELECT * FROM ledger_blocks WHERE block_number = ?').get(memberships[0].block_number),
      signatures: ledgerDb().prepare(
        'SELECT * FROM block_signatures WHERE block_number = ? ORDER BY signer_role'
      ).all(memberships[0].block_number)
    };
    expect(stableSnapshot(originalAfter)).toBe(stableSnapshot(result.revisionOneSnapshot));

    const app = express();
    app.use('/api/prototype-ledger', require(ROUTER_PATH));
    for (const row of rows) {
      const response = await request(app).get(`/api/prototype-ledger/receipt/${encodeURIComponent(row.event_id)}`);
      expect(response.status).toBe(404);
      expect(stringsAreAbsent(JSON.stringify(response.body), privateValues)).toBe(true);
    }

    initializeMealRecordsTable();
    const mealRecords = await request(app).get('/api/prototype-ledger/meal-records');
    const verifiedImpact = await request(app).get('/api/prototype-ledger/meal-records/verified-impact');
    expect(mealRecords.status === 200 && mealRecords.body.records.length === 0).toBe(true);
    expect(verifiedImpact.status === 200 && verifiedImpact.body.records.length === 0).toBe(true);
    expect(stringsAreAbsent(JSON.stringify([mealRecords.body, verifiedImpact.body]), privateValues)).toBe(true);
  });

  test('lifecycle verification returns the results of the checks it executed', () => {
    runPrivacyLifecycleDemo();
    const event = ordinaryDb().prepare(
      'SELECT event_id FROM privacy_lifecycle_events WHERE revision = 1'
    ).get();

    const verification = verifyLifecycleEvent(event.event_id);

    expect(verification).toMatchObject({
      hashValid: true,
      membershipValid: true,
      merkleValid: true,
      blockHashValid: true,
      chainValid: true,
      foundationSignatureValid: true,
      witnessSignatureValid: true,
      valid: true
    });
  });

  test('lifecycle verification does not report success when a signature check fails', () => {
    runPrivacyLifecycleDemo();
    const event = ordinaryDb().prepare(
      'SELECT event_id FROM privacy_lifecycle_events WHERE revision = 1'
    ).get();
    ledgerDb().prepare(`
      UPDATE block_signatures SET signature = ? WHERE block_number = 1 AND signer_role = ?
    `).run('0'.repeat(128), signatureService.SIGNER_ROLES.FOUNDATION);

    const verification = verifyLifecycleEvent(event.event_id);

    expect(verification.foundationSignatureValid).toBe(false);
    expect(verification.witnessSignatureValid).toBe(true);
    expect(verification.valid).toBe(false);
  });

  test('read-only signature verification requires an initialized isolated database', () => {
    expect(() => signatureService.verifyFoundationSignatureReadOnly(1))
      .toThrow(/database is not already initialized/);
    expect(fs.existsSync(isolated.privateLedgerPath)).toBe(false);
  });

  test('read-only signature verification works without changing persisted signature rows', () => {
    runPrivacyLifecycleDemo();
    const before = ledgerDb().prepare(
      'SELECT * FROM block_signatures ORDER BY block_number, signer_role'
    ).all();

    const result = signatureService.verifyFoundationSignatureReadOnly(1);
    const after = ledgerDb().prepare(
      'SELECT * FROM block_signatures ORDER BY block_number, signer_role'
    ).all();

    expect(result.valid).toBe(true);
    expect(stableSnapshot(after)).toBe(stableSnapshot(before));
  });

  test('read-only signature verification does not recreate a missing key directory', () => {
    runPrivacyLifecycleDemo();
    const keysDirectory = path.join(isolated.root, 'signing-keys');
    fs.rmSync(keysDirectory, { recursive: true, force: false });

    expect(() => signatureService.verifyFoundationSignatureReadOnly(1))
      .toThrow(/does not exist|key directory is not already available/);
    expect(fs.existsSync(keysDirectory)).toBe(false);
  });

  test('read-only signature verification does not regenerate a missing public key', () => {
    runPrivacyLifecycleDemo();
    const publicKeyPath = path.join(isolated.root, 'signing-keys', 'foundation-public.pem');
    fs.unlinkSync(publicKeyPath);

    expect(() => signatureService.verifyFoundationSignatureReadOnly(1))
      .toThrow(/public key is not already available/);
    expect(fs.existsSync(publicKeyPath)).toBe(false);
  });

  test('persisted block proof reconstruction uses all memberships and rejects corrupted membership data', () => {
    runPrivacyLifecycleDemo();
    const fixtures = [1, 2].map(index => {
      const event = createLifecycleEvent(crypto.randomUUID(), 'RECORD_CREATED', 1);
      const canonicalEvent = canonicalizeLifecycleEvent(event);
      const hashData = generateEventHash(canonicalEvent);
      ordinaryDb().prepare(`
        INSERT INTO privacy_demo_records (lifecycle_uuid, record_id, personal_details, simulated)
        VALUES (?, ?, ?, 1)
      `).run(event.lifecycleUuid, `PRIVACY-DEMO-TEST-${crypto.randomUUID()}`,
        JSON.stringify({ contactName: `Synthetic Merkle Fixture ${index}` }));
      ordinaryDb().prepare(`
        INSERT INTO privacy_lifecycle_events
          (event_id, lifecycle_uuid, event_type, revision, simulated, canonical_event, salt, event_hash)
        VALUES (?, ?, ?, ?, 1, ?, ?, ?)
      `).run(event.eventId, event.lifecycleUuid, event.eventType, event.revision,
        canonicalEvent, hashData.salt.toString('hex'), hashData.hash);
      return { event };
    });
    const storedEvents = fixtures.map(({ event }) => ordinaryDb().prepare(
      'SELECT event_id, canonical_event, salt, event_hash FROM privacy_lifecycle_events WHERE event_id = ?'
    ).get(event.eventId));
    expect(new Set(storedEvents.map(event => event.event_id)).size).toBe(2);
    expect(storedEvents.every(event => verifyEventHash(
      event.canonical_event, hexToSalt(event.salt), event.event_hash
    ))).toBe(true);
    const target = storedEvents[0];
    const other = storedEvents[1];
    const tree = buildMerkleTree([
      { eventId: other.event_id, eventHash: other.event_hash, sequenceNumber: 1 },
      { eventId: target.event_id, eventHash: target.event_hash, sequenceNumber: 2 }
    ]);
    const lastBlock = ledgerDb().prepare(
      'SELECT block_number, block_hash FROM ledger_blocks ORDER BY block_number DESC LIMIT 1'
    ).get();
    const blockNumber = lastBlock.block_number + 1;
    const createdAt = new Date().toISOString();
    const header = {
      blockNumber,
      blockVersion: blocks.BLOCK_VERSION,
      createdAt,
      eventCount: tree.leafCount,
      merkleRoot: tree.merkleRoot,
      previousBlockHash: lastBlock.block_hash,
      hashAlgorithm: 'SHA-256',
      pairingRule: blocks.PAIRING_RULE
    };
    const blockHash = blocks.computeBlockHash(header);
    ledgerDb().transaction(() => {
      ledgerDb().prepare(`
        INSERT INTO ledger_blocks (block_number, block_version, created_at, event_count,
          merkle_root, previous_block_hash, block_hash, hash_algorithm, pairing_rule)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(blockNumber, header.blockVersion, createdAt, tree.leafCount, tree.merkleRoot,
        lastBlock.block_hash, blockHash, header.hashAlgorithm, header.pairingRule);
      const insertMembership = ledgerDb().prepare(`
        INSERT INTO ledger_block_events (block_number, event_id, event_hash, leaf_index)
        VALUES (?, ?, ?, ?)
      `);
      tree.leaves.forEach((leaf, leafIndex) => {
        insertMembership.run(blockNumber, leaf.eventId, leaf.eventHash, leafIndex);
      });
    })();

    const proofResult = verifyPersistedLifecycleBlock(ledgerDb(), target, blockNumber);
    expect(proofResult.membershipValid && proofResult.merkleValid && proofResult.blockHashValid &&
      proofResult.chainValid).toBe(true);
    expect(proofResult.proof.leafCount).toBe(2);
    expect(proofResult.proof.leafIndex).toBe(1);
    expect(proofResult.proof.merkleRoot).toBe(tree.merkleRoot);

    ledgerDb().prepare(`
      UPDATE ledger_block_events SET event_hash = ? WHERE block_number = ? AND event_id = ?
    `).run('0'.repeat(64), blockNumber, other.event_id);
    expect(() => verifyPersistedLifecycleBlock(ledgerDb(), target, blockNumber))
      .toThrow(/Merkle proof does not match/);
    ledgerDb().prepare(`
      UPDATE ledger_block_events SET event_hash = ? WHERE block_number = ? AND event_id = ?
    `).run(other.event_hash, blockNumber, other.event_id);

    ledgerDb().prepare('UPDATE ledger_block_events SET leaf_index = 2 WHERE block_number = ? AND event_id = ?')
      .run(blockNumber, other.event_id);
    expect(() => verifyPersistedLifecycleBlock(ledgerDb(), target, blockNumber))
      .toThrow(/duplicate or inconsistent memberships/);
    ledgerDb().prepare('UPDATE ledger_block_events SET leaf_index = 0 WHERE block_number = ? AND event_id = ?')
      .run(blockNumber, other.event_id);

    ledgerDb().prepare('UPDATE ledger_blocks SET event_count = 3 WHERE block_number = ?').run(blockNumber);
    expect(() => verifyPersistedLifecycleBlock(ledgerDb(), target, blockNumber))
      .toThrow(/event count does not match/);
  });

  test('retry resumes after a persisted ledger append without duplicating events or commitments', () => {
    let partial;
    try {
      runPrivacyLifecycleDemo({ afterLedgerAppend: ({ eventId }) => {
        if (eventId.endsWith(':1')) throw new Error('injected failure after ledger commit');
      } });
    } catch (error) {
      partial = error;
    }
    expect(partial instanceof LifecyclePartialStateError).toBe(true);
    expect(partial.partialState).toEqual({
      ordinaryEventStored: true,
      ordinaryRecordState: 'CREATED',
      ledgerCommitmentStored: true,
      ledgerBlockNumber: 1,
      foundationSignatureStored: false,
      witnessSignatureStored: false,
      ledgerHashMatches: true
    });

    const resumed = resumePrivacyLifecycleDemo(partial.lifecycleUuid);
    expect(resumed.finalRecordState).toBe('ERASED');
    const firstRunCounts = {
      events: ordinaryDb().prepare('SELECT COUNT(*) AS n FROM privacy_lifecycle_events').get().n,
      memberships: ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_block_events').get().n,
      blocks: ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_blocks').get().n
    };
    expect(firstRunCounts).toEqual({ events: 3, memberships: 3, blocks: 3 });

    const retried = resumePrivacyLifecycleDemo(partial.lifecycleUuid);
    const secondRunCounts = {
      events: ordinaryDb().prepare('SELECT COUNT(*) AS n FROM privacy_lifecycle_events').get().n,
      memberships: ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_block_events').get().n,
      blocks: ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_blocks').get().n
    };
    expect(retried.finalRecordState).toBe('ERASED');
    expect(secondRunCounts).toEqual(firstRunCounts);
  });

  test('direct append rejects forged identifiers and caller-supplied hashes', () => {
    const lifecycle = require('./privacyLifecycleDemo');
    lifecycle.initializeDemoTables();
    expect(() => appendLifecycleCommitment('contact@example.invalid')).toThrow(/ID is invalid/);
    expect(() => appendLifecycleCommitment({
      event_id: 'contact@example.invalid',
      event_hash: '0'.repeat(64),
      revision: 1
    })).toThrow(/validated lifecycle event ID/);
    expect(() => appendLifecycleCommitment(
      'c08a24d2-1477-45dd-9aac-3ce67644a9e1:1', '0'.repeat(64)
    )).toThrow(/only a validated lifecycle event ID/);
    expect(ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_blocks').get().n).toBe(0);
    expect(ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_block_events').get().n).toBe(0);
    expect(ledgerDb().prepare('SELECT COUNT(*) AS n FROM block_signatures').get().n).toBe(0);
  });

  test('corrupted stored event hash is rejected before any ledger rows are created', () => {
    let partial;
    try {
      runPrivacyLifecycleDemo({ onOrdinaryTransition: ({ eventId, revision }) => {
        if (revision === 1) {
          ordinaryDb().prepare(
            'UPDATE privacy_lifecycle_events SET event_hash = ? WHERE event_id = ?'
          ).run('0'.repeat(64), eventId);
        }
      } });
    } catch (error) {
      partial = error;
    }
    expect(partial instanceof LifecyclePartialStateError).toBe(true);
    expect(partial.partialState.ordinaryEventStored && !partial.partialState.ledgerCommitmentStored).toBe(true);
    expect(ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_blocks').get().n).toBe(0);
    expect(ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_block_events').get().n).toBe(0);
    expect(ledgerDb().prepare('SELECT COUNT(*) AS n FROM block_signatures').get().n).toBe(0);
    expect(() => resumePrivacyLifecycleDemo(partial.lifecycleUuid)).toThrow(/hash is invalid/);
  });

  test('retry rejects an existing event sequence whose personal-details state was altered', () => {
    const result = runPrivacyLifecycleDemo();
    ordinaryDb().prepare(
      'UPDATE privacy_demo_records SET personal_details = ? WHERE lifecycle_uuid = ?'
    ).run('{"unexpected":"synthetic"}', result.lifecycleUuid);
    const before = ordinaryDb().prepare(
      'SELECT personal_details FROM privacy_demo_records WHERE lifecycle_uuid = ?'
    ).get(result.lifecycleUuid).personal_details;
    expect(() => resumePrivacyLifecycleDemo(result.lifecycleUuid)).toThrow(/record and event sequence are inconsistent/);
    const after = ordinaryDb().prepare(
      'SELECT personal_details FROM privacy_demo_records WHERE lifecycle_uuid = ?'
    ).get(result.lifecycleUuid).personal_details;
    expect(after === before).toBe(true);
  });

  test('verifier rejects duplicate memberships and a block event-count mismatch', () => {
    const result = runPrivacyLifecycleDemo();
    const rows = ordinaryDb().prepare(
      'SELECT event_id, revision FROM privacy_lifecycle_events ORDER BY revision'
    ).all();
    const memberships = ledgerDb().prepare(
      'SELECT block_number, event_id, event_hash, leaf_index FROM ledger_block_events ORDER BY block_number'
    ).all();
    ledgerDb().prepare(`
      INSERT INTO ledger_block_events (block_number, event_id, event_hash, leaf_index)
      VALUES (?, ?, ?, 1)
    `).run(memberships[1].block_number, memberships[0].event_id, memberships[0].event_hash);
    expect(() => verifyLifecycleEvent(rows[0].event_id)).toThrow(/exactly one ledger membership/);

    // Restore only the isolated test fixture before the separate event-count check.
    ledgerDb().prepare(
      'DELETE FROM ledger_block_events WHERE block_number = ? AND event_id = ?'
    ).run(memberships[1].block_number, memberships[0].event_id);
    ledgerDb().prepare('UPDATE ledger_blocks SET event_count = ? WHERE block_number = ?')
      .run(2, memberships[0].block_number);
    expect(() => verifyLifecycleEvent(rows[0].event_id)).toThrow(/event count does not match/);
    expect(result.finalRecordState).toBe('ERASED');
  });

  test('idempotent append rejects an existing membership with a different hash', () => {
    const result = runPrivacyLifecycleDemo();
    const event = ordinaryDb().prepare(
      'SELECT event_id FROM privacy_lifecycle_events WHERE revision = 1'
    ).get();
    const countsBefore = {
      blocks: ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_blocks').get().n,
      memberships: ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_block_events').get().n
    };
    ledgerDb().prepare(
      'UPDATE ledger_block_events SET event_hash = ? WHERE event_id = ?'
    ).run('0'.repeat(64), event.event_id);
    expect(() => appendLifecycleCommitment(event.event_id)).toThrow(/membership hash differs/);
    expect(ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_blocks').get().n).toBe(countsBefore.blocks);
    expect(ledgerDb().prepare('SELECT COUNT(*) AS n FROM ledger_block_events').get().n).toBe(countsBefore.memberships);
    expect(result.finalRecordState).toBe('ERASED');
  });
});
