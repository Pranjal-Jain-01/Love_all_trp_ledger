const path = require("path");
const crypto = require("crypto");

// ImageKit upload helper (shared across document + meal-evidence uploads)
// file: multer memoryStorage file object ({ buffer, originalname, mimetype, size })
// entityType: used for ImageKit folder + file name prefix
// entityId: used for ImageKit folder scoping
// subfolder: optional sub-folder under the entity folder (e.g. "documents" | "evidence")
async function uploadToImageKit(file, entityType, entityId, subfolder = "documents") {
  const { default: ImageKit, toFile } = await import("@imagekit/nodejs");

  if (!process.env.IMAGEKIT_PRIVATE_KEY) {
    throw new Error("ImageKit private key is missing");
  }

  const imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  });

  const extension = path.extname(file.originalname).toLowerCase();
  const fileName = `${entityType}-${crypto.randomUUID()}${extension}`;
  const folder = `/loveall/${entityType}s/${entityId}/${subfolder}`;

  const uploadedFile = await imagekit.files.upload({
    file: await toFile(file.buffer, fileName),
    fileName,
    folder,
    isPrivateFile: true,
    useUniqueFileName: true,
  });

  return uploadedFile;
}

module.exports = { uploadToImageKit };
