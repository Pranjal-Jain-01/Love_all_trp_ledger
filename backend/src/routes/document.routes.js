const express = require("express");
const router = express.Router();
const { authenticate } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const requireOrgAdmin = requireRole("ORG_ADMIN");
const upload = require("../middleware/upload.middleware");
const documentController = require("../controllers/document.controller");

router.use(authenticate);

router.get("/", requireOrgAdmin, documentController.listDocuments);
router.post("/", requireOrgAdmin, documentController.createDocument);
router.post("/upload", requireOrgAdmin, upload.single("file"), documentController.uploadDocument);
router.get("/entity/:entityType/:entityId", requireOrgAdmin, documentController.getEntityDocuments);
router.get("/:id/versions", requireOrgAdmin, documentController.getDocumentVersions);
router.get("/:id", requireOrgAdmin, documentController.getDocumentById);
router.put("/:id", requireOrgAdmin, documentController.updateDocument);
router.delete("/:id", requireOrgAdmin, documentController.deleteDocument);

module.exports = router;