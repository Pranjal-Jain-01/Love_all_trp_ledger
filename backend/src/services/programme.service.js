const prisma = require("../database/prisma");

class ProgrammeService {
  // List programmes with pagination and filters
  async listOrganisationProgrammes(organisationId, params = {}) {
    const { page = 1, limit = 10, status, search } = params;
    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    const where = {
      organisationId,
      ...(status && { status }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    const [programmes, total] = await Promise.all([
      prisma.programme.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
      }),
      prisma.programme.count({ where }),
    ]);

    return {
      data: programmes,
      pagination: {
        page: parseInt(page),
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  // Get programme by ID
  async getProgrammeById(programmeId) {
    const programme = await prisma.programme.findUnique({
      where: { id: programmeId },
      include: {
        organisation: {
          select: { id: true, legalName: true, displayName: true },
        },
      },
    });

    if (!programme) {
      throw new Error("Programme not found");
    }

    return programme;
  }

  // Create programme
  async createProgramme(organisationId, data) {
    const {
      name,
      description,
      status = "DRAFT",
      startDate,
      endDate,
      budget,
      location,
      targetAudience,
    } = data;

    // Verify organisation exists
    const organisation = await prisma.organisation.findUnique({
      where: { id: organisationId },
    });

    if (!organisation) {
      throw new Error("Organisation not found");
    }

    const programme = await prisma.programme.create({
      data: {
        name,
        description,
        status,
        organisationId,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        budget: budget ? parseFloat(budget) : null,
        location,
        targetAudience,
      },
    });

    return programme;
  }

  // Update programme
  async updateProgramme(programmeId, data) {
    const programme = await prisma.programme.findUnique({
      where: { id: programmeId },
    });

    if (!programme) {
      throw new Error("Programme not found");
    }

    const updateData = {
      ...(data.name && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status && { status: data.status }),
      ...(data.startDate !== undefined && {
        startDate: data.startDate ? new Date(data.startDate) : null,
      }),
      ...(data.endDate !== undefined && {
        endDate: data.endDate ? new Date(data.endDate) : null,
      }),
      ...(data.budget !== undefined && {
        budget: data.budget ? parseFloat(data.budget) : null,
      }),
      ...(data.location !== undefined && { location: data.location }),
      ...(data.targetAudience !== undefined && { targetAudience: data.targetAudience }),
    };

    const updated = await prisma.programme.update({
      where: { id: programmeId },
      data: updateData,
    });

    return updated;
  }

  // Delete programme
  async deleteProgramme(programmeId) {
    const programme = await prisma.programme.findUnique({
      where: { id: programmeId },
    });

    if (!programme) {
      throw new Error("Programme not found");
    }

    await prisma.programme.delete({
      where: { id: programmeId },
    });

    return { message: "Programme deleted successfully" };
  }

  // Publish programme
  async publishProgramme(programmeId) {
    const programme = await prisma.programme.findUnique({
      where: { id: programmeId },
    });

    if (!programme) {
      throw new Error("Programme not found");
    }

    if (programme.status === "PUBLISHED") {
      throw new Error("Programme is already published");
    }

    const updated = await prisma.programme.update({
      where: { id: programmeId },
      data: { status: "PUBLISHED" },
    });

    return updated;
  }

  // Archive programme
  async archiveProgramme(programmeId) {
    const programme = await prisma.programme.findUnique({
      where: { id: programmeId },
    });

    if (!programme) {
      throw new Error("Programme not found");
    }

    if (programme.status === "ARCHIVED") {
      throw new Error("Programme is already archived");
    }

    const updated = await prisma.programme.update({
      where: { id: programmeId },
      data: { status: "ARCHIVED" },
    });

    return updated;
  }

  // Get programme statistics
  async getProgrammeStats(programmeId) {
    const programme = await prisma.programme.findUnique({
      where: { id: programmeId },
    });

    if (!programme) {
      throw new Error("Programme not found");
    }

    // Placeholder for future stats - can be expanded with activity counts, assignment counts, etc.
    return {
      programmeId,
      name: programme.name,
      status: programme.status,
      budget: programme.budget,
      // Future: activityCount, assignmentCount, workerCount, etc.
    };
  }

  // Duplicate programme
  async duplicateProgramme(programmeId, data = {}) {
    const programme = await prisma.programme.findUnique({
      where: { id: programmeId },
    });

    if (!programme) {
      throw new Error("Programme not found");
    }

    const duplicated = await prisma.programme.create({
      data: {
        name: data.name || `${programme.name} (Copy)`,
        description: programme.description,
        status: "DRAFT",
        organisationId: programme.organisationId,
        startDate: programme.startDate,
        endDate: programme.endDate,
        budget: programme.budget,
        location: programme.location,
        targetAudience: programme.targetAudience,
      },
    });

    return duplicated;
  }
}

module.exports = new ProgrammeService();