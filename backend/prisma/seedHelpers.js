function seedUpsertArgs(where, create, isSimulated) {
  return {
    where,
    update: {},
    create: { ...create, isSimulated },
  };
}

function syntheticUpsertArgs(where, create) {
  return seedUpsertArgs(where, create, true);
}

function nonSimulatedUpsertArgs(where, create) {
  return seedUpsertArgs(where, create, false);
}

module.exports = { syntheticUpsertArgs, nonSimulatedUpsertArgs };
