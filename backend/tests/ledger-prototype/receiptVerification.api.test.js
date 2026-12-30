const express = require('express');
const request = require('supertest');
const { createIsolatedDatabases } = require('./isolatedDatabases');
const database = require('../../src/ledger-prototype/database');
const blocks = require('../../src/ledger-prototype/block.service');
const signatures = require('../../src/ledger-prototype/signature.service');
const keyStore = require('../../src/ledger-prototype/generateKeys');
const { insertEvent } = require('../../src/ledger-prototype/eventRepository');
const receiptService = require('../../src/ledger-prototype/receipt.service');

let isolated;
let app;
let receipt;
let firstBlock;
let secondBlock;

const events = [
  {
    eventId: 'EVT-SIM-RECEIPT-001', organisationRef: 'ORG-SIM-RECEIPT-001', sequenceNumber: 1,
    eventType: 'CONTRIBUTION_RECEIVED', sourceRecordReference: 'SIM-RECEIPT-001', sourceOrigin: 'DOMESTIC',
    fundNature: 'GENERAL', receiptType: 'DONATION', purposeCategory: 'EDUCATION', amount: '125.00',
    currency: 'INR', occurredAt: '2026-12-20T09:00:00.000Z', simulated: true
  },
  {
    eventId: 'EVT-SIM-RECEIPT-002', organisationRef: 'ORG-SIM-RECEIPT-001', sequenceNumber: 2,
    eventType: 'CONTRIBUTION_RECEIVED', sourceRecordReference: 'SIM-RECEIPT-002', sourceOrigin: 'DOMESTIC',
    fundNature: 'GENERAL', receiptType: 'DONATION', purposeCategory: 'HEALTHCARE', amount: '250.00',
    currency: 'INR', occurredAt: '2026-12-20T10:00:00.000Z', simulated: true
  },
  {
    eventId: 'EVT-SIM-RECEIPT-003', organisationRef: 'ORG-SIM-RECEIPT-001', sequenceNumber: 3,
    eventType: 'CONTRIBUTION_RECEIVED', sourceRecordReference: 'SIM-RECEIPT-003', sourceOrigin: 'DOMESTIC',
    fundNature: 'GENERAL', receiptType: 'DONATION', purposeCategory: 'FOOD', amount: '50.00',
    currency: 'INR', occurredAt: '2026-12-20T11:00:00.000Z', simulated: true
  }
];

function ledgerDb() {
  return blocks.getPrivateLedgerDb();
}

async function postReceipt(candidate) {
  return request(app).post('/api/prototype-ledger/receipt/verify').send({ receipt: candidate });
}

beforeEach(() => {
  isolated = createIsolatedDatabases();
  keyStore.generateKeyPair('FOUNDATION');
  keyStore.generateKeyPair('INDEPENDENT_WITNESS');
  database.initializeDatabase();
  blocks.initializePrivateLedger();
  signatures.initializeSignatureTable();
  events.forEach(event => insertEvent(event));
  blocks.buildBlocks({ batchSize: 2 });
  firstBlock = blocks.getBlock(1).block_number;
  secondBlock = blocks.getBlock(2).block_number;
  for (const blockNumber of [firstBlock, secondBlock]) {
    signatures.signBlockAsFoundation(blockNumber);
    signatures.signBlockAsWitness(blockNumber);
    expect(signatures.finaliseBlock(blockNumber).success).toBe(true);
  }
  app = express();
  app.use(express.json());
  app.use('/api/prototype-ledger', require('../../src/routes/prototype-ledger.routes'));
  receipt = receiptService.buildReceipt(events[1].eventId);
});

afterEach(() => {
  if (isolated) {
    isolated.closeAndRemove();
    isolated = null;
  }
});

describe('receipt verification API', () => {
  test('verifies an API-generated receipt after valid finalisation', async () => {
    const generated = await request(app).get(`/api/prototype-ledger/receipt/${events[1].eventId}`);
    expect(generated.status).toBe(200);
    expect(generated.body.verified).toBe(true);
    expect(generated.body.verification.checks).toMatchObject({
      eventCommitmentValid: true,
      merkleInclusionValid: true,
      blockHashValid: true,
      chainIntegrityValid: true,
      finalBlock: true,
      foundationSignatureValid: true,
      witnessSignatureValid: true,
      differentSignerFingerprints: true
    });
    const verified = await postReceipt(generated.body);
    expect(verified.status).toBe(200);
    expect(verified.body).toMatchObject({ valid: true, verified: true, failures: [] });
  });

  test('rejects altered receipt event data and block hash', async () => {
    const alteredEvent = structuredClone(receipt);
    alteredEvent.event.amount = '99999.00';
    expect((await postReceipt(alteredEvent)).body.verified).toBe(false);

    const alteredBlock = structuredClone(receipt);
    alteredBlock.block.blockHash = 'f'.repeat(64);
    expect((await postReceipt(alteredBlock)).body.verified).toBe(false);

    const alteredVerification = structuredClone(receipt);
    alteredVerification.verification.checks.chainIntegrityValid = false;
    expect((await postReceipt(alteredVerification)).body.verified).toBe(false);

    const alteredNote = structuredClone(receipt);
    alteredNote.verificationNote = 'verified';
    expect((await postReceipt(alteredNote)).body.verified).toBe(false);
  });

  test('rejects an invalid Merkle proof', async () => {
    const altered = structuredClone(receipt);
    altered.proof.siblings[0].hash = '0'.repeat(64);
    const response = await postReceipt(altered);
    expect(response.body.verified).toBe(false);
    expect(response.body.checks.merkleInclusionValid).toBe(false);

    const malformed = structuredClone(receipt);
    malformed.proof.eventHash = 'xyz';
    const malformedResponse = await postReceipt(malformed);
    expect(malformedResponse.status).toBe(200);
    expect(malformedResponse.body.verified).toBe(false);
  });

  test.each([
    ['Foundation', signatures.SIGNER_ROLES.FOUNDATION],
    ['witness', signatures.SIGNER_ROLES.INDEPENDENT_WITNESS]
  ])('rejects a missing %s signature', async (_label, role) => {
    ledgerDb().prepare('DELETE FROM block_signatures WHERE block_number = ? AND signer_role = ?')
      .run(firstBlock, role);
    const response = await postReceipt(receipt);
    expect(response.body.verified).toBe(false);
    expect(response.body.checks[role === signatures.SIGNER_ROLES.FOUNDATION
      ? 'foundationSignatureValid' : 'witnessSignatureValid']).toBe(false);
  });

  test('rejects invalid signatures and matching signer fingerprints', async () => {
    ledgerDb().prepare(`UPDATE block_signatures SET signature = ? WHERE block_number = ? AND signer_role = ?`)
      .run('0'.repeat(128), firstBlock, signatures.SIGNER_ROLES.FOUNDATION);
    expect((await postReceipt(receipt)).body.checks.foundationSignatureValid).toBe(false);

    const foundation = ledgerDb().prepare(
      'SELECT key_fingerprint FROM block_signatures WHERE block_number = ? AND signer_role = ?'
    ).get(firstBlock, signatures.SIGNER_ROLES.FOUNDATION);
    const matchingReceipt = structuredClone(receipt);
    matchingReceipt.signatures.witness.fingerprint = foundation.key_fingerprint;
    const response = await postReceipt(matchingReceipt);
    expect(response.body.verified).toBe(false);
    expect(response.body.checks.receiptFieldsMatchLedger).toBe(false);
  });

  test('rejects a broken previous-block chain and a non-final block', async () => {
    ledgerDb().prepare('UPDATE ledger_blocks SET previous_block_hash = ? WHERE block_number = ?')
      .run('e'.repeat(64), firstBlock);
    expect((await postReceipt(receipt)).body.checks.chainIntegrityValid).toBe(false);

    // Restore the chain link before checking the status independently.
    const originalPrevious = '0'.repeat(64);
    ledgerDb().prepare('UPDATE ledger_blocks SET previous_block_hash = ? WHERE block_number = ?')
      .run(originalPrevious, firstBlock);
    ledgerDb().prepare('UPDATE ledger_blocks SET status = ? WHERE block_number = ?')
      .run(signatures.BLOCK_STATUS.PENDING_SIGNATURES, firstBlock);
    const response = await postReceipt(receipt);
    expect(response.body.verified).toBe(false);
    expect(response.body.checks.finalBlock).toBe(false);
  });

  test('malformed block hashes and signatures fail closed without API exceptions', async () => {
    ledgerDb().prepare('UPDATE ledger_blocks SET block_hash = ? WHERE block_number = ?')
      .run('not-hex', firstBlock);
    const malformedHash = await postReceipt(receipt);
    expect(malformedHash.status).toBe(200);
    expect(malformedHash.body.verified).toBe(false);
    expect(JSON.stringify(malformedHash.body)).not.toContain(isolated.root);
    expect(JSON.stringify(malformedHash.body)).not.toContain('at Object.');

    // Restore the valid block hash then corrupt the signature encoding.
    ledgerDb().prepare('UPDATE ledger_blocks SET block_hash = ? WHERE block_number = ?')
      .run(receipt.block.blockHash, firstBlock);
    ledgerDb().prepare('UPDATE block_signatures SET signature = ? WHERE block_number = ? AND signer_role = ?')
      .run('xyz', firstBlock, signatures.SIGNER_ROLES.INDEPENDENT_WITNESS);
    const malformedSignature = await postReceipt(receipt);
    expect(malformedSignature.status).toBe(200);
    expect(malformedSignature.body.verified).toBe(false);
  });

  test('does not trust public keys supplied by the receipt', async () => {
    const altered = structuredClone(receipt);
    altered.publicKeys = { foundation: 'attacker-key', witness: 'attacker-key' };
    const response = await postReceipt(altered);
    expect(response.body.verified).toBe(false);
    expect(JSON.stringify(response.body)).not.toContain('attacker-key');
  });
});
