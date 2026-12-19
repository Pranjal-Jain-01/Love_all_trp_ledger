const documentService = require("../services/document.service");
const path = require("path");
const crypto = require("crypto");

// ImageKit upload helper
async function uploadToImageKit(file, entityType, entityId) {
  const { default: ImageKit, toFile } = await import("@imagekit/nodejs");

  if (!process.env.IMAGEKIT_PRIVATE_KEY) {
    throw new Error("ImageKit private key is missing");
  }

  const imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY
  });

  const extension = path.extname(file.originalname).toLowerCase();
  const fileName = `${entityType}-${crypto.randomUUID()}${extension}`;
  const folder = `/loveall/${entityType}s/${entityId}/documents`;

  const uploadedFile = await imagekit.files.upload({
    file: await toFile(file.buffer, fileName),
    fileName,
    folder,
    isPrivateFile: true,
    useUniqueFileName: true
  });

  return uploadedFile;
}

async function listDocuments(req, res) {
  try {
    const filters = {
      entityType: req.query.entityType,
      entityId: req.query.entityId,
      uploadedById: req.query.uploadedById,
      isLatest: req.query.isLatest === "true" ? true : req.query.isLatest === "false" ? false : undefined,
    };
    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
    };

    const result = await documentService.listDocuments(filters, pagination);
    res.json({ success: true, message: "Documents fetched successfully", ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getDocumentById(req, res) {
  try {
    const document = await documentService.getDocumentById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }
    res.json({ success: true, message: "Document fetched successfully", data: document });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function createDocument(req, res) {
  try {
    const document = await documentService.createDocument({
      ...req.body,
      uploadedById: req.user.id,
    });
    res.status(201).json({ success: true, message: "Document created successfully", data: document });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function uploadDocument(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const { entityType, entityId, description } = req.body;

    if (!entityType || !entityId) {
      return res.status(400).json({ success: false, message: "entityType and entityId are required" });
    }

    // Upload file to ImageKit
    const uploadedFile = await uploadToImageKit(req.file, entityType, entityId);

    // Create document metadata
    const document = await documentService.createDocument({
      filename: uploadedFile.name,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: uploadedFile.filePath,
      url: uploadedFile.url,
      description: description || "",
      version: 1,
      isLatest: true,
      entityType,
      entityId,
      uploadedById: req.user.id,
    });

    res.status(201).json({ success: true, message: "Document uploaded successfully", data: document });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function updateDocument(req, res) {
  try {
    const document = await documentService.updateDocument(req.params.id, req.body);
    res.json({ success: true, message: "Document updated successfully", data: document });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function deleteDocument(req, res) {
  try {
    await documentService.deleteDocument(req.params.id);
    res.json({ success: true, message: "Document deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getEntityDocuments(req, res) {
  try {
    const { entityType, entityId } = req.params;
    const documents = await documentService.getDocumentsByEntity(entityType, entityId);
    res.json({ success: true, message: "Entity documents fetched successfully", data: documents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getDocumentVersions(req, res) {
  try {
    const versions = await documentService.getDocumentVersions(req.params.id);
    res.json({ success: true, message: "Document versions fetched successfully", data: versions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  listDocuments,
  getDocumentById,
  createDocument,
  uploadDocument,
  updateDocument,
  deleteDocument,
  getEntityDocuments,
  getDocumentVersions,
};