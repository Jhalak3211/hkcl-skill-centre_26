import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

const VALID_ROLES = new Set(['super_admin', 'editor']);
export const ADMIN_TOKEN_TTL = '1h';

/**
 * Returns JWT_SECRET from environment strictly — NEVER uses a hardcoded fallback.
 */
export function getJwtSecret() {
  const secret = (process.env.JWT_SECRET || '').trim();
  if (!secret || secret.length < 32) {
    return null;
  }
  return secret;
}

export function signAdminToken(admin) {
  const secret = getJwtSecret();
  if (!secret) {
    throw new Error('JWT_SECRET_MISSING');
  }
  return jwt.sign(
    {
      sub: String(admin._id),
      role: admin.role,
      type: 'admin_access',
    },
    secret,
    {
      algorithm: 'HS256',
      expiresIn: ADMIN_TOKEN_TTL,
    }
  );
}

/**
 * Protects all /api/admin/* endpoints:
 * - Verifies JWT_SECRET is configured (fails safely with 500 if missing).
 * - Verifies Bearer token signature, algorithm, type, and expiration (401).
 * - Loads admin from MongoDB and verifies account exists & isActive (401 / 403).
 * - Verifies role is valid (403).
 * - Rejects tokens issued before passwordChangedAt (401).
 */
export async function requireAdminAuth(req, res, next) {
  try {
    const secret = getJwtSecret();
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Server authentication is not configured.',
      });
    }

    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    } catch (err) {
      const isExpired = err.name === 'TokenExpiredError';
      return res.status(401).json({
        success: false,
        message: isExpired ? 'Session expired. Please sign in again.' : 'Invalid authentication token.',
      });
    }

    if (decoded?.type !== 'admin_access' || !decoded?.sub) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }

    const admin = await Admin.findById(decoded.sub);
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Admin account not found.',
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Admin account is deactivated.',
      });
    }

    if (!VALID_ROLES.has(admin.role)) {
      return res.status(403).json({
        success: false,
        message: 'Admin account does not have a valid role.',
      });
    }

    // Invalidate tokens issued before the most recent password change
    if (admin.passwordChangedAt && typeof decoded.iat === 'number') {
      const changedAtSec = Math.floor(new Date(admin.passwordChangedAt).getTime() / 1000);
      if (decoded.iat < changedAtSec) {
        return res.status(401).json({
          success: false,
          message: 'Session invalidated due to password change. Please sign in again.',
        });
      }
    }

    req.admin = admin;
    next();
  } catch (err) {
    console.error('[AdminAuth] Middleware error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Authentication check failed.',
    });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.admin || !allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: insufficient permissions.',
      });
    }
    next();
  };
}
