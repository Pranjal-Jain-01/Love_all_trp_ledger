const jwt = require("jsonwebtoken");
const prisma = require("../database/prisma");

async function authenticate(req, res, next) {
  try {
    // Get token from cookie or Bearer header
    const authHeader = req.headers.authorization;

    const bearerToken = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    const token = req.cookies?.token || bearerToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Find user in database
    const user = await prisma.user.findUnique({
      where: {
        id: decoded.id
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    // Check if user is explicitly deactivated (not just missing org membership)
    // Users can exist without organisation membership - org checks are done at route level
    if (user.organisationMembershipStatus === "INACTIVE" || user.organisationMembershipStatus === "REJECTED") {
      return res.status(403).json({
        success: false,
        message: "Account is deactivated"
      });
    }

    // Attach authenticated user
    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
}

module.exports = { authenticate };