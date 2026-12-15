const prisma = require("../database/prisma");
const crypto = require("crypto");
const path = require("path");

async function uploadRegistrationDocument({
  organisationId,
  submittedBy,
  registrationType,
  registrationNumber,
  issuingAuthority,
  validFrom,
  validUntil,
  file
}) {
  const { default: ImageKit, toFile } =
    await import("@imagekit/nodejs");

  if (!process.env.IMAGEKIT_PRIVATE_KEY) {
    throw new Error("ImageKit private key is missing");
  }

  const imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY
  });

  const extension = path.extname(file.originalname).toLowerCase();

  const fileName =
    `${registrationType.toLowerCase()}-${crypto.randomUUID()}${extension}`;

  // Upload document to private ImageKit storage
  const uploadedFile = await imagekit.files.upload({
    file: await toFile(file.buffer, fileName),
    fileName,
    folder: `/loveall/organisations/${organisationId}/registrations`,
    isPrivateFile: true,
    useUniqueFileName: true
  });

  try {
    // Save document metadata in PostgreSQL
    const registration = await prisma.organisationRegistration.create({
      data: {
        organisationId,
        registrationType,
        registrationNumber,
        issuingAuthority: issuingAuthority || null,

        validFrom: validFrom ? new Date(validFrom) : null,
        validUntil: validUntil ? new Date(validUntil) : null,

        imageKitFileId: uploadedFile.fileId,
        imageKitFilePath: uploadedFile.filePath,
        documentName: file.originalname,
        mimeType: file.mimetype,
        fileSize: file.size,

        verificationStatus: "PENDING",
        submittedBy
      },
      select: {
        id: true,
        registrationType: true,
        registrationNumber: true,
        verificationStatus: true,
        createdAt: true
      }
    });

    return registration;

  } catch (error) {
    // Remove the ImageKit file if saving its metadata fails
    try {
      await imagekit.files.delete(uploadedFile.fileId);
    } catch (cleanupError) {
      // Preserve the original database error
    }

    throw error;
  }
}

module.exports = {
  uploadRegistrationDocument
};