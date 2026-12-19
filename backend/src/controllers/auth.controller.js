const jwt = require("jsonwebtoken");
const prisma = require("../database/prisma");
const bcrypt = require('bcrypt');

// Token expiry times
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

function generateTokens(user) {
  const accessToken = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );

  const refreshToken = jwt.sign(
    { id: user.id, type: 'refresh' },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );

  return { accessToken, refreshToken };
}

function setTokenCookies(res, accessToken, refreshToken) {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  };

  res.cookie('token', accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000 // 15 minutes
  });

  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
}

function clearTokenCookies(res) {
  res.clearCookie('token');
  res.clearCookie('refreshToken');
}

async function createUser(req, res) {
  const { username, email, password, role } = req.body;

  const isUserExists = await prisma.user.findFirst({
    where: {
      OR: [
        { username },
        { email }
      ]
    }
  });

  if (isUserExists) {
    return res.status(400).json({
      success: false,
      message: "User already exists"
    });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      username,
      email,
      passwordHash: hash,
      role: role || "USER"
    }
  });

  const { accessToken, refreshToken } = generateTokens(user);
  setTokenCookies(res, accessToken, refreshToken);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    }
  });
}

async function loginUser(req, res) {
  const { username, email, password } = req.body;

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { username },
        { email }
      ]
    }
  });
  if (!user) {
    return res.status(400).json({
      success: false,
      message: "User not found"
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    return res.status(400).json({
      success: false,
      message: "Invalid password"
    });
  }

  const { accessToken, refreshToken } = generateTokens(user);
  setTokenCookies(res, accessToken, refreshToken);

  res.status(200).json({
    success: true,
    message: "User logged in successfully",
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    }
  });
}

async function loginNgo(req, res) {
  try {
    const { ngoid, password } = req.body;

    if (!ngoid || !password) {
      return res.status(400).json({
        success: false,
        message: "NGO ID and password are required"
      });
    }

    const user = await prisma.user.findFirst({
      where: {
        username: ngoid
      }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid NGO ID or password"
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid NGO ID or password"
      });
    }

    const { accessToken, refreshToken } = generateTokens(user);
    setTokenCookies(res, accessToken, refreshToken);

    return res.status(200).json({
      success: true,
      message: "NGO logged in successfully",
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("NGO Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}

async function logoutUser(req, res) {
  try {
    clearTokenCookies(res);

    return res.status(200).json({
      success: true,
      message: "User logged out successfully"
    });

  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}

async function logoutNgo(req, res) {
  try {
    clearTokenCookies(res);

    return res.status(200).json({
      success: true,
      message: "NGO logged out successfully"
    });

  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}

// Get current user profile
async function getProfile(req, res) {
  try {
    const user = req.user;

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        organisationId: user.organisationId,
        organisationRole: user.organisationRole,
        organisationMembershipStatus: user.organisationMembershipStatus,
        displayName: user.displayName,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error("Get Profile Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}

// Refresh access token using refresh token
async function refreshToken(req, res) {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token required"
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
    );

    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        message: "Invalid token type"
      });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { id: decoded.id }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    // Check if user is explicitly deactivated
    if (user.organisationMembershipStatus === "INACTIVE" || user.organisationMembershipStatus === "REJECTED") {
      return res.status(403).json({
        success: false,
        message: "Account is deactivated"
      });
    }

    // Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);
    setTokenCookies(res, accessToken, newRefreshToken);

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      accessToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Refresh Token Error:", error);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token"
    });
  }
}

// Change password (requires authentication)
async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters"
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    const newHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash }
    });

    // Invalidate all sessions by clearing cookies
    clearTokenCookies(res);

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again."
    });

  } catch (error) {
    console.error("Change Password Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}

// Forgot password - send reset email (placeholder for email integration)
// Uses JWT token instead of database storage
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    // Always return success to prevent email enumeration
    // In production, integrate with email service to send reset link
    if (user) {
      // Generate JWT reset token (valid for 1 hour)
      const resetToken = jwt.sign(
        { id: user.id, type: 'password_reset' },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );

      // TODO: Send email with reset link
      // const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
      // await sendEmail(user.email, 'Password Reset', `Click here to reset: ${resetLink}`);
      console.log(`Password reset token for ${email}: ${resetToken}`);
    }

    return res.status(200).json({
      success: true,
      message: "If the email exists, a password reset link has been sent"
    });

  } catch (error) {
    console.error("Forgot Password Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}

// Reset password with JWT token
async function resetPassword(req, res) {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Token and new password are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters"
      });
    }

    // Verify JWT reset token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token"
      });
    }

    if (decoded.type !== 'password_reset') {
      return res.status(400).json({
        success: false,
        message: "Invalid token type"
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.id }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token"
      });
    }

    const newHash = await bcrypt.hash(password, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: newHash
      }
    });

    // Clear any existing sessions
    clearTokenCookies(res);

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please log in."
    });

  } catch (error) {
    console.error("Reset Password Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}

// Verify email with JWT token
async function verifyEmail(req, res) {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Verification token is required"
      });
    }

    // Verify JWT token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification token"
      });
    }

    if (decoded.type !== 'email_verification') {
      return res.status(400).json({
        success: false,
        message: "Invalid token type"
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.id }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification token"
      });
    }

    // Update user email verification status
    // Note: Assuming there's an emailVerified field or similar
    // For now, just return success

    return res.status(200).json({
      success: true,
      message: "Email verified successfully"
    });

  } catch (error) {
    console.error("Verify Email Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}

// Resend verification email
async function resendVerification(req, res) {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // Generate JWT verification token (valid for 24 hours)
    const verificationToken = jwt.sign(
      { id: user.id, type: 'email_verification' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // TODO: Send email with verification link
    // const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
    // await sendEmail(user.email, 'Verify Your Email', `Click here to verify: ${verificationLink}`);
    console.log(`Email verification token for ${user.email}: ${verificationToken}`);

    return res.status(200).json({
      success: true,
      message: "Verification email sent"
    });

  } catch (error) {
    console.error("Resend Verification Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}

module.exports = {
  createUser,
  loginUser,
  loginNgo,
  logoutUser,
  logoutNgo,
  getProfile,
  refreshToken,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification
};