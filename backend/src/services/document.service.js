const prisma = require("../database/prisma");

const VALID_ENTITY_TYPES = new Set([
  'ORGANISATION',
  'PROGRAMME',
  'ACTIVITY',
  'TRANSFER',
  'PARTNER',
  'USER',
]);
const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

async function listDocuments(filters = {}, pagination = {}) {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;
  const take = limit;

  // Sanitize filters so invalid / "undefined" / "all" values are not
  // passed straight to Prisma (which would throw a 500 on bad enum/UUID).
  const where = {};
  if (filters.entityType && VALID_ENTITY_TYPES.has(filters.entityType)) {
    where.entityType = filters.entityType;
  }
  if (filters.entityId && UUID_REGEX.test(filters.entityId)) {
    where.entityId = filters.entityId;
  }
  if (filters.uploadedById && UUID_REGEX.test(filters.uploadedById)) {
    where.uploadedById = filters.uploadedById;
  }
  if (filters.isLatest !== undefined) where.isLatest = filters.isLatest;

  const [documents, total] = await Promise.all([
    prisma.document.findMany({
      where,
      skip,
      take,
      include: {
        uploadedBy: { select: { id: true, username: true, email: true } },
        previousVersion: { select: { id: true, version: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.document.count({ where }),
  ]);

  return {
    data: documents,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

async function getDocumentById(id) {
  return prisma.document.findUnique({
    where: { id },
    include: {
      uploadedBy: { select: { id: true, username: true, email: true } },
      previousVersion: { select: { id: true, version: true } },
      nextVersions: { select: { id: true, version: true } },
    },
  });
}

async function createDocument(data) {
  // If creating a new version, mark previous as not latest
  if (data.previousVersionId) {
    await prisma.document.update({
      where: { id: data.previousVersionId },
      data: { isLatest: false, nextVersions: { connect: { id: data.previousVersionId } } },
    });
  }

  return prisma.document.create({
    data: {
      filename: data.filename,
      originalName: data.originalName,
      mimeType: data.mimeType,
      size: data.size,
      path: data.path,
      url: data.url,
      description: data.description,
      version: data.version || 1,
      isLatest: true,
      previousVersionId: data.previousVersionId,
      entityType: data.entityType,
      entityId: data.entityId,
      uploadedById: data.uploadedById,
    },
    include: { uploadedBy: { select: { id: true, username: true, email: true } } },
  });
}

async function updateDocument(id, data) {
  const updateData = {};
  if (data.filename) updateData.filename = data.filename;
  if (data.originalName) updateData.originalName = data.originalName;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.url) updateData.url = data.url;

  return prisma.document.update({
    where: { id },
    data: updateData,
    include: { uploadedBy: { select: { id: true, username: true, email: true } } },
  });
}

async function deleteDocument(id) {
  return prisma.document.delete({ where: { id } });
}

async function getDocumentsByEntity(entityType, entityId) {
  // Reject invalid entityType/entityId instead of letting Prisma throw a 500
  if (!VALID_ENTITY_TYPES.has(entityType) || !UUID_REGEX.test(entityId)) {
    return [];
  }
  return prisma.document.findMany({
    where: { entityType, entityId, isLatest: true },
    include: { uploadedBy: { select: { id: true, username: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
}

async function getDocumentVersions(documentId) {
  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    select: { previousVersionId: true },
  });

  if (!doc) return [];

  const versions = [];
  let current = doc.previousVersionId;
  while (current) {
    const version = await prisma.document.findUnique({
      where: { id: current },
      select: { id: true, version: true, createdAt: true, uploadedById: true },
    });
    if (version) {
      versions.push(version);
      current = version.previousVersionId;
    } else {
      break;
    }
  }

  return versions;
}

module.exports = {
  listDocuments,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
  getDocumentsByEntity,
  getDocumentVersions,
};