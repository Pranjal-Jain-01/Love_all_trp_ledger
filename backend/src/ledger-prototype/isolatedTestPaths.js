const fs = require('fs');
const os = require('os');
const path = require('path');

const TEST_DIRECTORY_PREFIX = 'loveall-ledger-test-';
const TEST_MARKER_FILENAME = '.loveall-test-database';
const TEST_MARKER_CONTENT = 'loveall isolated prototype test directory v1\n';

function realpath(candidate) {
  return fs.realpathSync.native ? fs.realpathSync.native(candidate) : fs.realpathSync(candidate);
}

function lstatOrNull(candidate) {
  try {
    return fs.lstatSync(candidate);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function validateOwnedTempDirectory(rootPath) {
  if (typeof rootPath !== 'string' || rootPath.trim() === '' || rootPath.includes('\0') || !path.isAbsolute(rootPath)) {
    throw new Error('Invalid isolated test directory path');
  }

  const resolvedRoot = path.resolve(rootPath);
  const rootStat = lstatOrNull(resolvedRoot);
  if (!rootStat || rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    throw new Error('Isolated test directory must be an existing, non-symlink directory');
  }

  const realRoot = realpath(resolvedRoot);
  const realTempRoot = realpath(os.tmpdir());
  if (!path.basename(realRoot).startsWith(TEST_DIRECTORY_PREFIX) || path.dirname(realRoot) !== realTempRoot) {
    throw new Error('Isolated test directory must be a direct child of the OS temporary directory');
  }
  return { resolvedRoot, realRoot, realTempRoot };
}

function validateIsolatedPath(candidatePath, rootPath, expectedFilename, targetType, options = {}) {
  if (typeof candidatePath !== 'string' || candidatePath.trim() === '' || candidatePath.includes('\0') ||
      typeof expectedFilename !== 'string' || expectedFilename.trim() === '' ||
      !['file', 'directory'].includes(targetType)) {
    throw new Error('Missing or malformed isolated test path');
  }
  if (!path.isAbsolute(candidatePath)) throw new Error('Isolated test target path must be absolute');

  const root = validateOwnedTempDirectory(rootPath);
  const resolvedTarget = path.resolve(candidatePath);
  if (path.dirname(resolvedTarget) !== root.resolvedRoot || path.basename(resolvedTarget) !== expectedFilename) {
    throw new Error('Isolated test target must be the expected direct child of its test directory');
  }

  const realParent = realpath(path.dirname(resolvedTarget));
  if (realParent !== root.realRoot) throw new Error('Isolated test target parent resolves outside its test directory');

  const targetStat = lstatOrNull(resolvedTarget);
  if (!targetStat) {
    if (options.mustExist) throw new Error('Isolated test target does not exist');
    return { rootPath: root.realRoot, targetPath: path.join(root.realRoot, expectedFilename), exists: false };
  }
  if (targetStat.isSymbolicLink()) throw new Error('Symlinked isolated test targets are not allowed');
  if (options.mustNotExist) throw new Error('Isolated test target already exists');
  if ((targetType === 'file' && !targetStat.isFile()) || (targetType === 'directory' && !targetStat.isDirectory())) {
    throw new Error(`Isolated test target must be a regular ${targetType}`);
  }

  const realTarget = realpath(resolvedTarget);
  if (path.dirname(realTarget) !== root.realRoot) {
    throw new Error('Isolated test target resolves outside its test directory');
  }
  return { rootPath: root.realRoot, targetPath: realTarget, exists: true };
}

function validateIsolatedSqlitePath(candidatePath, rootPath, expectedFilename, options = {}) {
  const database = validateIsolatedPath(candidatePath, rootPath, expectedFilename, 'file', options);
  for (const suffix of ['-wal', '-shm', '-journal']) {
    const sidecarPath = `${database.targetPath}${suffix}`;
    const sidecarStat = lstatOrNull(sidecarPath);
    if (!sidecarStat) continue;
    if (options.mustNotExist) throw new Error('Isolated SQLite sidecar already exists');
    if (sidecarStat.isSymbolicLink() || !sidecarStat.isFile()) {
      throw new Error('Symlinked or non-file SQLite sidecars are not allowed');
    }
    const realSidecar = realpath(sidecarPath);
    if (path.dirname(realSidecar) !== database.rootPath) {
      throw new Error('SQLite sidecar resolves outside its test directory');
    }
  }
  return database;
}

function validateTestMarker(rootPath) {
  const root = validateOwnedTempDirectory(rootPath);
  const markerPath = path.join(root.resolvedRoot, TEST_MARKER_FILENAME);
  const markerStat = lstatOrNull(markerPath);
  if (!markerStat || markerStat.isSymbolicLink() || !markerStat.isFile()) {
    throw new Error('Missing or unsafe isolated test marker');
  }
  const realMarker = realpath(markerPath);
  if (path.dirname(realMarker) !== root.realRoot) throw new Error('Isolated test marker resolves outside its test directory');
  if (fs.readFileSync(markerPath, 'utf8') !== TEST_MARKER_CONTENT) {
    throw new Error('Incorrect isolated test marker contents');
  }
  return root;
}

module.exports = {
  TEST_DIRECTORY_PREFIX,
  TEST_MARKER_FILENAME,
  TEST_MARKER_CONTENT,
  validateOwnedTempDirectory,
  validateTestMarker,
  validateIsolatedPath,
  validateIsolatedSqlitePath
};
