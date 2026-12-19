const express = require("express");
const {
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
} = require("../controllers/auth.controller");
const { authenticate } = require("../middleware/auth.middleware");
const router = express.Router();

// Public endpoints (no auth required)
router.post('/register', createUser);
router.post('/login', loginUser);           // Frontend expects /auth/login
router.post('/loginuser', loginUser);       // Backward compatibility
router.post('/loginNgo', loginNgo);
router.post('/logout', logoutUser);         // Frontend expects /auth/logout
router.post('/logoutUser', logoutUser);     // Backward compatibility
router.post('/logoutNgo', logoutNgo);
router.post('/refresh', refreshToken);      // Frontend expects /auth/refresh
router.post('/forgot-password', forgotPassword);  // Frontend expects /auth/forgot-password
router.post('/reset-password', resetPassword);    // Frontend expects /auth/reset-password
router.post('/verify-email', verifyEmail);          // Frontend expects /auth/verify-email

// Protected endpoints (require authentication)
router.get('/profile', authenticate, getProfile);        // Frontend expects /auth/profile
router.post('/change-password', authenticate, changePassword);  // Frontend expects /auth/change-password
router.post('/resend-verification', authenticate, resendVerification);  // Frontend expects /auth/resend-verification

module.exports = router;

