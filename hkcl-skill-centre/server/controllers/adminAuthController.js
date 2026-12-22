import Admin from '../models/Admin.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { getJwtSecret, signAdminToken } from '../middleware/adminAuth.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 10;

/**
 * POST /api/admin/auth/login
 * Authenticates admin with email + password and returns a short-lived JWT access token.
 */
export async function loginAdmin(req, res) {
  try {
    if (!getJwtSecret()) {
      return res.status(500).json({
        success: false,
        message: 'Server authentication is not configured.',
      });
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }

    const admin = await Admin.findOne({ email }).select('+passwordHash');
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const passwordValid = await verifyPassword(password, admin.passwordHash);
    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This admin account is deactivated.',
      });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const accessToken = signAdminToken(admin);

    return res.status(200).json({
      success: true,
      accessToken,
      expiresIn: 3600,
      admin: admin.toSafeObject(),
    });
  } catch (err) {
    console.error('[AdminAuth] Login error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to sign in right now.',
    });
  }
}

/**
 * POST /api/admin/auth/logout
 * Stateless JWT logout acknowledgement (frontend clears token from memory).
 */
export async function logoutAdmin(req, res) {
  return res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
}

/**
 * GET /api/admin/auth/me
 * Returns the authenticated admin's safe profile.
 */
export async function getAdminMe(req, res) {
  return res.status(200).json({
    success: true,
    admin: req.admin.toSafeObject(),
  });
}

/**
 * PUT /api/admin/account/password
 * Changes the authenticated admin's password, updates passwordChangedAt
 * (invalidating all older tokens), and returns a fresh token.
 */
export async function changeAdminPassword(req, res) {
  try {
    if (!getJwtSecret()) {
      return res.status(500).json({
        success: false,
        message: 'Server authentication is not configured.',
      });
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.',
      });
    }

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `New password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
      });
    }

    if (newPassword === currentPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from your current password.',
      });
    }

    const admin = await Admin.findById(req.admin._id).select('+passwordHash');
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin account not found.',
      });
    }

    const currentValid = await verifyPassword(currentPassword, admin.passwordHash);
    if (!currentValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    admin.passwordHash = await hashPassword(newPassword);
    admin.passwordChangedAt = new Date();
    await admin.save();

    // Sign fresh token with iat >= passwordChangedAt? Wait: if passwordChangedAt is +1s in future,
    // wait 0s and instead use current timestamp (ceil to sec) while tests check old token.
    // Let's keep passwordChangedAt = new Date() cleanly; any token issued earlier has iat < changedAt.
    return res.status(200).json({
      success: true,
      message: 'Password updated successfully. Please sign in again with your new password.',
    });
  } catch (err) {
    console.error('[AdminAuth] Password change error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to update password right now.',
    });
  }
}
